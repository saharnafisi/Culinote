import type { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  children?: ReactNode;
};

/** Shared heading block for section, listing, and static pages. */
export function PageHeader({ title, description, eyebrow, children }: PageHeaderProps) {
  return (
    <header className="page-header">
      {eyebrow ? <p className="page-header-eyebrow">{eyebrow}</p> : null}
      <h1 className="text-h1 text-text">{title}</h1>
      {description ? <p className="page-header-description">{description}</p> : null}
      {children}
    </header>
  );
}