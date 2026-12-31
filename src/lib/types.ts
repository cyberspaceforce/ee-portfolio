export type DiagramNode = {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent?: boolean;
  /** Short explanation shown when a visitor points at the block. */
  note?: string;
};

export type DiagramEdge = {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
};

/** A block diagram drawn on a 600 x 300 canvas. */
export type Diagram = {
  title: string;
  caption: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
};

export type Service = {
  slug: string;
  code: string;
  title: string;
  icon: IconName;
  summary: string;
  description: string;
  deliverables: string[];
  idealFor: string[];
  tools: string[];
  startingPrice: number | null;
  priceNote: string;
  turnaround: string;
  sortOrder: number;
};

export type CaseStep = { title: string; body: string };
export type Metric = { value: string; label: string };
export type Spec = { label: string; value: string };
export type GalleryItem = { src: string | null; caption: string };
export type Testimonial = { quote: string; name: string; role: string; company: string };

export type Project = {
  slug: string;
  code: string;
  title: string;
  client: string;
  industry: string;
  category: ProjectCategory;
  serviceSlugs: string[];
  year: string;
  duration: string;
  role: string;
  location: string;
  summary: string;
  challenge: string;
  constraints: string[];
  approach: CaseStep[];
  results: Metric[];
  outcome: string;
  specs: Spec[];
  tools: string[];
  diagram: Diagram;
  gallery: GalleryItem[];
  testimonial: Testimonial | null;
  featured: boolean;
  sortOrder: number;
};

export const PROJECT_CATEGORIES = [
  'Power systems',
  'Electronics',
  'Renewables',
  'Controls & automation',
] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type IconName =
  | 'bolt'
  | 'chip'
  | 'code'
  | 'sun'
  | 'gear'
  | 'scope'
  | 'shield'
  | 'award'
  | 'upload'
  | 'image'
  | 'quote'
  | 'workflow'
  | 'help'
  | 'clipboard'
  | 'pin'
  | 'mail'
  | 'phone'
  | 'calendar'
  | 'idea'
  | 'file'
  | 'check'
  | 'arrow'
  | 'arrow-left'
  | 'plus';
