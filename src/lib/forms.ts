import { z } from 'zod';

/* Options shared by the forms (client) and the server actions (validation). */

export const BUDGETS = [
  { value: 'not-sure', label: 'Not sure yet' },
  { value: 'under-2k', label: 'Under $2k' },
  { value: '2k-5k', label: '$2k – $5k' },
  { value: '5k-15k', label: '$5k – $15k' },
  { value: '15k-50k', label: '$15k – $50k' },
  { value: '50k-plus', label: '$50k +' },
] as const;

export const MAX_FILES = 5;
export const MAX_FILE_MB = 10;
export const ACCEPTED_FILES = '.pdf,.png,.jpg,.jpeg,.webp,.dwg,.dxf,.zip,.xlsx,.csv,.txt';

const values = <T extends readonly { value: string }[]>(list: T) =>
  list.map((o) => o.value) as [T[number]['value'], ...T[number]['value'][]];

const contact = {
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.email('Please enter a valid email').max(200),
};

export const estimateSchema = z.object({
  ...contact,
  phone: z.string().trim().max(40).optional().default(''),
  service: z.string().trim().max(80).optional().default('not-sure'),
  budget: z.enum(values(BUDGETS)).default('not-sure'),
  description: z.string().trim().min(20, 'Tell me a little about the project (20+ characters)').max(5000),
});
export type EstimateInput = z.infer<typeof estimateSchema>;

export const ideaSchema = z.object({
  ...contact,
  idea: z.string().trim().min(20, 'Describe your idea in a sentence or two (20+ characters)').max(5000),
});
export type IdeaInput = z.infer<typeof ideaSchema>;

export type FormState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  reference?: string;
  demo?: boolean;
  fieldErrors?: Record<string, string>;
};

export const initialFormState: FormState = { status: 'idle' };
