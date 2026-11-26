import { analyzeAmbiguity } from './ambiguity';

describe('analyzeAmbiguity', () => {
  it('asks to clarify vague creature/spell without a card name', () => {
    const result = analyzeAmbiguity(
      'Tô com o bicho na pilha, o oponente respondeu. Eu posso dar algo em resposta?',
    );
    expect(result.needsClarify).toBe(true);
    expect(result.questions[0]).toMatch(/Oracle/i);
  });

  it('does not force clarify when card names are present', () => {
    const result = analyzeAmbiguity(
      'O cara deu Path to Exile no meu bicho. Em resposta eu dei Ephemerate nele.',
    );
    expect(result.needsClarify).toBe(false);
  });

  it('flags English vague stack questions', () => {
    const result = analyzeAmbiguity(
      'Can I respond to that spell on the stack with my creature ability?',
    );
    expect(result.needsClarify).toBe(true);
  });
});
