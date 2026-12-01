import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { strings } from '@/lib/strings';

export type CalloutType = 'tip' | 'note' | 'warning' | 'science';

type CalloutProps = {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
};

/** Contextual aside from `docs/03-content-model.md` §11. */
export function Callout({ type = 'note', title, children }: CalloutProps) {
  return (
    <aside className={cn('callout', `callout-${type}`)}>
      <p className="callout-title">{title ?? strings.callout[type]}</p>
      <div className="callout-body">{children}</div>
    </aside>
  );
}