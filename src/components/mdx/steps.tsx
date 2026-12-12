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
      {/* Paragraphs, not <p>: MDX steps may pass a Markdown paragraph as
          `children`, and <p> inside <p> makes the browser split the title off
          into an unstyled block. */}
      {title ? <div className="step-title">{title}</div> : null}
      <div className="step-body">{children}</div>
    </li>
  );
}