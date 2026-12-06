import { useState } from 'react';
import { submitContactMessage } from '../lib/supabase';
import { LinkedInIcon, MailIcon } from './Icons';

export default function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setFeedback('');

    try {
      await submitContactMessage({
        id: crypto.randomUUID ? crypto.randomUUID() : `message-${Date.now()}`,
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setForm({ name: '', email: '', subject: '', message: '' });
      setFeedback('Thanks — your message has been sent to the EDC team.');
    } catch (error) {
      setFeedback(
        error.message || 'Message could not be sent. Please email edc.bbit.official@gmail.com.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <div className="contact-card-box">
          <div className="contact-info-col">
            <span className="section-tag">Get in Touch</span>
            <h3>
              Connect with <span className="text-gradient">EDC BBIT</span>
            </h3>
            <p>
              Have questions about joining, organizing partnerships, or startup incubation? Reach
              out to our student coordinators or connect with our official social channels.
            </p>

            <ul className="contact-details-list">
              <li className="contact-detail-item">
                <div className="contact-icon-bubble">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div className="contact-detail-text">
                  <h6>College Address</h6>
                  <span>
                    Budge Budge Institute of Technology (BBIT), Nischintapur, Budge Budge, Kolkata,
                    West Bengal 700137
                  </span>
                </div>
              </li>

              <li className="contact-detail-item">
                <div className="contact-icon-bubble">
                  <LinkedInIcon size={20} />
                </div>
                <div className="contact-detail-text">
                  <h6>Official LinkedIn</h6>
                  <a
                    href="https://www.linkedin.com/company/ed-cell-bbit/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    linkedin.com/company/ed-cell-bbit/
                  </a>
                </div>
              </li>

              <li className="contact-detail-item">
                <div className="contact-icon-bubble">
                  <MailIcon size={20} />
                </div>
                <div className="contact-detail-text">
                  <h6>Email Inquiry</h6>
                  <a href="mailto:edc.bbit.official@gmail.com">edc.bbit.official@gmail.com</a>
                </div>
              </li>
            </ul>
          </div>

          <div className="contact-action-box">
            <h4>Send a Message</h4>
            <p>
              Send an inquiry directly to our admin inbox, or follow our LinkedIn for announcements.
            </p>

            <form id="contact-form" className="contact-form" onSubmit={handleSubmit}>
              <label>
                Your Name
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label>
                Subject
                <input
                  type="text"
                  name="subject"
                  placeholder="Partnership, event, or inquiry"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </label>
              <label>
                Message
                <textarea
                  name="message"
                  rows={3}
                  required
                  placeholder="How can EDC BBIT help?"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </label>
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'Sending…' : 'Send Message'}
              </button>
              <p id="contact-form-message" role="status" aria-live="polite">
                {feedback}
              </p>
            </form>

            <a
              href="https://www.linkedin.com/company/ed-cell-bbit/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              style={{ width: '100%', marginBottom: '0.8rem' }}
            >
              <LinkedInIcon size={18} />
              <span>Visit Official LinkedIn Page</span>
            </a>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
              Over 350+ student and alumni connections
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
