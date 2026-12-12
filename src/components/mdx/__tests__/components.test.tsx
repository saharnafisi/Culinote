import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Callout } from '../callout';
import { DataTable } from '../data-table';
import { DoDont } from '../do-dont';
import { Figure } from '../figure';
import { IngredientTable } from '../ingredient-table';
import { KeyTakeaways } from '../key-takeaways';
import { PullQuote } from '../pull-quote';
import { ScienceBox } from '../science-box';
import { Step, Steps } from '../steps';

describe('MDX components', () => {
  it('renders callout labels per variant', () => {
    const html = renderToStaticMarkup(<Callout type="tip">متن</Callout>);
    expect(html).toContain('callout-tip');
    expect(html).toContain('نکته');
  });

  it('renders a caption and table cells', () => {
    const html = renderToStaticMarkup(
      <DataTable caption="جدول آزمایشی" columns={['عامل', 'اثر']} rows={[['دما', 'بالا']]} />,
    );
    expect(html).toContain('<caption>جدول آزمایشی</caption>');
    expect(html).toContain('<th scope="col">عامل</th>');
    expect(html).toContain('<td>بالا</td>');
  });

  it('renders steps as an ordered list', () => {
    const html = renderToStaticMarkup(
      <Steps>
        <Step title="اول">متن</Step>
        <Step>دوم</Step>
      </Steps>,
    );
    expect(html).toContain('<ol class="steps">');
    expect(html.match(/<li class="step">/g)).toHaveLength(2);
    expect(html).toContain('اول');
  });

  it('never nests a paragraph inside a step paragraph', () => {
    // Recipes pass a Markdown paragraph as step children. A <p> title would
    // make the browser close the title element early and drop its styling.
    const html = renderToStaticMarkup(
      <Steps>
        <Step title="ساختن رُو">
          <p>کره را ذوب کنید.</p>
        </Step>
      </Steps>,
    );
    expect(html).not.toMatch(/<p[^>]*>[^<]*<p/);
    expect(html).toContain('<div class="step-title">ساختن رُو</div>');
  });

  it('labels both do and do-not columns', () => {
    const html = renderToStaticMarkup(
      <DoDont do={<p>درست</p>} dont={<p>غلط</p>} />,
    );
    expect(html).toContain('do-dont-do');
    expect(html).toContain('do-dont-dont');
    expect(html).toContain('درست');
    expect(html).toContain('نادرست');
  });

  it('renders key takeaways with every item', () => {
    const html = renderToStaticMarkup(<KeyTakeaways items={['یک', 'دو']} />);
    expect(html).toContain('یک');
    expect(html).toContain('دو');
    expect(html).toContain('جمع‌بندی');
  });

  it('renders a lazy figure with alt text and credit', () => {
    const html = renderToStaticMarkup(
      <Figure
        src="/images/science/maillard.jpg"
        alt="پوستهٔ برشتهٔ نان"
        caption="سطح نان پیش از پخت"
        credit="عکس: آزمایشگاه"
        width={1200}
        height={675}
      />,
    );
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('alt="پوستهٔ برشتهٔ نان"');
    expect(html).toContain('width="1200"');
    expect(html).toContain('سطح نان پیش از پخت');
    expect(html).toContain('عکس: آزمایشگاه');
  });

  it('renders the science box as a native details element', () => {
    const html = renderToStaticMarkup(<ScienceBox title="چرا؟">توضیح علمی</ScienceBox>);
    expect(html).toContain('<details class="science-box">');
    expect(html).toContain('<summary>چرا؟</summary>');
    expect(html).toContain('توضیح علمی');
  });

  it('renders a pull quote with its source text', () => {
    const html = renderToStaticMarkup(<PullQuote>جملهٔ تأکیدی</PullQuote>);
    expect(html).toContain('<blockquote class="pull-quote">');
    expect(html).toContain('جملهٔ تأکیدی');
  });

  it('renders grouped ingredients with Persian digits and a null quantity label', () => {
    const html = renderToStaticMarkup(
      <IngredientTable
        groups={[
          {
            group: 'سس',
            items: [
              { quantity: 40, unit: 'گرم', name: 'کره', note: undefined },
              { quantity: null, unit: undefined, name: 'جوز هندی', note: undefined },
            ],
          },
        ]}
      />,
    );
    expect(html).toContain('۴۰');
    expect(html).toContain('کره');
    expect(html).toContain('به مقدار لازم');
  });
});