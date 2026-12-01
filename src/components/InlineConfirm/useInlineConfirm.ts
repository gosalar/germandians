import { useEffect, useRef, useState } from 'react';

import { ensureElementUnobscured } from '@/utils/focus';

/**
 * Manages state and focus for an inline destructive confirmation prompt.
 * Opening moves focus to Cancel so an accidental double-Enter cannot delete entries;
 * closing returns focus to the triggering button unless suppressed (e.g. item removed).
 */
export function useInlineConfirm<Basis>() {
  const [basis, setBasis] = useState<Basis | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);
  const open = basis !== null;

  useEffect(() => {
    if (open) {
      const cancel = cancelRef.current;
      if (cancel) {
        cancel.focus({ preventScroll: true });
        ensureElementUnobscured(cancel);
      }
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      const trigger = triggerRef.current;
      if (trigger) {
        trigger.focus({ preventScroll: true });
        ensureElementUnobscured(trigger);
      }
    }
  }, [open]);

  const openConfirm = (snapshot: Basis) => {
    setBasis(snapshot);
  };

  const closeConfirm = (restoreFocus = true) => {
    restoreFocusRef.current = restoreFocus;
    setBasis(null);
  };

  return {
    basis,
    open,
    triggerRef,
    cancelRef,
    openConfirm,
    closeConfirm,
  };
}
