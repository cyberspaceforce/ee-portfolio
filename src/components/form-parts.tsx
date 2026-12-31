'use client';

import { createClient } from '@supabase/supabase-js';
import { startTransition, useRef, useState } from 'react';
import { prepareUploads } from '@/app/actions';
import { ACCEPTED_FILES, MAX_FILE_MB, MAX_FILES } from '@/lib/forms';
import { Icon } from './Icon';

/* ------------------------------------------------------------ field wrapper */
export function Field({
  label,
  name,
  optional,
  error,
  hint,
  full,
  children,
}: {
  label: string;
  name: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`field${full ? ' field--full' : ''}`} data-invalid={error ? 'true' : undefined}>
      <label htmlFor={name}>
        {label} {optional ? <span className="opt">(optional)</span> : null}
      </label>
      {children}
      {hint && !error ? <span className="hint">{hint}</span> : null}
      {error ? (
        <span className="field-error" id={`${name}-error`}>
          {error}
        </span>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------ file drop */
export function FileDrop({ files, setFiles, error }: { files: File[]; setFiles: (f: File[]) => void; error?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const add = (list: FileList | null) => {
    if (!list) return;
    const merged = [...files];
    for (const f of Array.from(list)) {
      if (!merged.some((m) => m.name === f.name && m.size === f.size)) merged.push(f);
    }
    setFiles(merged.slice(0, MAX_FILES));
  };
  return (
    <div className="field field--full" data-invalid={error ? 'true' : undefined}>
      <label htmlFor="attachments">
        Drawings, photos or specs <span className="opt">(optional)</span>
      </label>
      <div
        className="drop"
        data-drag={drag}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
      >
        <Icon name="upload" />
        <b>Drop files here or click to browse</b>
        <span className="hint">
          Up to {MAX_FILES} files, {MAX_FILE_MB} MB each · PDF, images, DWG/DXF, ZIP, spreadsheets
        </span>
        <input
          ref={input}
          id="attachments"
          type="file"
          multiple
          accept={ACCEPTED_FILES}
          className="sr-only"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = '';
          }}
        />
      </div>
      {files.length ? (
        <ul className="file-list">
          {files.map((f) => (
            <li key={f.name + f.size}>
              <span>
                {f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB
              </span>
              <button type="button" onClick={() => setFiles(files.filter((x) => x !== f))} aria-label={`Remove ${f.name}`}>
                remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? <span className="field-error">{error}</span> : null}
    </div>
  );
}

/* ------------------------------------------------------------ upload, then submit */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Uploads attachments straight to Supabase Storage through signed URLs,
 * then sends the rest of the form (without the files) to the server action.
 */
export function useUploadSubmit(kind: 'estimates' | 'ideas', formAction: (fd: FormData) => void) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>();

  async function submit(form: HTMLFormElement) {
    setUploadError(undefined);
    const fd = new FormData(form);
    fd.delete('attachments');
    if (!files.length) {
      startTransition(() => formAction(fd));
      return;
    }
    setUploading(true);
    try {
      const plan = await prepareUploads(
        kind,
        files.map((f) => ({ name: f.name, size: f.size })),
      );
      if (!plan.ok) {
        setUploadError(plan.error);
        return;
      }
      fd.set('reference', plan.reference);
      if (plan.uploads.length) {
        if (!supabaseUrl || !supabaseAnon) throw new Error('Supabase is not configured in the browser.');
        const storage = createClient(supabaseUrl, supabaseAnon, { auth: { persistSession: false } }).storage.from('submissions');
        for (const [i, u] of plan.uploads.entries()) {
          const { error } = await storage.uploadToSignedUrl(u.path, u.token, files[i]);
          if (error) throw new Error(error.message);
          fd.append('attachmentPaths', u.path);
        }
      }
      startTransition(() => formAction(fd));
    } catch (e) {
      console.error(e);
      setUploadError('A file could not be uploaded. Please try again, or send it by email after submitting.');
    } finally {
      setUploading(false);
    }
  }

  return { files, setFiles, uploading, uploadError, submit };
}

export function Honeypot() {
  return (
    <div className="hp" aria-hidden="true">
      <label htmlFor="website">Website</label>
      <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

export function SuccessPanel({
  title,
  body,
  reference,
  demo,
}: {
  title: string;
  body: string;
  reference?: string;
  demo?: boolean;
}) {
  return (
    <div className="success" role="status">
      <span className="ok">
        <Icon name="check" />
      </span>
      <h2>{title}</h2>
      <p>{body}</p>
      {reference ? (
        <p className="ref">
          <span>Reference</span> {reference}
        </p>
      ) : null}
      {demo ? (
        <p className="demo-note">
          Preview mode: Supabase is not connected yet, so this submission was validated but not stored. Add the keys in
          .env.local to save submissions.
        </p>
      ) : null}
    </div>
  );
}
