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

export type RequestType = 'table' | 'voucher' | 'rental' | 'apartment' | 'other';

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
  list(section: Section): Promise<Item[]>;
  get(section: Section, slug: string): Promise<Item | null>;
  /** The id the CMS's request endpoint expects for a venue or item. */
  requestRef(item: Item): string;
  /** Sends a reservation or inquiry to the CMS, which validates it again. */
  submit(input: RequestInput): Promise<SubmitResult>;
}
