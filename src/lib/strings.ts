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
} as const;

export type Strings = typeof strings;
