import type { AIProvider } from './ai-provider.js';
import { CloudAIProvider, type CloudAIProviderConfig } from './providers/cloud-ai-provider.js';
import { OllamaProvider, type OllamaProviderConfig } from './providers/ollama-provider.js';

export type AIProviderFactoryConfig =
  | { readonly kind: 'ollama'; readonly ollama: OllamaProviderConfig }
  | { readonly kind: 'cloud'; readonly cloud: CloudAIProviderConfig };

/**
 * The only place a concrete AIProvider is constructed. Application code depends on the
 * AIProvider interface and this factory, never on OllamaProvider/CloudAIProvider directly — see
 * docs/07-ai-architecture.md.
 */
export function createAIProvider(config: AIProviderFactoryConfig): AIProvider {
  switch (config.kind) {
    case 'ollama':
      return new OllamaProvider(config.ollama);
    case 'cloud':
      return new CloudAIProvider(config.cloud);
  }
}
