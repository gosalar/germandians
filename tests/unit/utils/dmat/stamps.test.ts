import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { STAMP_IDS, earnedStamps } from '../../../../src/utils/dmat/stamps.ts';
import { createSession, type Session } from '../../../../src/utils/dmat/session.ts';
import type { SectionId } from '../../../../src/utils/dmat/types.ts';

/**
 * Stamps are earned by how a test was taken, never by how many answers were right. Each rule is pinned
 * against a minimal finished-session fixture. Timestamps that depend on the local clock use the Date
 * constructor with local components, so the tests do not depend on the runner's timezone.
 */

const MINUTE = 60_000;
const at = (hour: number) => new Date(2026, 0, 1, hour, 0, 0).getTime();

const run = (id: SectionId, overrides: Partial<Session['sections'][number]> = {}) => ({
  id,
  setId: 'mock',
  mock: 1,
  startedAt: 0,
  endedAt: 10 * MINUTE,
  endedBy: 'visitor' as const,
  ...overrides,
});

const fullSession = (overrides: Partial<Session> = {}): Session => ({
  ...createSession('full', {}, 0, false),
  createdAt: at(12),
  finishedAt: 1_000,
  sections: [run('figures'), run('equations'), run('latin'), run('academic')],
  ...overrides,
});

const sectionSession = (id: SectionId = 'figures', overrides: Partial<Session> = {}): Session => ({
  ...createSession('section', { section: id }, 0, false),
  createdAt: at(12),
  finishedAt: 1_000,
  sections: [run(id)],
  ...overrides,
});

describe('earnedStamps', () => {
  test('a completed full mock earns the completion stamps in a fixed order', () => {
    assert.deepEqual(earnedStamps(fullSession()), ['geschafft', 'durchgehalten', 'puenktlich']);
    assert.deepEqual(STAMP_IDS.slice(0, 3), ['geschafft', 'durchgehalten', 'puenktlich']);
  });

  test('practice earns no completion stamp', () => {
    const session: Session = {
      ...createSession('practice', {}, 0, false),
      createdAt: at(12),
      finishedAt: 1_000,
      sections: [run('figures')],
    };
    assert.ok(!earnedStamps(session).includes('geschafft'));
  });

  test('an unfinished or stopped run earns no completion stamp', () => {
    assert.ok(!earnedStamps(fullSession({ finishedAt: null })).includes('geschafft'));
    const stopped = fullSession({
      sections: [run('figures'), run('equations', { endedBy: 'stop' }), run('latin'), run('academic')],
    });
    assert.ok(!earnedStamps(stopped).includes('geschafft'));
  });

  test('durchgehalten is the full-mock stamp only', () => {
    assert.ok(!earnedStamps(sectionSession()).includes('durchgehalten'));
  });

  test('puenktlich needs a section ended by the visitor inside its time', () => {
    assert.ok(earnedStamps(sectionSession('figures')).includes('puenktlich'));

    const atTheLimit = sectionSession('figures', {
      sections: [run('figures', { startedAt: 0, endedAt: 25 * MINUTE })],
    });
    assert.ok(!earnedStamps(atTheLimit).includes('puenktlich'), 'the limit must be strictly inside');

    const byTime = sectionSession('figures', {
      sections: [run('figures', { startedAt: 0, endedAt: 20 * MINUTE, endedBy: 'time' })],
    });
    assert.ok(!earnedStamps(byTime).includes('puenktlich'));
  });

  test('puenktlich uses the academic duration for the academic module', () => {
    const academic = sectionSession('academic', {
      sections: [run('academic', { startedAt: 0, endedAt: 80 * MINUTE })],
    });
    assert.ok(earnedStamps(academic).includes('puenktlich'));
  });

  test('ohnePause needs the academic module to start within a minute of the break', () => {
    const breakAt = at(12);
    const withAcademic = (startedAt: number) =>
      fullSession({ breakStartedAt: breakAt, sections: [run('figures'), run('equations'), run('latin'), run('academic', { startedAt })] });

    assert.ok(earnedStamps(withAcademic(breakAt + 30_000)).includes('ohnePause'));
    assert.ok(!earnedStamps(withAcademic(breakAt + MINUTE)).includes('ohnePause'));
    assert.ok(!earnedStamps(withAcademic(breakAt - 1)).includes('ohnePause'));
    assert.ok(!earnedStamps(fullSession({ breakStartedAt: breakAt })).includes('ohnePause'), 'the academic module must start after the break');
  });

  test('nachteule and fruehaufsteher follow the local start hour', () => {
    assert.ok(earnedStamps(fullSession({ createdAt: at(23) })).includes('nachteule'));
    assert.ok(!earnedStamps(fullSession({ createdAt: at(12) })).includes('nachteule'));
    assert.ok(earnedStamps(fullSession({ createdAt: at(5) })).includes('fruehaufsteher'));
    assert.ok(!earnedStamps(fullSession({ createdAt: at(12) })).includes('fruehaufsteher'));
  });

  test('wiederDa marks a session that began while a finished one was saved', () => {
    assert.ok(earnedStamps(fullSession({ returning: true })).includes('wiederDa'));
    assert.ok(!earnedStamps(fullSession({ returning: false })).includes('wiederDa'));
  });
});
