import type { ReactNode } from 'react';

type PullQuoteProps = {
  children: ReactNode;
};

/** Emphasis pulled from the body; never used for citations. */
export function PullQuote({ children }: PullQuoteProps) {
  return <blockquote className="pull-quote">{children}</blockquote>;
}