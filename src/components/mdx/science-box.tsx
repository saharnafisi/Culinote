import type { ReactNode } from 'react';

type ScienceBoxProps = {
  title: string;
  children: ReactNode;
};

/**
 * Deep-dive explanation. A native `<details>` keeps it collapsible without
 * JavaScript; the M2 print stylesheet expands it for paper.
 */
export function ScienceBox({ title, children }: ScienceBoxProps) {
  return (
    <details className="science-box">
      <summary>{title}</summary>
      <div className="science-box-body">{children}</div>
    </details>
  );
}