'use client';

import { useSearchParams } from 'next/navigation';
import { useActionState, useState } from 'react';
import { submitEstimate } from '@/app/actions';
import { BUDGETS, initialFormState } from '@/lib/forms';
import { Field, FileDrop, Honeypot, SuccessPanel, useUploadSubmit } from './form-parts';
import { Icon } from './Icon';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(fd: FormData) {
  const e: Record<string, string> = {};
  const v = (k: string) => String(fd.get(k) ?? '').trim();
  if (v('name').length < 2) e.name = 'Please enter your name';
  if (!EMAIL_RE.test(v('email'))) e.email = 'Please enter a valid email';
  if (v('description').length < 20) e.description = 'Tell me a little about the project (20+ characters)';
  return e;
}

export function EstimateForm({ services }: { services: { slug: string; title: string; code: string }[] }) {
  const params = useSearchParams();
  const preset = params.get('service');
  const defaultService = services.some((s) => s.slug === preset) ? preset! : 'not-sure';
  const [state, formAction, pending] = useActionState(submitEstimate, initialFormState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { files, setFiles, uploading, uploadError, submit } = useUploadSubmit('estimates', formAction);

  // Show server-side field errors when a new result arrives.
  const [seen, setSeen] = useState(state);
  if (seen !== state) {
    setSeen(state);
    if (state.status === 'error' && state.fieldErrors) setErrors(state.fieldErrors);
  }

  if (state.status === 'success') {
    return (
      <SuccessPanel
        title="Request received."
        body="Thank you. I will read it and reply within one business day, usually with a few questions or a time for a short call. A written scope and fixed quote follow within three business days."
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
        <h2>Tell me about your project</h2>
        <p>A few lines is enough. I will ask if I need more.</p>
        <div className="fields">
          <Field label="Your name" name="name" error={errors.name}>
            <input className="input" id="name" name="name" autoComplete="name" maxLength={120} aria-invalid={Boolean(errors.name)} />
          </Field>
          <Field label="Email" name="email" error={errors.email}>
            <input className="input" id="email" name="email" type="email" autoComplete="email" maxLength={200} aria-invalid={Boolean(errors.email)} />
          </Field>
          <Field label="Phone" name="phone" optional>
            <input className="input" id="phone" name="phone" type="tel" autoComplete="tel" maxLength={40} />
          </Field>
          <Field label="Service" name="service" optional>
            <select className="select" id="service" name="service" defaultValue={defaultService}>
              <option value="not-sure">Not sure yet</option>
              {services.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Budget" name="budget" optional full>
            <select className="select" id="budget" name="budget" defaultValue="not-sure">
              {BUDGETS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Project details" name="description" full error={errors.description} hint="What you have today, what you need, and any deadline">
            <textarea
              className="textarea"
              id="description"
              name="description"
              maxLength={5000}
              aria-invalid={Boolean(errors.description)}
              placeholder="e.g. We are adding two cold rooms to a warehouse and need to know if the existing service can carry them."
            />
          </Field>
          <FileDrop files={files} setFiles={setFiles} error={errors.attachments} />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--blue" disabled={busy}>
          {uploading ? 'Uploading files…' : pending ? 'Sending…' : 'Send request'}
          {!busy ? <Icon name="arrow" /> : null}
        </button>
      </div>
    </form>
  );
}
