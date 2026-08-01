# AI Architecture

## Philosophy (read this before writing any AI code)

**AI is not the source of truth. AI does not make statistical decisions.**

The analytics engines in `packages/analytics` calculate every projection, ranking,
recommendation, and probability. AI's job is exclusively to _explain_ a number that has already
been computed, in natural language, with the context a human manager cares about.

```
Analytics engine → "Adding Player X increases matchup win probability by 8.7%."
AI                → "Player X is recommended because your team needs blocks, he plays four
                     games next week, and his role recently increased to the second power-play
                     unit."
```

If a number appears in an AI response that did not come from `packages/analytics` or
`packages/database`, that is a bug. AI prompts are constructed by **injecting already-computed
structured data** into the prompt — the model is never asked to compute, rank, or predict.

## `AIProvider` abstraction (`packages/ai`)

```ts
export interface AIProvider {
  readonly name: string;
  generateExplanation(request: ExplanationRequest): Promise<ExplanationResult>;
  answerQuestion(request: QuestionRequest): Promise<AnswerResult>;
  isAvailable(): Promise<boolean>;
}
```

- `ExplanationRequest` carries a `subjectType` (`RECOMMENDATION`, `PROJECTION`, `KEEPER_DECISION`,
  `DRAFT_PICK`, `MATCHUP`), the structured analytics payload to explain, and rendering hints
  (tone/verbosity from the user's `AiSettings`). It never carries raw prompts written ad hoc by
  feature code — those are built by a shared prompt-template layer inside `packages/ai` so every
  surface explains things in a consistent voice.
- No module outside `packages/ai` (and the thin `modules/ai` controller in `apps/api`) imports a
  specific provider. Everything else depends on the `AIProvider` interface and gets an instance
  from `AIProviderFactory`, selected by config.

## Providers

- **`OllamaProvider`** (implemented at this phase): talks to a self-hosted Ollama instance over
  HTTP (`OLLAMA_BASE_URL`), using a configurable model (`OLLAMA_MODEL`, default tuned for
  fast, cheap explanation generation rather than a large general-purpose model). This is the
  primary target because the platform must work fully self-hosted with no external API key and no
  per-token cost — see [10-self-hosting-deployment.md](10-self-hosting-deployment.md).
- **`CloudAIProvider`** (interface + factory wiring only at this phase, not implemented): a stub
  showing how an OpenAI-compatible or Anthropic-compatible HTTP provider would plug into the same
  interface. Building it out is deliberately deferred — see
  [11-roadmap-mvp.md](11-roadmap-mvp.md) — since it is not required for the platform to function
  and premature implementation would mean maintaining an untested code path.
- Provider selection is runtime config (`AI_PROVIDER=ollama|cloud`), read once by
  `AIProviderFactory` at boot. A user's own `AiSettings.providerOverride` can request a different
  provider than the deployment default, if the deployment operator has enabled more than one.

## Where AI is invoked

| Responsibility                                   | Trigger                       | Consumer                                                                                     |
| ------------------------------------------------ | ----------------------------- | -------------------------------------------------------------------------------------------- |
| Explain a recommendation                         | `Recommendation` created      | `workers/notifications` (attaches explanation before push), `modules/ai` (on-demand from UI) |
| Answer a fantasy question                        | User asks in-app              | `modules/ai` REST endpoint, direct request/response                                          |
| Summarize analysis (weekly matchup, draft recap) | Scheduled job                 | `workers/notifications`                                                                      |
| Explain a draft pick recommendation              | Live draft, pick-on-the-clock | `apps/api` `modules/draft`, low-latency path — see latency note below                        |
| Explain a keeper decision                        | User views keeper analysis    | `modules/ai`, on-demand                                                                      |

## Latency and reliability

AI explanation generation is treated as **best-effort and asynchronous** everywhere except the
live in-app "explain this" button. A `Recommendation` or `Projection` is always valid and usable
without its explanation — the UI shows the computed number immediately and streams in (or
backfills) the AI explanation when ready. If the configured AI provider is unavailable
(`isAvailable()` returns false, e.g. Ollama container not yet warm, or a self-hoster hasn't set one
up), the platform degrades to showing the structured analytics data with a plain, templated
(non-AI) explanation string — it never blocks a decision on AI availability.

## Storage

Every AI response is persisted as an `AiExplanation` row (subject type/id, prompt, response,
provider, model, timestamp) — both for audit ("why did the app tell me that three weeks ago") and
so identical requests can be served from history rather than re-generated.
