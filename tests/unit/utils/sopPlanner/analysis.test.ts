import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { analyseOutline, analysePart, countWords } from '@/utils/sopPlanner/analysis.ts';
import { EMPTY_ENTRIES } from '@/utils/sopPlanner/storage.ts';
import type { StockPhraseDefinition } from '@/utils/sopPlanner/types.ts';

const PHRASES: readonly StockPhraseDefinition[] = [
  { id: 'passionate', phrase: 'passionate about', why: 'vague', prompt: 'name a course' },
  { id: 'ready', phrase: "fully ready for a master's", why: 'conclusion', prompt: 'show prep' },
];

describe('sopPlanner/analysis', () => {
  it('counts words containing letters or digits and ignores punctuation-only tokens', () => {
    assert.equal(countWords(''), 0);
    assert.equal(countWords('   ---  ... '), 0);
    assert.equal(countWords('Built a 3D solver — tested on 12 meshes.'), 8);
  });

  it('matches case-insensitively across curly and straight apostrophes without overlap', () => {
    const result = analysePart(
      'I am PASSIONATE ABOUT robotics and fully ready for a master’s degree.',
      PHRASES,
    );
    assert.equal(result.matches.length, 2);
    assert.equal(result.matches[0].item.id, 'passionate');
    assert.equal(result.matches[1].item.id, 'ready');
    assert.equal(result.segments.filter((s) => s.kind === 'match').length, 2);
  });

  it('aggregates distinct phrase IDs across parts in analyseOutline', () => {
    const outline = analyseOutline(
      {
        ...EMPTY_ENTRIES,
        'why-subject': 'Passionate about systems.',
        next: 'Still passionate about systems.',
      },
      PHRASES,
    );
    assert.equal(outline.totalWords, 7);
    assert.equal(outline.totalMatchedSpans, 2);
    assert.equal(outline.totalFlaggedPhrases, 1);
  });
});
