import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type ProseProps = {
  children: ReactNode;
  className?: string;
};

/** Reading column for MDX and any long-form body. Styling lives in globals.css. */
export function Prose({ children, className }: ProseProps) {
  return <div className={cn('prose', className)}>{children}</div>;
}
