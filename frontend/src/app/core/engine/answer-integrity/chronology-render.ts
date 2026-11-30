import type { NarrativeBundle, NarrativeStep } from './types';

export type ChronologyLanguage = 'en' | 'pt';

function langOf(code: string | undefined): ChronologyLanguage {
  if (!code || code === 'und') {
    return 'en';
  }
  return code.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

function renderCombatDamage(step: NarrativeStep, lang: ChronologyLanguage): string {
  const assignments = step.facts.find((f) => f.type === 'damage_assignments');
  const count = typeof assignments?.value === 'number' ? assignments.value : 0;
  const events = step.facts.filter((f) => f.type === 'damage_event');
  const blockedEmpty = step.facts.some(
    (f) => f.type === 'blocked_attacker_no_current_blockers' && f.value === true,
  );

  if (lang === 'pt') {
    const lines = [
      `Passo de dano de combate ocorre (${count} atribuição(ões)).`,
    ];
    if (count === 0) {
      lines.push(
        'Zero atribuições de dano neste passo (o passo acontece mesmo assim).',
      );
      if (blockedEmpty) {
        lines.push(
          'Atacante permanece bloqueado sem bloqueadores atuais e sem atropelar — não atribui dano.',
        );
      }
    } else {
      for (const e of events) {
        const v = e.value as { from: string; to: string; amount: number };
        lines.push(
          `${v.from} causa ${v.amount} de dano a ${v.to}.`,
        );
      }
    }
    return lines.join(' ');
  }

  const lines = [
    `Combat damage step occurs (${count} assignment(s)).`,
  ];
  if (count === 0) {
    lines.push(
      'Zero damage assignments in this step (the step still occurs).',
    );
    if (blockedEmpty) {
      lines.push(
        'Attacker remains blocked with no current blockers and no trample — assigns no damage.',
      );
    }
  } else {
    for (const e of events) {
      const v = e.value as { from: string; to: string; amount: number };
      lines.push(`${v.from} deals ${v.amount} damage to ${v.to}.`);
    }
  }
  return lines.join(' ');
}

function renderSba(step: NarrativeStep, lang: ChronologyLanguage): string {
  const destroyed = step.facts.find((f) => f.type === 'object_destroyed');
  const zone = step.facts.find((f) => f.type === 'zone_change');
  const v = (destroyed?.value ?? zone?.value) as
    | { objectId?: string; to?: string; damageMarked?: number; sbaRule?: string }
    | undefined;
  if (lang === 'pt') {
    return `Ação baseada no estado: ${v?.objectId ?? 'objeto'} vai para ${v?.to ?? 'graveyard'}${
      typeof v?.damageMarked === 'number' ? ` (dano marcado no momento: ${v.damageMarked})` : ''
    }${v?.sbaRule ? ` [${v.sbaRule}]` : ''}.`;
  }
  return `State-based action: ${v?.objectId ?? 'object'} moves to ${v?.to ?? 'graveyard'}${
    typeof v?.damageMarked === 'number' ? ` (damage marked at destroy: ${v.damageMarked})` : ''
  }${v?.sbaRule ? ` [${v.sbaRule}]` : ''}.`;
}

function renderPriority(lang: ChronologyLanguage): string {
  return lang === 'pt'
    ? 'Janela de prioridade após o dano de combate — os jogadores passam.'
    : 'Priority window after combat damage — players pass.';
}

function renderAdvance(step: NarrativeStep, lang: ChronologyLanguage): string {
  const fact = step.facts.find((f) => f.type === 'phase_advance');
  const v = fact?.value as { from?: string; to?: string } | undefined;
  if (lang === 'pt') {
    return `Avanço de passo: ${v?.from ?? '?'} → ${v?.to ?? '?'}.`;
  }
  return `Step advance: ${v?.from ?? '?'} → ${v?.to ?? '?'}.`;
}

function renderStep(step: NarrativeStep, lang: ChronologyLanguage): string {
  switch (step.eventType) {
    case 'combat_damage':
      return renderCombatDamage(step, lang);
    case 'sba':
      return renderSba(step, lang);
    case 'priority':
      return renderPriority(lang);
    case 'step_advance':
      return renderAdvance(step, lang);
    default:
      return step.summary;
  }
}

/**
 * Deterministic chronology bullets from the narrative bundle.
 * Language: pt when languageCode starts with pt; otherwise en.
 */
export function renderChronology(
  bundle: NarrativeBundle,
  languageCode?: string,
): string {
  const lang = langOf(languageCode);
  // Plain title (not ##) so this nests under ## Answer without stacked H2s.
  const header =
    lang === 'pt'
      ? '**Cronologia (autoritativa — Rules Engine)**'
      : '**Chronology (authoritative — Rules Engine)**';
  const bullets = bundle.steps.map((s, i) => `${i + 1}. ${renderStep(s, lang)}`);
  const finalHeader =
    lang === 'pt' ? '### Estado final' : '### Final state';
  const finals = bundle.finalObjects.map(
    (o) =>
      `- ${o.objectId}: zone=${o.zone}, damageMarked=${o.damageMarked}`,
  );
  return [header, ...bullets, '', finalHeader, ...finals].join('\n');
}
