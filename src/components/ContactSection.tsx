import { useState, type FormEvent } from 'react';
import { Mail, ArrowUpRight, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { portfolioConfig } from '../data/portfolioConfig';
import { MagneticButton } from './MagneticButton';
import { WorkspaceSyncPanel } from './WorkspaceSyncPanel';

interface ContactSectionProps {
  reducedMotion: boolean;
  onSoundClick: () => void;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  category: string;
  timeline: string;
  subject: string;
  message: string;
  companyWebsite: string;
}

export function ContactSection({ reducedMotion, onSoundClick }: ContactSectionProps) {
  const { contact } = portfolioConfig;

  const [formStartedAt] = useState<number>(() => Date.now());
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    phone: '',
    category: contact.inquiryCategories[0],
    timeline: contact.inquiryTimelines[0],
    subject: '',
    message: '',
    companyWebsite: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [refreshSyncTrigger, setRefreshSyncTrigger] = useState(0);
  const [latestInquiryId, setLatestInquiryId] = useState<string | null>(null);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    inquiryId?: string;
  } | null>(null);

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 2) {
      errors.subject = 'Please enter a project name or subject.';
    }
    if (form.message.trim().length < 10) {
      errors.message = 'Please provide at least 10 characters about your idea or inquiry.';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    onSoundClick();
    setStatus(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus({
        type: 'error',
        message: 'Please review the highlighted fields before sending.',
      });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          category: form.category,
          timeline: form.timeline,
          subject: form.subject.trim(),
          message: form.message.trim(),
          companyWebsite: form.companyWebsite,
          formStartedAt,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        inquiryId?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setStatus({
          type: 'error',
          message: data.error || 'Unable to submit your message right now. Please try emailing directly.',
        });
        return;
      }

      setStatus({
        type: 'success',
        message: data.message || 'Your message has been received.',
        inquiryId: data.inquiryId,
      });
      setLatestInquiryId(data.inquiryId || null);
      setRefreshSyncTrigger((prev) => prev + 1);
      setForm({
        name: '',
        email: '',
        phone: '',
        category: contact.inquiryCategories[0],
        timeline: contact.inquiryTimelines[0],
        subject: '',
        message: '',
        companyWebsite: '',
      });
    } catch {
      setStatus({
        type: 'error',
        message: 'Network error while reaching the server. Please check your connection or email directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-20 md:py-32 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas-alt)]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
              07 · Contact &amp; Collaboration
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.1] text-[var(--text-primary)] text-balance">
              {contact.headline}
            </h2>
            <p className="mt-5 text-base text-[var(--text-secondary)] leading-relaxed max-w-[46ch]">
              {contact.supportingCopy}
            </p>

            <div className="mt-8 space-y-3.5 pt-8 border-t border-[var(--border-subtle)]">
              <a
                href={`mailto:${contact.email}`}
                onClick={onSoundClick}
                className="flex items-center justify-between p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors group min-h-[60px]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Mail className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-muted)]">Email</p>
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {contact.email}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-[var(--text-dim)] group-hover:text-[var(--accent)] shrink-0"
                  aria-hidden="true"
                />
              </a>

              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onSoundClick}
                className="flex items-center justify-between p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors group min-h-[60px]"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={contact.whatsappIconUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 object-contain shrink-0 select-none"
                  />
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">WhatsApp</p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {contact.whatsappDisplay}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-[var(--text-dim)] group-hover:text-[var(--accent)] shrink-0"
                  aria-hidden="true"
                />
              </a>

              <div className="grid grid-cols-2 gap-3.5 pt-1">
                <a
                  href={contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onSoundClick}
                  className="flex items-center justify-between px-4 py-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-sm font-medium text-[var(--text-primary)] transition-colors min-h-[48px]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                </a>
                <a
                  href={contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onSoundClick}
                  className="flex items-center justify-between px-4 py-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-sm font-medium text-[var(--text-primary)] transition-colors min-h-[48px]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-10 space-y-5"
            >
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="companyWebsite">Leave this field blank</label>
                <input
                  id="companyWebsite"
                  name="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.companyWebsite}
                  onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] focus:border-[var(--accent)] focus:outline-none transition-colors min-h-[48px]"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] focus:border-[var(--accent)] focus:outline-none transition-colors min-h-[48px]"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-category"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Service Category
                  </label>
                  <select
                    id="contact-category"
                    name="category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none transition-colors min-h-[48px]"
                  >
                    {contact.inquiryCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Phone / WhatsApp <span className="font-normal text-[var(--text-dim)]">(Optional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+92 300 0000000"
                    className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] focus:border-[var(--accent)] focus:outline-none transition-colors min-h-[48px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Project / Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Website, AI workflow, SEO growth..."
                    className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] focus:border-[var(--accent)] focus:outline-none transition-colors min-h-[48px]"
                  />
                  {fieldErrors.subject && (
                    <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.subject}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-timeline"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Timeline / Scope
                  </label>
                  <select
                    id="contact-timeline"
                    name="timeline"
                    value={form.timeline}
                    onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none transition-colors min-h-[48px]"
                  >
                    {contact.inquiryTimelines.map((tl) => (
                      <option key={tl} value={tl}>
                        {tl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell me about what you are building, your timeline, and how we might collaborate."
                  className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] focus:border-[var(--accent)] focus:outline-none transition-colors resize-y"
                />
                {fieldErrors.message && (
                  <p className="mt-1.5 text-xs text-rose-500">{fieldErrors.message}</p>
                )}
              </div>

              {status && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-4 rounded-lg border flex items-start gap-3 text-sm ${
                    status.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-600/40 text-emerald-600 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-600/40 text-rose-600 dark:text-rose-300'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div>
                    <p className="font-medium">{status.message}</p>
                    {status.inquiryId && (
                      <p className="mt-1 text-xs font-mono-tabular opacity-80">
                        Reference: {status.inquiryId}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  reducedMotion={reducedMotion}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-md bg-[var(--accent)] text-[var(--accent-fg)] font-semibold text-sm tracking-wide uppercase hover:bg-[var(--accent-hover)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[48px]"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </MagneticButton>

                <p className="text-xs text-[var(--text-dim)]">
                  Validated, categorized &amp; Drive-sync ready.
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* Owner Google Drive & Sheets Lead Sync */}
        <WorkspaceSyncPanel
          onSoundClick={onSoundClick}
          refreshTrigger={refreshSyncTrigger}
          latestInquiryId={latestInquiryId}
        />
      </div>
    </section>
  );
}
