import type { ReactNode } from 'react';

type StepsProps = {
  children: ReactNode;
};

type StepProps = {
  title?: string;
  children: ReactNode;
};

/** Numbered procedure; `<ol>` gives RTL numerals for free. */
export function Steps({ children }: StepsProps) {
  return <ol className="steps">{children}</ol>;
}

export function Step({ title, children }: StepProps) {
  return (
    <li className="step">
      {title ? <p className="step-title">{title}</p> : null}
      <div className="step-body">{children}</div>
    </li>
  );
}