import { describe, expect, it } from 'vitest';
import { buildExplanationPrompt, buildQuestionPrompt } from './explanation-prompt-builder.js';

describe('buildExplanationPrompt', () => {
  it('embeds the analytics payload as JSON and never asks the model to compute anything', () => {
    const prompt = buildExplanationPrompt({
      subjectType: 'RECOMMENDATION',
      subjectId: 'rec-1',
      analyticsPayload: { winProbabilityDelta: 0.087 },
      verbosity: 'STANDARD',
    });

    expect(prompt).toContain('0.087');
    expect(prompt).toContain('fantasy hockey recommendation');
    expect(prompt).toContain('do not calculate');
  });
});

describe('buildQuestionPrompt', () => {
  it('omits the context block entirely when no context is given', () => {
    const prompt = buildQuestionPrompt({ question: 'Who should I start tonight?' });
    expect(prompt).not.toContain('Relevant context');
    expect(prompt).toContain('Who should I start tonight?');
  });

  it('includes context as JSON when provided', () => {
    const prompt = buildQuestionPrompt({
      question: 'Who should I start tonight?',
      context: { rosteredGoalies: ['A', 'B'] },
    });
    expect(prompt).toContain('Relevant context');
    expect(prompt).toContain('rosteredGoalies');
  });
});
