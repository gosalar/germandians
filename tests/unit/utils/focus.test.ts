import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { ensureElementUnobscured } from '@/utils/focus.ts';

function stubViewport({
  navBottom = 0,
  barTop = 900,
  hitContains = true,
  elRect = { left: 20, top: 200, width: 300, height: 40, bottom: 240 },
}: {
  navBottom?: number;
  barTop?: number;
  hitContains?: boolean;
  elRect?: { left: number; top: number; width: number; height: number; bottom: number };
}) {
  let scrolled = false;
  const nav = navBottom > 0
    ? { getBoundingClientRect: () => ({ bottom: navBottom, height: navBottom }), __pos: 'sticky' }
    : null;
  const bar = barTop < 900
    ? { getBoundingClientRect: () => ({ top: barTop, height: 900 - barTop }), __pos: 'fixed' }
    : null;
  const element = {
    getBoundingClientRect: () => elRect,
    contains: (node: unknown) => hitContains && node === element,
    scrollIntoView: () => { scrolled = true; },
  } as unknown as HTMLElement;
  const other = { contains: () => false };

  Object.defineProperty(globalThis, 'window', {
    value: { innerWidth: 390, innerHeight: 900 },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'getComputedStyle', {
    value: (node: { __pos?: string }) => ({ position: node.__pos ?? 'static' }),
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'document', {
    value: {
      querySelector: (selector: string) => {
        if (selector === 'nav') return nav;
        if (selector === 'aside[data-visible="true"]') return bar;
        return null;
      },
      elementFromPoint: () => (hitContains ? element : other),
    },
    configurable: true,
    writable: true,
  });

  return { element, wasScrolled: () => scrolled };
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
  delete (globalThis as { document?: unknown }).document;
  delete (globalThis as { getComputedStyle?: unknown }).getComputedStyle;
});

describe('ensureElementUnobscured', () => {
  it('does not scroll when element sits clearly between sticky nav and mobile bar', () => {
    const { element, wasScrolled } = stubViewport({ navBottom: 72, barTop: 812 });
    ensureElementUnobscured(element);
    assert.equal(wasScrolled(), false);
  });

  it('scrolls when element top sits under the measured sticky nav', () => {
    const { element, wasScrolled } = stubViewport({
      navBottom: 72,
      elRect: { left: 20, top: 48, width: 300, height: 40, bottom: 88 },
    });
    ensureElementUnobscured(element);
    assert.equal(wasScrolled(), true);
  });

  it('scrolls when element bottom sits behind the visible mobile action bar', () => {
    const { element, wasScrolled } = stubViewport({
      barTop: 812,
      elRect: { left: 20, top: 790, width: 300, height: 48, bottom: 838 },
    });
    ensureElementUnobscured(element);
    assert.equal(wasScrolled(), true);
  });

  it('scrolls when elementFromPoint reports an overlapping element', () => {
    const { element, wasScrolled } = stubViewport({ hitContains: false });
    ensureElementUnobscured(element);
    assert.equal(wasScrolled(), true);
  });
});
