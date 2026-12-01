import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';
import { glossaryPlugin, type GlossaryPluginOptions } from '../glossary-plugin';

type Node = {
  type: string;
  value?: string;
  name?: string;
  attributes?: Array<{ name: string; value?: string }>;
  children?: Node[];
};

function run(markdown: string, options: GlossaryPluginOptions): Node {
  const processor = unified().use(remarkParse).use(glossaryPlugin, options);
  const tree = processor.parse(markdown);
  return processor.runSync(tree) as unknown as Node;
}

function collectLinks(node: Node): Node[] {
  const found: Node[] = [];
  if (node.type === 'mdxJsxTextElement') found.push(node);
  for (const child of node.children ?? []) found.push(...collectLinks(child));
  return found;
}

function linkText(link: Node): string {
  return (link.children ?? []).map((child) => child.value ?? '').join('');
}

const maillard = {
  slug: 'maillard-reaction',
  term: 'واکنش میلارد',
  aliases: ['میلارد'],
};

describe('glossaryPlugin', () => {
  it('links only the first occurrence of a term', () => {
    const tree = run('میلارد رخ می‌دهد و بعد دوباره میلارد.', { terms: [maillard] });
    expect(collectLinks(tree)).toHaveLength(1);
  });

  it('matches aliases to the term', () => {
    const tree = run('میلارد رخ می‌دهد.', { terms: [maillard] });
    const [link] = collectLinks(tree);
    expect(link?.attributes?.find((a) => a.name === 'slug')?.value).toBe('maillard-reaction');
  });

  it('skips headings, links, inline code, and code blocks', () => {
    const markdown = [
      '## میلارد',
      '',
      '[میلارد](/somewhere)',
      '',
      '`میلارد`',
      '',
      '    میلارد',
      '',
      'میلارد پایانی',
    ].join('\n');
    const tree = run(markdown, { terms: [maillard] });
    expect(collectLinks(tree)).toHaveLength(1);
    expect(linkText(collectLinks(tree)[0] as Node)).toBe('میلارد');
  });

  it('links component children but never touches component props', () => {
    const propText = 'میلارد';
    const tree: Node = {
      type: 'root',
      children: [
        {
          type: 'mdxJsxFlowElement',
          name: 'Callout',
          attributes: [{ name: 'title', value: propText }],
          children: [{ type: 'paragraph', children: [{ type: 'text', value: 'متن میلارد در بدنه' }] }],
        },
      ],
    };
    const processor = unified().use(glossaryPlugin, { terms: [maillard] });
    const result = processor.runSync(tree as never) as unknown as Node;

    expect(collectLinks(result)).toHaveLength(1);
    const component = result.children?.[0] as Node;
    expect(component.attributes?.[0]?.value).toBe(propText);
    expect(linkText(collectLinks(result)[0] as Node)).toBe('میلارد');
  });

  it('preserves the original characters of the matched text', () => {
    const term = { slug: 'browning', term: 'قهوه‌ای شدن' };
    const tree = run('قهوه‌ای شدن روی سطح رخ می‌دهد.', { terms: [term] });
    const [link] = collectLinks(tree);
    expect(linkText(link as Node)).toBe('قهوه‌ای شدن');
  });

  it('does not link a term to itself when excludeSlug is set', () => {
    const tree = run('واکنش میلارد را توضیح می‌دهد.', {
      terms: [maillard],
      excludeSlug: 'maillard-reaction',
    });
    expect(collectLinks(tree)).toHaveLength(0);
  });

  it('does not match a term inside a longer word', () => {
    const tree = run('روش کار ساده است.', { terms: [{ slug: 'roux', term: 'رو' }] });
    expect(collectLinks(tree)).toHaveLength(0);

    const standalone = run('رو خوب است.', { terms: [{ slug: 'roux', term: 'رو' }] });
    expect(collectLinks(standalone)).toHaveLength(1);
  });

  it('links each distinct term once', () => {
    const tree = run('میلارد و کاراملیزاسیون. میلارد دوباره.', {
      terms: [maillard, { slug: 'caramelization', term: 'کاراملیزاسیون' }],
    });
    expect(collectLinks(tree)).toHaveLength(2);
  });
});