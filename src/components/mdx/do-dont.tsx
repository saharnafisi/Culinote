import type { ReactNode } from 'react';
import { strings } from '@/lib/strings';

type DoDontProps = {
  do: ReactNode;
  dont: ReactNode;
};

/**
 * Correct vs incorrect practice. Two columns on wide screens, stacked on
 * mobile; each column carries a text label so colour is not the only cue.
 */
export function DoDont({ do: doItems, dont }: DoDontProps) {
  return (
    <div className="do-dont">
      <section className="do-dont-column do-dont-do" aria-label={strings.mdx.do}>
        <p className="do-dont-label">{strings.mdx.do}</p>
        <div className="do-dont-body">{doItems}</div>
      </section>
      <section className="do-dont-column do-dont-dont" aria-label={strings.mdx.dont}>
        <p className="do-dont-label">{strings.mdx.dont}</p>
        <div className="do-dont-body">{dont}</div>
      </section>
    </div>
  );
}