import type { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createAIProvider, type AIProvider } from '@freeman/ai';
import type { Env } from '../../config/env.schema.js';

export const AI_PROVIDER = Symbol('AI_PROVIDER');

/**
 * The only place a concrete AIProvider is constructed in apps/api. Everything else injects the
 * AI_PROVIDER token and depends on the AIProvider interface — see docs/07-ai-architecture.md.
 */
export const aiProviderFactory: Provider = {
  provide: AI_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService<Env, true>): AIProvider => {
    const kind = configService.get('AI_PROVIDER', { infer: true });
    if (kind === 'ollama') {
      return createAIProvider({
        kind: 'ollama',
        ollama: {
          baseUrl: configService.get('OLLAMA_BASE_URL', { infer: true }),
          model: configService.get('OLLAMA_MODEL', { infer: true }),
        },
      });
    }
    throw new Error(
      `AI_PROVIDER=cloud has no credentials wired up yet — CloudAIProvider is a deferred ` +
        `implementation, see docs/11-roadmap-mvp.md.`,
    );
  },
};
