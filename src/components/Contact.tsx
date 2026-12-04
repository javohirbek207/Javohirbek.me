import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { contactInfo } from '../data/portfolioData';
import {
  Send,
  Github,
  Mail,
  Copy,
  Check,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';

const MIN_MESSAGE_LEN = 10;
const MAX_MESSAGE_LEN = 1000;

export const Contact: React.FC = () => {
  const { t, language } = useLanguage();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    website: '', // Honeypot anti-spam trap (must remain empty for humans)
  });
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const mapServerError = (code?: string): string => {
    const errs = t.contact.form.errors;
    switch (code) {
      case 'REQUIRED_FIELDS':
        return errs.required;
      case 'INVALID_NAME_LENGTH':
        return errs.nameLength;
      case 'INVALID_EMAIL':
        return errs.invalidEmail;
      case 'MESSAGE_TOO_SHORT':
        return errs.messageMin;
      case 'MESSAGE_TOO_LONG':
        return errs.messageMax;
      case 'RATE_LIMITED':
        return errs.rateLimited;
      case 'SERVER_NOT_CONFIGURED':
        return errs.notConfigured;
      case 'EMAIL_ACTIVATION_NEEDED':
        return errs.activationNeeded;
      default:
        return errs.generic;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = t.contact.form.errors;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorMessage(errs.required);
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setErrorMessage(errs.nameLength);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(trimmedEmail) || trimmedEmail.length > 120) {
      setErrorMessage(errs.invalidEmail);
      return;
    }

    if (trimmedMessage.length < MIN_MESSAGE_LEN) {
      setErrorMessage(errs.messageMin);
      return;
    }

    if (trimmedMessage.length > MAX_MESSAGE_LEN) {
      setErrorMessage(errs.messageMax);
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          website: formData.website,
        }),
      });

      // If static hosting has no serverless /api/contact (404/405), fall back to FormSubmit -> Gmail
      if (response.status === 404 || response.status === 405) {
        if (formData.website.trim().length > 0) {
          setIsSubmitted(true);
          setFormData({ name: '', email: '', message: '', website: '' });
          return;
        }

        const fsRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(contactInfo.email)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMessage,
            _subject: `Portfolio message from ${trimmedName}`,
            _replyto: trimmedEmail,
            _template: 'table',
          }),
        });
        const fsPayload = await fsRes.json().catch(() => ({}));
        const fsSuccess = fsRes.ok && (fsPayload?.success === true || fsPayload?.success === 'true');
        if (fsSuccess) {
          setIsSubmitted(true);
          setFormData({ name: '', email: '', message: '', website: '' });
        } else {
          const needsActivation =
            typeof fsPayload?.message === 'string' && /activat/i.test(fsPayload.message);
          setErrorMessage(needsActivation ? errs.activationNeeded : errs.generic);
        }
        return;
      }

      const payload = await response.json().catch(() => ({}));

      if (response.ok && payload?.ok) {
        setIsSubmitted(true);
        setFormData({ name: '', email: '', message: '', website: '' });
      } else {
        setErrorMessage(mapServerError(payload?.code));
      }
    } catch {
      setErrorMessage(errs.generic);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 sm:py-28 bg-zinc-50/70 border-t border-zinc-200/80">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <div className="mb-12 sm:mb-14">
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-600 block mb-2">
            {t.contact.tag}
          </span>
          <h2 className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl text-zinc-950 tracking-tight mb-2">
            {t.contact.title}
          </h2>
          <p className="text-zinc-600 text-sm">{t.contact.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          {/* Left Column: Direct Links */}
          <div className="md:col-span-5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-600 block mb-1">
              {t.contact.directLabel}
            </h3>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-white border border-zinc-200/80 hover:border-zinc-400 transition-colors flex items-center justify-between">
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="flex items-center gap-3 min-w-0 flex-1 mr-2 group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
                >
                  <Mail className="w-4 h-4 text-zinc-600 group-hover:text-zinc-950 shrink-0 transition-colors" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase text-zinc-600 block">
                      Email
                    </span>
                    <span className="text-sm font-medium text-zinc-950 truncate block group-hover:underline">
                      {contactInfo.email}
                    </span>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(contactInfo.email, 'email')}
                  aria-label={t.contact.copyEmailAria}
                  className="w-8 h-8 rounded-full border border-zinc-300 hover:border-zinc-950 flex items-center justify-center text-zinc-700 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 transition-colors shrink-0"
                  title={t.contact.copySuccess}
                >
                  {copiedField === 'email' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <a
                href={contactInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-white border border-zinc-200/80 hover:border-zinc-400 transition-colors flex items-center justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Github className="w-4 h-4 text-zinc-600 group-hover:text-zinc-950 shrink-0 transition-colors" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase text-zinc-600 block">
                      GitHub
                    </span>
                    <span className="text-sm font-medium text-zinc-950 truncate block group-hover:underline">
                      {contactInfo.githubUsername}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-950 shrink-0 transition-colors" />
              </a>

              <a
                href={contactInfo.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-white border border-zinc-200/80 hover:border-zinc-400 transition-colors flex items-center justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Send className="w-4 h-4 text-zinc-600 group-hover:text-zinc-950 shrink-0 transition-colors" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase text-zinc-600 block">
                      Telegram
                    </span>
                    <span className="text-sm font-medium text-zinc-950 truncate block group-hover:underline">
                      {contactInfo.telegramUsername}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-950 shrink-0 transition-colors" />
              </a>
            </div>

            <div className="pt-4 border-t border-zinc-200 flex items-center justify-between text-xs font-mono text-zinc-600">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-zinc-600" />
                <span>{language === 'uz' ? contactInfo.locationUz : contactInfo.locationEn}</span>
              </span>
              <a
                href={contactInfo.domain}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 rounded"
              >
                javohirbek.me
              </a>
            </div>
          </div>

          {/* Right Column: Secure Message Form */}
          <div className="md:col-span-7">
            <div className="rounded-2xl border border-zinc-200/90 p-5 sm:p-7 bg-white shadow-2xs">
              <h3 className="font-sans font-bold text-lg sm:text-xl text-zinc-950 mb-6">
                {t.contact.form.title}
              </h3>

              {isSubmitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3 animate-fade-in"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span className="text-sm font-medium">{t.contact.form.successMsg}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSubmitted(false)}
                    className="text-xs font-mono underline text-emerald-900 hover:text-emerald-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 rounded"
                  >
                    {t.contact.form.sendAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {errorMessage && (
                    <div
                      role="alert"
                      aria-live="polite"
                      className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Honeypot field: hidden from real users, catches automated bots */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden"
                  >
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="name"
                      className="block text-xs font-mono uppercase text-zinc-600 mb-1.5"
                    >
                      {t.contact.form.nameLabel} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      maxLength={80}
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={t.contact.form.namePlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-zinc-50/70 border border-zinc-300 text-zinc-950 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-950 focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-mono uppercase text-zinc-600 mb-1.5"
                    >
                      {t.contact.form.emailLabel} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      maxLength={120}
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder={t.contact.form.emailPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-zinc-50/70 border border-zinc-300 text-zinc-950 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-950 focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="message"
                        className="block text-xs font-mono uppercase text-zinc-600"
                      >
                        {t.contact.form.messageLabel} <span className="text-red-600">*</span>
                      </label>
                      <span className="text-[11px] font-mono text-zinc-600">
                        {formData.message.trim().length} / {MAX_MESSAGE_LEN} {t.contact.form.charCountSuffix}
                      </span>
                    </div>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      required
                      maxLength={MAX_MESSAGE_LEN}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={t.contact.form.messagePlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-zinc-50/70 border border-zinc-300 text-zinc-950 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-950 focus:bg-white transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-dark w-full py-3.5 text-sm font-medium tracking-tight flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 active:scale-[0.98]"
                  >
                    <span>
                      {isSubmitting ? t.contact.form.sending : t.contact.form.sendBtn}
                    </span>
                    <ArrowUpRight className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
