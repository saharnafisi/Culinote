import { z } from 'zod';
import { SECTION_IDS } from './sections';

/**
 * Content schemas — the executable form of `docs/03-content-model.md`.
 *
 * Keep this file, that document, and `public/admin/config.yml` in sync. Errors
 * thrown here carry a `path` (the field) so the loader can report
 * `file → field → reason` before the build continues.
 */

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const CONTENT_ID_PATTERN =
  /^(?:fundamentals|techniques|methods|ingredients|science|tips|recipes|glossary|pages)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const TECHNIQUE_ID_PATTERN = /^techniques\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export const RECIPE_CATEGORIES = ['sauce', 'rice', 'protein', 'baking', 'salad', 'dessert'] as const;

export type Level = (typeof LEVELS)[number];
export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];

/** Pillars whose claims must cite at least one reference. */
const REFERENCE_REQUIRED_SECTIONS = new Set(['science', 'methods', 'techniques', 'ingredients']);

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Turn an empty/whitespace string or YAML null from front matter into "not provided". */
function blankToUndefined<T extends z.ZodType>(schema: T) {
  return z.preprocess(
    (value) =>
      value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value,
    schema.optional(),
  );
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** `gray-matter` parses unquoted YAML dates into `Date`; normalise both forms. */
function parseIsoDate(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!ISO_DATE_PATTERN.test(trimmed)) return null;
    const date = new Date(`${trimmed}T00:00:00.000Z`);
    return Number.isNaN(date.getTime()) ? null : trimmed;
  }
  return null;
}

const isoDateSchema = z.preprocess(
  (value) => parseIsoDate(value) ?? value,
  z.string().regex(ISO_DATE_PATTERN, 'must be an ISO date (YYYY-MM-DD)'),
);

function isNotFuture(value: string): boolean {
  return value <= new Date().toISOString().slice(0, 10);
}

const publishedAtSchema = isoDateSchema.refine(isNotFuture, 'must not be in the future');

export const titleSchema = z
  .string()
  .trim()
  .min(20, 'title must be at least 20 characters')
  .max(70, 'title must be at most 70 characters')
  .refine((value) => !/[.۔]$/u.test(value), 'title must not end with a period');

const recipeTitleSchema = z
  .string()
  .trim()
  .min(5, 'title must be at least 5 characters')
  .max(70, 'title must be at most 70 characters')
  .refine((value) => !/[.۔]$/u.test(value), 'title must not end with a period');

const pageTitleSchema = z
  .string()
  .trim()
  .min(3, 'title must be at least 3 characters')
  .max(70, 'title must be at most 70 characters')
  .refine((value) => !/[.۔]$/u.test(value), 'title must not end with a period');

const summarySchema = z
  .string()
  .trim()
  .min(60, 'summary must be at least 60 characters')
  .max(160, 'summary must be at most 160 characters')
  .refine(
    (value) => !/[[\]*_`#<>]/.test(value) && !value.includes('\n'),
    'summary must be plain text without markdown',
  );

const slugSchema = z
  .string()
  .trim()
  .min(3, 'slug must be at least 3 characters')
  .max(80, 'slug must be at most 80 characters')
  .regex(SLUG_PATTERN, 'slug must be latin kebab-case');

const tagSchema = z
  .string()
  .trim()
  .min(1, 'tag must not be empty')
  .regex(/[\u0600-\u06ff]/, 'tag must be Persian');

const tagsSchema = z
  .array(tagSchema)
  .min(1, 'at least one tag is required')
  .refine((values) => new Set(values).size === values.length, 'tags must not contain duplicates');

const contentIdSchema = z.string().trim().regex(CONTENT_ID_PATTERN, 'must be a <collection>/<slug> id');
const contentIdsSchema = z.array(contentIdSchema).default([]);
const techniqueIdsSchema = z
  .array(z.string().trim().regex(TECHNIQUE_ID_PATTERN, 'must be a techniques/<slug> id'))
  .default([]);

export const referenceSchema = z.strictObject({
  title: z.string().trim().min(1, 'reference title is required'),
  author: blankToUndefined(z.string().trim().min(1)),
  year: blankToUndefined(
    z
      .union([z.number().int().min(1000).max(9999), z.string().regex(/^\d{4}$/, 'must be a year')])
      .transform((value) => (typeof value === 'string' ? Number(value) : value)),
  ),
  url: blankToUndefined(
    z.string().trim().refine(isHttpUrl, 'reference url must be a valid http(s) URL'),
  ),
});

const referencesSchema = z.array(referenceSchema).default([]);

const coverSchema = blankToUndefined(
  z
    .string()
    .trim()
    .regex(/^\/images\/[A-Za-z0-9._/-]+$/, 'cover must be a path under /images/'),
);

const coverAltSchema = blankToUndefined(z.string().trim().min(1).max(160));

const seoSchema = z.strictObject({
  title: blankToUndefined(z.string().trim().min(30).max(60)),
  description: blankToUndefined(z.string().trim().min(80).max(160)),
});

const sharedArticleFields = {
  title: titleSchema,
  slug: slugSchema,
  summary: summarySchema,
  tags: tagsSchema,
  related: contentIdsSchema,
  references: referencesSchema,
  cover: coverSchema,
  coverAlt: coverAltSchema,
  publishedAt: publishedAtSchema,
  updatedAt: blankToUndefined(isoDateSchema),
  draft: z.boolean().default(false),
  seo: seoSchema.optional(),
} as const;

export const articleSchema = z
  .strictObject({
    ...sharedArticleFields,
    section: z.enum(SECTION_IDS),
    level: z.enum(LEVELS),
    featured: z.boolean().default(false),
    order: blankToUndefined(z.number().int().min(0)),
  })
  .superRefine((value, ctx) => {
    if (value.cover && !value.coverAlt) {
      ctx.addIssue({
        code: 'custom',
        path: ['coverAlt'],
        message: 'coverAlt is required when cover is set',
      });
    }
    if (REFERENCE_REQUIRED_SECTIONS.has(value.section) && value.references.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['references'],
        message: `at least one reference is required for the ${value.section} section`,
      });
    }
  });

function parseQuantity(value: number | string): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  const normalized = value.trim().replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
  const fraction = /^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(normalized);
  if (fraction) {
    const numerator = Number(fraction[1]);
    const denominator = Number(fraction[2]);
    return denominator > 0 && numerator > 0 ? numerator / denominator : null;
  }
  const numeric = Number(normalized.replace(/[٫,]/g, '.'));
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

const quantitySchema = z
  .union([z.number(), z.string(), z.null()])
  .transform((value, ctx) => {
    if (value === null) return null;
    const parsed = parseQuantity(value);
    if (parsed === null) {
      ctx.addIssue({
        code: 'custom',
        message: 'quantity must be a positive number or numeric string',
      });
      return z.NEVER;
    }
    return parsed;
  });

const ingredientItemSchema = z.strictObject({
  quantity: z.preprocess((value) => (value === undefined ? null : value), quantitySchema),
  unit: blankToUndefined(z.string().trim().min(1)),
  name: z.string().trim().min(1, 'ingredient name is required'),
  note: blankToUndefined(z.string().trim().min(1)),
});

const ingredientGroupSchema = z.strictObject({
  group: blankToUndefined(z.string().trim().min(1)),
  items: z.array(ingredientItemSchema).min(1, 'an ingredient group needs at least one item'),
});

const stepSchema = z.strictObject({
  title: blankToUndefined(z.string().trim().min(1)),
  text: z.string().trim().min(1, 'step text is required'),
  minutes: blankToUndefined(z.number().int().positive('minutes must be a positive integer')),
});

export const recipeSchema = z
  .strictObject({
    ...sharedArticleFields,
    title: recipeTitleSchema,
    section: z.literal('recipes').default('recipes'),
    category: z.enum(RECIPE_CATEGORIES),
    cuisine: blankToUndefined(z.string().trim().min(1)),
    difficulty: z.enum(LEVELS).default('beginner'),
    serves: z.string().trim().min(1, 'serves is required'),
    prepMinutes: z.number().int().positive('prepMinutes must be a positive integer'),
    cookMinutes: z.number().int().nonnegative('cookMinutes must be zero or a positive integer'),
    totalMinutes: blankToUndefined(z.number().int().positive('totalMinutes must be a positive integer')),
    equipment: z.array(z.string().trim().min(1)).default([]),
    ingredients: z.array(ingredientGroupSchema).min(1, 'at least one ingredient group is required'),
    steps: z.array(stepSchema).min(1, 'at least one step is required'),
    tips: z.array(z.string().trim().min(1)).default([]),
    techniques: techniqueIdsSchema,
  })
  .superRefine((value, ctx) => {
    if (value.cover && !value.coverAlt) {
      ctx.addIssue({
        code: 'custom',
        path: ['coverAlt'],
        message: 'coverAlt is required when cover is set',
      });
    }
  });

export const glossarySchema = z.strictObject({
  term: z.string().trim().min(2, 'term must be at least 2 characters').max(70),
  slug: slugSchema,
  aliases: z
    .array(z.string().trim().min(1))
    .default([])
    .refine((values) => new Set(values).size === values.length, 'aliases must not contain duplicates'),
  definition: z
    .string()
    .trim()
    .min(80, 'definition must be at least 80 characters')
    .max(220, 'definition must be at most 220 characters'),
  body: blankToUndefined(z.string()),
  seeAlso: contentIdsSchema,
  related: contentIdsSchema,
  letter: blankToUndefined(z.string().trim().min(1).max(4)),
});

export const pageSchema = z.strictObject({
  title: pageTitleSchema,
  slug: slugSchema,
  summary: summarySchema,
  seo: seoSchema.optional(),
  searchable: z.boolean().default(false),
});

export const taxonomySchema = z
  .strictObject({
    tags: z
      .array(
        z.strictObject({
          name: z.string().trim().min(1, 'tag name is required'),
          id: blankToUndefined(z.string().trim().regex(SLUG_PATTERN, 'tag id must be latin kebab-case')),
          synonyms: z.array(z.string().trim().min(1)).default([]),
        }),
      )
      .min(1, 'taxonomy must define at least one tag'),
  })
  .superRefine((value, ctx) => {
    const seen = new Map<string, number>();
    value.tags.forEach((tag, index) => {
      for (const candidate of [tag.name, ...tag.synonyms]) {
        const existing = seen.get(candidate);
        if (existing !== undefined && existing !== index) {
          ctx.addIssue({
            code: 'custom',
            path: ['tags', index],
            message: `"${candidate}" is already defined by another tag`,
          });
        } else {
          seen.set(candidate, index);
        }
      }
    });
  });

export type ArticleFrontmatter = z.infer<typeof articleSchema>;
export type RecipeFrontmatter = z.infer<typeof recipeSchema>;
export type GlossaryFrontmatter = z.infer<typeof glossarySchema>;
export type PageFrontmatter = z.infer<typeof pageSchema>;
export type Taxonomy = z.infer<typeof taxonomySchema>;
export type Reference = z.infer<typeof referenceSchema>;
export type IngredientGroup = z.infer<typeof ingredientGroupSchema>;
export type RecipeStep = z.infer<typeof stepSchema>;