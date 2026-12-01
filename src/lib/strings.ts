/**
 * Every Persian UI string in one typed place.
 *
 * Components must never contain a Persian literal. Content (`content/**`) is
 * separate: this file is interface copy only.
 */
export const strings = {
  site: {
    name: 'کولینوت',
    tagline: 'مبانی آشپزی، از پایه',
    description:
      'مرجع فارسی مبانی آشپزی: تکنیک‌ها، مواد اولیه، روش‌های پخت و علم آشپزی، همراه با دستورها و واژه‌نامه.',
  },
  nav: {
    home: 'خانه',
    sections: 'بخش‌ها',
    recipes: 'دستورها',
    glossary: 'واژه‌نامه',
    about: 'درباره',
    search: 'جست‌وجو',
  },
  pillars: {
    fundamentals: 'مبانی آشپزی',
    techniques: 'تکنیک‌ها',
    methods: 'روش‌های پخت',
    ingredients: 'مواد اولیه',
    science: 'علم آشپزی',
    tips: 'نکته‌ها',
  },
  sectionDescriptions: {
    fundamentals: 'اصول پایه‌ای کار در آشپزخانه؛ از آماده‌سازی و چیدمان تا تعادل طعم.',
    techniques: 'مهارت‌ها و حرکت‌هایی که کیفیت نتیجه را تعیین می‌کنند؛ برش، تفت دادن و سرخ کردن.',
    methods: 'روش‌های پخت و چگونگی رسیدن گرما به غذا؛ پخت مرطوب، خشک و ترکیبی.',
    ingredients: 'شناخت مواد اولیه و رفتار آن‌ها؛ نمک، چربی‌ها، نشاسته و پروتئین.',
    science: 'چرا و چگونه؛ واکنش‌ها و تغییرهای فیزیکی و شیمیایی پشت هر مرحله از پخت.',
    tips: 'نکته‌های کوتاه و کاربردی؛ ایمنی، نگهداری و کارآمدتر کردن آشپزخانه.',
  },
  level: {
    beginner: 'مقدماتی',
    intermediate: 'متوسط',
    advanced: 'پیشرفته',
  },
  category: {
    sauce: 'سس',
    rice: 'برنج',
    protein: 'پروتئین',
    baking: 'پخت و شیرینی',
    salad: 'سالاد',
    dessert: 'دسر',
  },
  theme: {
    toggle: 'تغییر پوسته',
    light: 'روشن',
    dark: 'تاریک',
    system: 'هماهنگ با سیستم',
  },
  a11y: {
    skipToContent: 'رفتن به محتوای اصلی',
    mainNavigation: 'ناوبری اصلی',
    openMenu: 'باز کردن فهرست',
    closeMenu: 'بستن فهرست',
    breadcrumbs: 'مسیر صفحه',
    logoHome: 'کولینوت، صفحهٔ اصلی',
    tableOfContents: 'فهرست مطالب',
    articleMeta: 'اطلاعات مقاله',
    pagination: 'صفحه‌بندی مطالب',
    glossaryIndex: 'نمایهٔ واژه‌ها',
  },
  footer: {
    explore: 'کاوش',
    library: 'کتابخانه',
    info: 'اطلاعات',
    contact: 'تماس با ما',
    privacy: 'حریم خصوصی',
    rights: 'کولینوت؛ همهٔ حقوق محفوظ است.',
  },
  home: {
    searchCta: 'جست‌وجو در کولینوت',
    sectionsHeading: 'بخش‌های کولینوت',
  },
  article: {
    readingTimeSuffix: 'دقیقه مطالعه',
    tableOfContents: 'فهرست مطالب',
    references: 'منابع',
    related: 'مطالب مرتبط',
    published: 'انتشار',
    updated: 'آخرین بازبینی',
    tags: 'برچسب‌ها',
    techniques: 'تکنیک‌های مرتبط',
    referenceAuthorPrefix: '، ',
  },
  listing: {
    articlesHeading: 'مقاله‌های این بخش',
    recipesHeading: 'همهٔ دستورها',
    glossaryHeading: 'همهٔ واژه‌ها',
    articleUnit: 'مقاله',
    recipeUnit: 'دستور',
    termUnit: 'واژه',
    emptySection: 'هنوز مقاله‌ای در این بخش منتشر نشده است. از بخش‌های دیگر یا واژه‌نامه ادامه دهید.',
    emptyRecipes: 'هنوز دستوری منتشر نشده است. فعلاً می‌توانید مقاله‌ها را بخوانید.',
    emptyGlossary: 'هنوز واژه‌ای ثبت نشده است.',
    emptyRelated: 'مطلب مرتبطی ثبت نشده است.',
  },
  recipe: {
    ingredients: 'مواد لازم',
    steps: 'روش تهیه',
    tips: 'نکته‌ها',
    equipment: 'ابزار لازم',
    serves: 'برای',
    prepTime: 'آماده‌سازی',
    cookTime: 'پخت',
    totalTime: 'مجموع',
    minutesSuffix: 'دقیقه',
    noQuantity: 'به مقدار لازم',
    techniques: 'تکنیک‌های مرتبط',
    cuisine: 'آشپزخانه',
  },
  pagination: {
    previous: 'پیشین',
    next: 'بعدی',
  },
  glossary: {
    definition: 'تعریف',
    seeAlso: 'واژه‌های مرتبط',
    related: 'مطالب مرتبط',
    indexTitle: 'واژه‌نامه آشپزی',
    indexIntro: 'واژه‌های فنی آشپزی با تعریف کوتاه و پیوند به مطالب مرتبط.',
    termTitleSuffix: 'چیست؟',
    aliasSeparator: '، ',
  },
  notFound: {
    title: 'این صفحه پیدا نشد',
    description: 'نشانی مورد نظر وجود ندارد یا جابه‌جا شده است. می‌توانید از پیوندهای زیر ادامه دهید.',
    home: 'بازگشت به خانه',
    search: 'جست‌وجو در کولینوت',
  },
  status: {
    draft: 'پیش‌نویس',
  },
  callout: {
    tip: 'نکته',
    note: 'یادداشت',
    warning: 'هشدار',
    science: 'علمی',
  },
  mdx: {
    summary: 'جمع‌بندی',
    do: 'درست',
    dont: 'نادرست',
  },
} as const;

export type Strings = typeof strings;
