/**
 * Small fixtures adapted from MTG data masses + multi-language LID samples.
 * Not a full corpus — patterns only for unit tests.
 */
export const SAMPLE_QUESTIONS = [
  {
    id: 'pt-stack-commander',
    text: 'Se eu castar meu comandante e o cara der Counterspell nele, o trigger de cast dele ainda vai pra pilha ou é anulado junto?',
    expectLanguageCode: 'pt',
    expectDomain: 'rules' as const,
    needsClarify: false,
  },
  {
    id: 'pt-path-ephemerate',
    text: 'O cara deu Path to Exile no meu bicho. Em resposta eu dei Ephemerate nele. Quando o Path tentar resolver, ele dá fizzle e eu não busco terreno básico, certo?',
    expectLanguageCode: 'pt',
    expectDomain: 'rules' as const,
    needsClarify: false,
  },
  {
    id: 'pt-vague-creature',
    text: 'Tô com o bicho na pilha, o oponente respondeu. Eu posso dar algo em resposta?',
    expectLanguageCode: 'pt',
    expectDomain: 'clarify' as const,
    needsClarify: true,
  },
  {
    id: 'pt-empty-library',
    text: 'O que acontece se um jogador precisar comprar e o grimório estiver vazio?',
    expectLanguageCode: 'pt',
    expectDomain: 'rules' as const,
    needsClarify: false,
  },
  {
    id: 'en-empty-library',
    text: 'What happens when a player draws from an empty library?',
    expectLanguageCode: 'en',
    expectDomain: 'rules' as const,
    needsClarify: false,
  },
  {
    id: 'en-layers-blood-moon',
    text: 'If Blood Moon is on the battlefield and I control Urborg, Tomb of Yawgmoth, do my nonbasics still make black mana?',
    expectLanguageCode: 'en',
    expectDomain: 'rules' as const,
    needsClarify: false,
  },
  {
    id: 'es-counterspell',
    text: 'Si lanzo Counterspell sobre tu hechizo en la pila, el original se anula por completo?',
    expectLanguageCode: 'es',
    expectDomain: 'rules' as const,
    needsClarify: false,
  },
  {
    id: 'pt-trample-blockers',
    text: 'Bati com um bicho 5/5 com Trample e o oponente bloqueou com dois bichos 3/3. Eu posso matar um e passar dano pro jogador?',
    expectLanguageCode: 'pt',
    expectDomain: 'rules' as const,
    needsClarify: false,
  },
  {
    id: 'pt-combo-loop',
    text: 'Esse combo de Worldgorger Dragon com Animate Dead como funciona no Spellbook e na pilha?',
    expectLanguageCode: 'pt',
    expectDomain: 'combo' as const,
    needsClarify: false,
  },
  {
    id: 'en-combo',
    text: 'Is there an infinite combo with Isochron Scepter and Dramatic Reversal?',
    expectLanguageCode: 'en',
    expectDomain: 'combo' as const,
    needsClarify: false,
  },
  {
    id: 'en-vague',
    text: 'Can I respond to that spell on the stack with my creature ability?',
    expectLanguageCode: 'en',
    expectDomain: 'clarify' as const,
    needsClarify: true,
  },
  {
    id: 'out-of-scope',
    text: 'What is the weather tomorrow in São Paulo?',
    expectLanguageCode: 'en',
    expectDomain: 'out_of_scope' as const,
    needsClarify: false,
  },
  {
    id: 'pt-dress-down',
    text: 'Tô com Bello, Bard of the Brambles na mesa e no meu turno o oponente baixa Dress Down com Flash. Meus artefatos de custo 4+ continuam sendo criaturas 4/4?',
    expectLanguageCode: 'pt',
    expectDomain: 'rules' as const,
    needsClarify: false,
  },
] as const;
