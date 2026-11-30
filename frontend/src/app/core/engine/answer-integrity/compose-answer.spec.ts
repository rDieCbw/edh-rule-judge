import {
  citationSatisfiesRequired,
  citationWarningFromFinalList,
  filterUnsatisfiedRequiredRefs,
  isChapterHeaderRef,
  missingInfoNoteForCitationWarning,
} from './compose-answer';

describe('citationWarningFromFinalList honesty', () => {
  it('treats chapter headers as non-required', () => {
    expect(isChapterHeaderRef('704.5')).toBe(true);
    expect(isChapterHeaderRef('704.5g')).toBe(false);
    expect(
      citationWarningFromFinalList(['CR 704.5g', 'CR 510.1c'], {
        scope: 'local',
        requiredTrailRefs: ['704.5', '704.5g', '510.1c'],
      }),
    ).toBeNull();
  });

  it('treats 704.5f as satisfied when 704.5g is cited', () => {
    expect(
      citationSatisfiesRequired(
        '704.5f',
        new Set(['704.5g', '510.1c']),
      ),
    ).toBe(true);
    expect(
      filterUnsatisfiedRequiredRefs(
        ['704.5', '704.5f', '704.5g', '510.1c'],
        ['CR 704.5g', 'CR 510.1c'],
      ),
    ).toEqual([]);
  });

  it('still warns when a non-family required ref is missing', () => {
    expect(
      citationWarningFromFinalList(['CR 704.5g'], {
        scope: 'local',
        requiredTrailRefs: ['704.5g', '509.1h'],
      }),
    ).toBe('missing_requires_check_citations');
    expect(
      missingInfoNoteForCitationWarning('missing_requires_check_citations'),
    ).toContain('Citation coverage incomplete');
  });
});
