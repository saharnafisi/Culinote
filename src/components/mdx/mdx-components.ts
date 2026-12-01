import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import { Callout } from './callout';
import { DataTable } from './data-table';
import { DoDont } from './do-dont';
import { Figure } from './figure';
import { GlossaryTerm } from './glossary-term';
import { IngredientTable } from './ingredient-table';
import { KeyTakeaways } from './key-takeaways';
import { PullQuote } from './pull-quote';
import { ScienceBox } from './science-box';
import { Step, Steps } from './steps';

/** Every component available in an MDX body (`docs/03-content-model.md` §11). */
export const mdxComponents: NonNullable<MDXRemoteProps['components']> = {
  Callout,
  Steps,
  Step,
  DataTable,
  Figure,
  PullQuote,
  DoDont,
  KeyTakeaways,
  ScienceBox,
  IngredientTable,
  GlossaryTerm,
};