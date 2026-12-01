import { CheckCircle2, Github, Linkedin, Loader2, Mail, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { submitContactMessage } from '../../services/messagesService';
import type { Profile } from '../../types/portfolio';
import { isValidEmail, VALIDATION_LIMITS } from '../../utils/validation';
import { useToast } from '../common/Toast';

interface ContactSectionProps {
  profile: Profile;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMsg(null);
    setSubmitted(false);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < VALIDATION_LIMITS.MESSAGE.NAME_MIN) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (trimmedSubject.length < VALIDATION_LIMITS.MESSAGE.SUBJECT_MIN) {
      setErrorMsg('Please enter a subject.');
      return;
    }
    if (trimmedMessage.length < VALIDATION_LIMITS.MESSAGE.BODY_MIN) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message: trimmedMessage,
      });

      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setSubmitted(true);
      showToast('Your message has been sent. Thank you for reaching out!', 'success');
    } catch (err) {
      const msg =
        err instanceof Error
          ? 'Could not send your message right now. Please try again shortly.'
          : 'Failed to send message.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="border-t border-slate-800/90 bg-[#070B14] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Info Column */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-blue-400">Get In Touch</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
              Let&apos;s build something together
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Have a web development project, collaboration idea, or question? Send a message using the form or connect directly via email and social links.
            </p>

            <div className="mt-8 space-y-4">
              {profile.contactEmail && (
                <a
                  href={`mailto:${profile.contactEmail}`}
                  className="flex items-center gap-4 rounded-xl border border-slate-800 bg-[#111827] p-4 hover:border-blue-500/50 hover:bg-[#162033] transition-colors"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1120] border border-slate-700 text-blue-400">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">Email</p>
                    <p className="text-sm font-semibold text-white truncate">
                      {profile.contactEmail}
                    </p>
                  </div>
                </a>
              )}

              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-xl border border-slate-800 bg-[#111827] p-4 hover:border-blue-500/50 hover:bg-[#162033] transition-colors"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1120] border border-slate-700 text-slate-200">
                    <Github className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">GitHub</p>
                    <p className="text-sm font-semibold text-white truncate">
                      {profile.githubUrl.replace(/^https?:\/\//, '')}
                    </p>
                  </div>
                </a>
              )}

              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-xl border border-slate-800 bg-[#111827] p-4 hover:border-blue-500/50 hover:bg-[#162033] transition-colors"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1120] border border-slate-700 text-blue-400">
                    <Linkedin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">LinkedIn</p>
                    <p className="text-sm font-semibold text-white truncate">
                      {profile.linkedinUrl.replace(/^https?:\/\//, '')}
                    </p>
                  </div>
                </a>
              )}
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200">
                    Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.MESSAGE.NAME_MAX}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200">
                    Email <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={VALIDATION_LIMITS.MESSAGE.EMAIL_MAX}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-200">
                  Subject <span className="text-red-400">*</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.MESSAGE.SUBJECT_MAX}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project inquiry or question"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                />
              </div>

              <div className="mt-5">
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-200">
                  Message <span className="text-red-400">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={VALIDATION_LIMITS.MESSAGE.BODY_MAX}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project, timeline, or goals..."
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors resize-y"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              {submitted && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Message received! I will get back to you soon.</span>
                </div>
              )}

              <div className="mt-6 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Message
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
