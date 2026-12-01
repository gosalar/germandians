import { Button } from '@mantine/core';
import { useId, type RefObject } from 'react';

import styles from './styles.module.scss';

export interface InlineConfirmProps {
  id?: string;
  prompt: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  cancelRef?: RefObject<HTMLButtonElement | null>;
  cancelId?: string;
  tone?: 'light' | 'dark';
  layout?: 'inline' | 'stacked';
  size?: 'nav' | 'md';
  disabled?: boolean;
  className?: string;
}

/** Accessible inline confirmation group. Initial focus lands on Cancel for double-Enter safety. */
export default function InlineConfirm({
  id,
  prompt,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  cancelRef,
  cancelId,
  tone = 'light',
  layout = 'inline',
  size = 'md',
  disabled = false,
  className,
}: InlineConfirmProps) {
  const promptId = useId();
  const confirmVariant = tone === 'dark' ? 'yellow-dark' : 'navy';
  const cancelVariant = tone === 'dark' ? 'ring-dark' : 'outline';

  return (
    <div
      id={id}
      role="group"
      aria-labelledby={promptId}
      data-tone={tone}
      data-layout={layout}
      className={className ? `${styles.root} ${className}` : styles.root}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !disabled) {
          event.preventDefault();
          event.stopPropagation();
          onCancel();
        }
      }}
    >
      <p id={promptId} className={styles.prompt}>
        {prompt}
      </p>
      <div className={styles.actions}>
        <Button
          id={cancelId}
          ref={cancelRef}
          type="button"
          variant={cancelVariant}
          size={size}
          disabled={disabled}
          onClick={onCancel}
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant={confirmVariant}
          size={size}
          disabled={disabled}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}
