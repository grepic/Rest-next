export type FieldType =
  | 'text' | 'textarea' | 'url' | 'email' | 'tel' | 'date' | 'datetime'
  | 'number' | 'select' | 'checkbox' | 'attachment' | 'post';

export interface FieldDef {
  label: string;
  type: FieldType;
  options?: Record<string, string>;
}

/** One kind of content, shared by the rest-wordpress and rest-drupal starters. */
export interface Section {
  path: string;
  type: string;
  label: string;
  singular: string;
  intro: string;
  schema: string;
  fields: Record<string, FieldDef>;
  /** False for content shown only inside other pages (dishes, notices): no list page, no detail page, no sitemap entry. */
  listed?: boolean;
}

export interface Item {
  /** CMS id: WordPress post id or Drupal UUID. Other items point to it in fields.venue. */
  id: string;
  slug: string;
  section: string;
  title: string;
  summary: string;
  bodyHtml: string;
  image?: string;
  published: string;
  fields: Record<string, string>;
}

export type RequestType = 'table' | 'voucher' | 'rental' | 'catering' | 'apartment' | 'other';

export interface RequestInput {
  type: RequestType;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  people: string;
  venue: string;
  item: string;
  message: string;
  consent: string;
  website: string;
  started: string;
}

export interface SubmitResult {
  ok: boolean;
  errors: Record<string, string>;
}

export interface Source {
  name: string;
  /** Items in a language; without one, in the CMS's default language. */
  list(section: Section, lang?: string): Promise<Item[]>;
  get(section: Section, slug: string, lang?: string): Promise<Item | null>;
  /** The id the CMS's request endpoint expects for a venue or item. */
  requestRef(item: Item): string;
  /** Sends a reservation or inquiry to the CMS, which validates it again. */
  submit(input: RequestInput): Promise<SubmitResult>;
  /** Starts a newsletter sign-up the visitor agreed to; the CMS sends the confirmation email. */
  subscribe(email: string, lists: string[]): Promise<SubmitResult>;
}
