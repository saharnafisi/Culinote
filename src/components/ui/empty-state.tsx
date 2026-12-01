import type { ReactNode } from 'react';

type EmptyStateProps = {
  message: string;
  children?: ReactNode;
};

/** Honest, actionable empty state — never a "coming soon" placeholder. */
export function EmptyState({ message, children }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <p>{message}</p>
      {children}
    </div>
  );
}