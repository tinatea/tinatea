export type Locale = 'zh-Hant' | 'ja';

export interface PlanCopy {
  name: string;
  price: string;
  detail: string;
}

export interface ProjectOfferCopy {
  name: string;
  price: string;
  duration: string;
  detail: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface TeamMember {
  role: string;
  name: string;
  bio: string;
}

export interface InquiryOption {
  value: string;
  label: string;
}

export interface SiteCopy {
  locale: Locale;
  htmlLang: 'zh-Hant' | 'ja';
  ogLocale: string;
  path: string;
  altPath: string;
  title: string;
  description: string;
  ogImage: string;
  ogImageAlt: string;
  skip: string;
  wordmark: string;
  nav: {
    services: string;
    process: string;
    about: string;
    contact: string;
    langZh: string;
    langJa: string;
    langSep: string;
  };
  verticalTagline: string;
  hero: {
    status: string;
    h1: string;
    h1Lead: string;
    h1Rest: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  differences: {
    index: string;
    title: string;
    body: string;
  }[];
  services: {
    index: string;
    track1Title: string;
    plans: PlanCopy[];
    terms: string;
    track2Title: string;
    offers: ProjectOfferCopy[];
  };
  process: {
    index: string;
    title: string;
    steps: { index: string; title: string; body: string }[];
  };
  faq: {
    index: string;
    title: string;
    items: FaqItem[];
  };
  team: {
    index: string;
    title: string;
    members: TeamMember[];
  };
  work: {
    title: string;
    year: string;
    role: string;
    tags: string;
    visit: string;
  };
  contact: {
    title: string;
    intro: string;
    nameLabel: string;
    furiganaLabel: string;
    furiganaHint: string;
    companyLabel: string;
    emailLabel: string;
    inquiryLabel: string;
    inquiryOptions: InquiryOption[];
    messageLabel: string;
    required: string;
    optional: string;
    submit: string;
    sending: string;
    errors: {
      name: string;
      furigana: string;
      furiganaKatakana: string;
      email: string;
      emailInvalid: string;
      inquiry: string;
      message: string;
    };
    previewTitle: string;
    previewBody: string;
    successTitle: string;
    successBody: string;
    autoReplyHeading: string;
    autoReplySubject: string;
    sendError: string;
  };
  footer: {
    copyright: string;
    eggLabel: string;
    eggMessage: string;
  };
}
