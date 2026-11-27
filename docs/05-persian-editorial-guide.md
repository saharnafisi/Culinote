# 05 · Persian Editorial Guide

Rules for everything a reader sees. Code and docs are English; published content is **Persian only**.

## 1. Voice

- **Authoritative, not stiff.** Write as an experienced cook explaining to a curious adult.
- **Second person plural** (`شما`) for instructions. Impersonal for science (`آب در دمای ۱۰۰ درجه می‌جوشد`).
- **Explain the mechanism before the instruction.** "چرا" then "چگونه".
- **Be concrete.** Temperatures, times, ratios, visual cues. Avoid "کمی" and "به دلخواه" when a number exists.
- **No filler.** Delete openings like «در این مقاله قصد داریم…», «همان‌طور که می‌دانید…», «امروزه…».
- **No over-hedging.** State the finding; qualify only where evidence is genuinely contested.
- **No marketing superlatives.** «بهترین», «بی‌نظیر», «فوق‌العاده» only when they are the actual claim being explained.
- **Untranslated jargon is a defect.** Every technical term is either explained inline or linked to the glossary.

## 2. Orthography (mechanical, checkable)

| Rule | Correct | Wrong |
|---|---|---|
| Use Persian yeh (U+06CC) | `می‌شود` | `مي شود` (Arabic yeh) |
| Use Persian kaf (U+06A9) | `کره` | `كره` (Arabic kaf) |
| ZWNJ in verb prefixes | `می‌کند`, `نمی‌رود` | `می کند`, `نمی رود` |
| ZWNJ before plural/possessive | `کتاب‌ها`, `دسته‌های` | `کتاب ها`, `دست های` |
| Comparatives attach directly | `بهتر`, `بزرگترین` | `به تر`, `بزرگ ترین` |
| ZWNJ in compounds | `برشته‌کردن`, `دم‌کشیدن`, `آب‌پز`, `نیم‌پز` | `برشته کردن` (when a single concept) |
| Persian comma | `،` | `,` |
| Persian semicolon | `؛` | `;` |
| Persian question mark | `؟` | `?` |
| Persian quotes | `«متن»` | `"متن"` |
| Persian digits | `۱۸۰ درجه` | `180 درجه` |
| Decimal separator | `۲٫۵` | `2.5` (inside Persian prose) |
| Percent | `درصد` | `%` |
| No space before punctuation | `نمک، فلفل` | `نمک ، فلفل` |
| One space after punctuation | `نمک. سپس` | `نمک.سپس` |

**Decision rule for compounds:** if the two words form one concept with a single stress and cannot be separated by a modifier, join with ZWNJ (`دم‌کشیدن`). If they are a verb phrase with an object, keep the space (`برنج را دم می‌کنیم`).

**Numeric tables and units:** units are Persian words (`گرم`, `میلی‌لیتر`, `درجه سانتیگراد`). Numbers inside tables are Persian digits. Latin numerals appear only inside code, file paths, and `<span lang="en">` blocks.

**Mixed direction:** a Latin term inside a sentence is wrapped in `lang="en" dir="ltr"` by the renderer. Multi-word Latin phrases must never be left to bidi guessing.

## 3. Preferred terminology

Use the right column consistently. Do not invent Persian coinages when a term is already established in Persian culinary writing.

| English | Preferred Persian | Avoid |
|---|---|---|
| Maillard reaction | واکنش میلارد | واکنش مایارد، براونینگ |
| Caramelization | کاراملیزاسیون | کاراملایزیشن |
| Denaturation | دناتوراسیون | تغییر ماهیت (as a term) |
| Coagulation | کواگولاسیون / انعقاد | لخته‌شدن (only as explanation) |
| Gelatinization | ژلاتینیزاسیون | ژلاتینی شدن (as a term) |
| Retrogradation | رتروگراداسیون | — |
| Emulsion | امولسیون | شیرابه، مخلوط |
| Emulsifier | امولسیفایر | چسباننده |
| Mise en place | میز‌ان‌پلاس | آماده‌سازی (use as the gloss, not the term) |
| Conduction | هدایت حرارتی | انتقال گرمایی (ambiguous) |
| Convection | همرفت | جابه‌جایی (ambiguous) |
| Radiation | تابش | تشعشع (unless discussing ionizing radiation) |
| Gluten | گلوتن | — |
| Collagen | کلاژن | — |
| Osmosis | اسمز | — |
| Fermentation | تخمیر | — |
| pH | pH | پیاچ |
| Acidity | اسیدیته | ترشی (taste, not chemistry) |
| Blanching | بلانش | سفید‌پزی (as the term) |
| Deglazing | دگلز کردن | — |
| Reduction | تغلیظ با جوشاندن | کاهش |
| Resting (meat) | استراحت دادن | — |
| Tempering (chocolate/egg) | تمپر کردن | — |
| Seasoning | چاشنی زدن | طعم‌دار کردن (vague) |
| Umami | اومامی | — |
| Searing | سرخ‌کردن سطحی | — |
| Sautéing | تفت دادن | — |
| Roasting | برشته‌کردن در فر | کبابی کردن (different method) |

First use of a science term in an article: give the Persian term, then the Latin in parentheses with `lang="en"`. Later uses: Persian only.

## 4. Article structure

```
# Title (front matter title is authoritative; body must not repeat it)
Lead paragraph — 2–3 sentences: what this is and why it matters. No heading.

## What is happening
Mechanism, at the level the audience needs.

## How to do it / What it changes
Procedure or consequences, with numbers.

## Common mistakes
2–4 specific failure modes and their causes.

## Key takeaways
<Rendered by <KeyTakeaways>> — 3–5 items, one line each.

## References
<Rendered from front matter references>
```

- Target 700–1,600 words for a reference article; 400–800 for a glossary-adjacent piece.
- H2 only for sections; H3 only inside an H2. Never skip levels.
- One idea per paragraph; 3–5 sentences maximum.
- Use a table when three or more comparable values exist.
- Use `<Callout type="warning">` for safety-critical points (oil temperature, food safety, pressure cooking).
- Every article ends with `<KeyTakeaways>`.

## 5. Recipe structure

```
## در یک نگاه        ← yield, times, difficulty (rendered from front matter)
## مواد لازم          ← <IngredientTable>, grouped
## روش تهیه           ← <Steps>/<Step>, numbered, each with a done-cue
## نکته‌ها و خطا‌های رایج  ← tips list
## چرا این‌طور کار می‌کند  ← link to the technique/science article(s)
```

- Every step ends with a **cue** (colour, sound, texture, time), not just an action.
- Quantities are consistent within a recipe; state the unit once per column.
- Do not write a recipe whose technique is not explained somewhere on the site — link it in `techniques`.

## 6. Titles and summaries

- Title: 20–70 characters, specific, includes the searchable noun. `واکنش میلارد: چرا غذا قهوه‌ای می‌شود` is better than `راز طعم`.
- No clickbait, no numerals-as-list-marketing, no trailing period.
- Summary: 60–160 characters, two sentences, answers "what will I learn". It is the meta description and search snippet — it must stand alone without the title.

## 7. References and attribution

- `references` is mandatory for the `science`, `methods`, `techniques`, and `ingredients` pillars.
- Prefer books and established publications: McGee's *On Food and Cooking*, Harold McGee's *Curious Cook*, Hervé This, Shirley Corriher, Kenji López-Alt, *Cook's Illustrated*, peer-reviewed food-science literature.
- Cite the source of a specific figure (e.g. a temperature) where it matters.
- **Never copy text.** No translated passages longer than a single attributed quotation (≤ 25 words).
- Do not cite a source you have not verified exists.

## 8. Images and captions

- Caption states what the reader should notice, not what the image is.
- Alt text is a plain description for someone who cannot see it.
- No watermarked or unlicensed images.

## 9. Prohibited

- Machine translation pasted as finished content.
- Filler sections to satisfy a template.
- Claims about health outcomes ("این غذا سیستم ایمنی را تقویت می‌کند") — outside scope and a liability.
- Unattributed statistics.
- Emoji as structure.
- Latin text rendered right-to-left mid-sentence.
- Mixed digits within one sentence.

## 10. Review checklist

- [ ] Read aloud — does it sound like a person, not a translation?
- [ ] Every ZWNJ correct
- [ ] No Arabic yeh/kaf characters (`\u064A`, `\u0643`) in the file
- [ ] All digits Persian in prose
- [ ] Punctuation Persian, no stray ASCII
- [ ] Terms match §3
- [ ] First-use Latin gloss present for science terms
- [ ] No paragraph over five sentences
- [ ] References present and real
- [ ] Glossary terms used in the body exist