import { useWindowEvent } from '@mantine/hooks';
import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { PAGE_LINKS, ROUTES, TOOL_GROUPS } from '@/utils/constants';

import styles from './styles.module.scss';

/** The label navigates; only the adjacent button toggles the grouped tool links. */
export default function ToolsNav({ mobile = false, onSelect }: { mobile?: boolean; onSelect?: () => void }) {
  const location = useLocation();
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === location.key;
  const id = mobile ? 'mobile-tools-links' : 'desktop-tools-links';
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // The inline panel floats over the page, so an outside press can close it at once, as the other
  // header groups do. In the phone menu the panel sits in the page flow: collapsing it on press would
  // move the links below it out from under the finger, so it stays open until a link is chosen or
  // the menu closes.
  useWindowEvent('pointerdown', (event) => {
    if (!mobile && open && !root.current?.contains(event.target as Node)) setOpenedOn(null);
  });

  const select = () => {
    setOpenedOn(null);
    onSelect?.();
  };

  return (
    <div
      ref={root}
      className={styles.toolsNav}
      data-mobile={mobile}
      onBlur={(event) => {
        if (!mobile && open && !event.currentTarget.contains(event.relatedTarget)) setOpenedOn(null);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        setOpenedOn(null);
        trigger.current?.focus();
      }}
    >
      <div className={styles.toolsTrigger}>
        <Link to={ROUTES.tools} className={mobile ? styles.menuLink : styles.link} onClick={select}>
          {PAGE_LINKS.tools.label}
        </Link>
        <button
          type="button"
          ref={trigger}
          className={styles.toolsToggle}
          aria-label="Free tools menu"
          aria-controls={id}
          aria-expanded={open}
          onClick={() => setOpenedOn(open ? null : location.key)}
        >
          <span aria-hidden="true" className={styles.chevron} data-open={open} />
        </button>
      </div>
      <div id={id} className={styles.toolsPanel} hidden={!open}>
        {TOOL_GROUPS.map((group) => (
          <div key={group.id} role="group" aria-labelledby={`${id}-${group.id}`} className={styles.toolsGroup}>
            <p id={`${id}-${group.id}`} className={styles.menuGroupLabel}>{group.label}</p>
            <ul>
              {group.tools.map((tool) => (
                <li key={tool.href}>
                  <Link to={tool.href} className={styles.groupLink} onClick={select}>{tool.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <Link to={ROUTES.tools} className={styles.groupLink} onClick={select}>See all free tools</Link>
      </div>
    </div>
  );
}
