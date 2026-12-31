'use client';

import { useActionState, useState } from 'react';
import { submitIdea } from '@/app/actions';
import { initialFormState } from '@/lib/forms';
import { Field, FileDrop, Honeypot, SuccessPanel, useUploadSubmit } from './form-parts';
import { Icon } from './Icon';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(fd: FormData) {
  const e: Record<string, string> = {};
  const v = (k: string) => String(fd.get(k) ?? '').trim();
  if (v('name').length < 2) e.name = 'Please enter your name';
  if (!EMAIL_RE.test(v('email'))) e.email = 'Please enter a valid email';
  if (v('idea').length < 20) e.idea = 'Describe your idea in a sentence or two (20+ characters)';
  return e;
}

export function IdeaForm() {
  const [state, formAction, pending] = useActionState(submitIdea, initialFormState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { files, setFiles, uploading, uploadError, submit } = useUploadSubmit('ideas', formAction);

  // Show server-side field errors when a new result arrives.
  const [seen, setSeen] = useState(state);
  if (seen !== state) {
    setSeen(state);
    if (state.status === 'error' && state.fieldErrors) setErrors(state.fieldErrors);
  }

  if (state.status === 'success') {
    return (
      <SuccessPanel
        title="Idea received."
        body="Thank you for trusting me with it. Within two business days you will get an honest feasibility note: whether it can be built, a rough budget range and the first step I would take."
        reference={state.reference}
        demo={state.demo}
      />
    );
  }

  const busy = pending || uploading;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const errs = validate(new FormData(e.currentTarget));
        setErrors(errs);
        if (Object.keys(errs).length) {
          e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
          return;
        }
        submit(e.currentTarget);
      }}
    >
      {state.status === 'error' && state.message ? <p className="form-alert" role="alert">{state.message}</p> : null}
      {uploadError ? <p className="form-alert" role="alert">{uploadError}</p> : null}
      <Honeypot />

      <div className="form-step">
        <h2>Share your idea</h2>
        <p>Plain words are perfect. No drawings or specs needed.</p>
        <div className="fields">
          <Field label="Your name" name="name" error={errors.name}>
            <input className="input" id="name" name="name" autoComplete="name" maxLength={120} aria-invalid={Boolean(errors.name)} />
          </Field>
          <Field label="Email" name="email" error={errors.email}>
            <input className="input" id="email" name="email" type="email" autoComplete="email" maxLength={200} aria-invalid={Boolean(errors.email)} />
          </Field>
          <Field label="Your idea" name="idea" full error={errors.idea} hint="What it should do, and who it is for">
            <textarea
              className="textarea"
              id="idea"
              name="idea"
              maxLength={5000}
              aria-invalid={Boolean(errors.idea)}
              placeholder="e.g. A small box for my breaker panel that texts me when a circuit trips."
            />
          </Field>
          <FileDrop files={files} setFiles={setFiles} error={errors.attachments} />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--blue" disabled={busy}>
          {uploading ? 'Uploading files…' : pending ? 'Sending…' : 'Send my idea'}
          {!busy ? <Icon name="arrow" /> : null}
        </button>
      </div>
    </form>
  );
}
