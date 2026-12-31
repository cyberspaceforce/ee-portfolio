'use server';

import { z } from 'zod';
import {
  ACCEPTED_FILES,
  estimateSchema,
  ideaSchema,
  MAX_FILE_MB,
  MAX_FILES,
  type FormState,
} from '@/lib/forms';
import { adminClient, ATTACHMENTS_BUCKET, canWriteToSupabase } from '@/lib/supabase';

type Kind = 'estimates' | 'ideas';
const PREFIX: Record<Kind, string> = { estimates: 'EST', ideas: 'IDEA' };
const ALLOWED_EXT = new Set(ACCEPTED_FILES.split(',').map((e) => e.slice(1)));
const REFERENCE_RE = /^(EST|IDEA)-[A-Z0-9]{6,12}$/;

function makeReference(kind: Kind) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5).padEnd(3, '0');
  return `${PREFIX[kind]}-${stamp}${rand}`;
}

function text(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === 'string' ? v : undefined;
}

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export type UploadPlan =
  | { ok: true; reference: string; uploads: { name: string; path: string; token: string }[]; demo: boolean }
  | { ok: false; error: string };

/**
 * Step 1 of a submission with files: validate the file list and hand back signed upload
 * URLs, so the browser uploads straight to Supabase Storage (no request-size limit here).
 */
export async function prepareUploads(kind: Kind, files: { name: string; size: number }[]): Promise<UploadPlan> {
  if (kind !== 'estimates' && kind !== 'ideas') return { ok: false, error: 'Unknown form.' };
  if (files.length > MAX_FILES) return { ok: false, error: `Attach up to ${MAX_FILES} files.` };
  for (const f of files) {
    const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXT.has(ext)) return { ok: false, error: `“${f.name}” is not an accepted file type.` };
    if (f.size > MAX_FILE_MB * 1024 * 1024) return { ok: false, error: `“${f.name}” is larger than ${MAX_FILE_MB} MB.` };
  }
  const reference = makeReference(kind);
  const db = adminClient();
  if (!db || !files.length) return { ok: true, reference, uploads: [], demo: !db };

  const uploads = [];
  for (const [i, f] of files.entries()) {
    const safe = f.name.replace(/[^\w.\-]+/g, '_').slice(-100);
    const path = `${kind}/${reference}/${i + 1}-${safe}`;
    const { data, error } = await db.storage.from(ATTACHMENTS_BUCKET).createSignedUploadUrl(path);
    if (error || !data) {
      console.error('[uploads]', error?.message);
      return { ok: false, error: 'Could not prepare the file upload. Please try again.' };
    }
    uploads.push({ name: f.name, path: data.path, token: data.token });
  }
  return { ok: true, reference, uploads, demo: false };
}

/** Attachment paths sent back by the browser must belong to this submission. */
function attachmentPaths(fd: FormData, kind: Kind, reference: string) {
  const prefix = `${kind}/${reference}/`;
  return fd
    .getAll('attachmentPaths')
    .map(String)
    .filter((p) => p.startsWith(prefix) && !p.includes('..'))
    .slice(0, MAX_FILES);
}

function referenceFrom(fd: FormData, kind: Kind) {
  const ref = text(fd, 'reference') ?? '';
  return REFERENCE_RE.test(ref) && ref.startsWith(PREFIX[kind]) ? ref : makeReference(kind);
}

const GENERIC_ERROR = 'Something went wrong while sending. Please try again, or email me directly.';

export async function submitEstimate(_prev: FormState, fd: FormData): Promise<FormState> {
  const reference = referenceFrom(fd, 'estimates');
  if (text(fd, 'website')) return { status: 'success', reference }; // spam trap: bots fill hidden fields

  const parsed = estimateSchema.safeParse({
    name: text(fd, 'name'),
    email: text(fd, 'email'),
    phone: text(fd, 'phone'),
    service: text(fd, 'service') || undefined,
    budget: text(fd, 'budget') || undefined,
    description: text(fd, 'description'),
  });
  if (!parsed.success) {
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors: fieldErrors(parsed.error) };
  }
  const d = parsed.data;

  if (!canWriteToSupabase) {
    console.info('[estimate] Supabase not configured; submission not stored:', reference, d.email);
    return { status: 'success', reference, demo: true };
  }

  const { error } = await adminClient()!.from('estimate_requests').insert({
    reference,
    name: d.name,
    email: d.email,
    phone: d.phone,
    service: d.service,
    budget: d.budget,
    description: d.description,
    attachments: attachmentPaths(fd, 'estimates', reference),
  });

  if (error) {
    console.error('[estimate]', error.message);
    return { status: 'error', message: GENERIC_ERROR };
  }
  return { status: 'success', reference };
}

export async function submitIdea(_prev: FormState, fd: FormData): Promise<FormState> {
  const reference = referenceFrom(fd, 'ideas');
  if (text(fd, 'website')) return { status: 'success', reference };

  const parsed = ideaSchema.safeParse({
    name: text(fd, 'name'),
    email: text(fd, 'email'),
    idea: text(fd, 'idea'),
  });
  if (!parsed.success) {
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors: fieldErrors(parsed.error) };
  }
  const d = parsed.data;

  if (!canWriteToSupabase) {
    console.info('[idea] Supabase not configured; submission not stored:', reference, d.email);
    return { status: 'success', reference, demo: true };
  }

  const { error } = await adminClient()!.from('idea_submissions').insert({
    reference,
    name: d.name,
    email: d.email,
    idea: d.idea,
    attachments: attachmentPaths(fd, 'ideas', reference),
  });

  if (error) {
    console.error('[idea]', error.message);
    return { status: 'error', message: GENERIC_ERROR };
  }
  return { status: 'success', reference };
}
