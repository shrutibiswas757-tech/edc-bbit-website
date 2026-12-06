import { useRef, useState } from 'react';
import { OFFICIAL_EMAIL, sendPassEmail } from '../lib/email';
import { submitJoinRequest } from '../lib/supabase';

const INTEREST_OPTIONS = [
  'Become an entrepreneur',
  'Startup ideation & pitching',
  'Volunteer & event management',
  'PR, sponsorship & Outreach',
];

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  roll: '',
  dept: '',
  year: '',
  interests: ['Startup ideation & pitching'],
  reason: '',
  idea: '',
};

export default function JoinSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ text: '', isError: false, isPending: false });
  const [submitted, setSubmitted] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ text: '', isError: false });
  const resultRef = useRef(null);

  const toggleInterest = (value) => {
    setForm((prev) => {
      const exists = prev.interests.includes(value);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((item) => item !== value)
          : [...prev.interests, value],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.replace(/\D/g, '');
    const roll = form.roll.trim();

    if (!name || !roll) {
      setStatus({
        text: 'Please enter your name and college roll number.',
        isError: true,
        isPending: false,
      });
      return;
    }

    setSubmitting(true);
    setStatus({ text: 'Submitting your application…', isError: false, isPending: true });

    const passId = 'EDC-PASS-' + Math.floor(100000 + Math.random() * 900000);
    const id = crypto.randomUUID ? crypto.randomUUID() : `application-${Date.now()}`;
    const formattedDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const requestRecord = {
      id,
      pass_id: passId,
      name,
      email,
      phone,
      roll,
      dept: form.dept,
      year: form.year,
      interests: form.interests,
      reason: form.reason.trim(),
      idea: form.idea.trim(),
      status: 'Pending',
    };

    try {
      await submitJoinRequest(requestRecord);
    } catch (error) {
      console.error('Could not submit the student application:', error);
      setStatus({
        text: error.message || 'Could not submit your application. Please try again.',
        isError: true,
        isPending: false,
      });
      setSubmitting(false);
      return;
    }

    setSubmitted(true);
    setEmailStatus({ text: 'Sending your ID pass to your email...', isError: false });
    setForm(INITIAL_FORM);
    setSubmitting(false);

    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);

    try {
      await sendPassEmail({ ...requestRecord, date: formattedDate });
      setEmailStatus({ text: 'Check your email for your ID pass.', isError: false });
    } catch (error) {
      console.error('Failed to send pass ID email:', error);
      setEmailStatus({
        text: `We could not send your ID pass email. Please contact EDC BBIT at ${OFFICIAL_EMAIL}.`,
        isError: true,
      });
    }
  };

  return (
    <section id="join" className="join-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Student Enrollment</span>
          <h2 className="section-title">
            Become a Member of <span className="text-gradient">EDC BBIT</span>
          </h2>
          <p className="section-desc">
            Unlock mentorship, hackathon passes, startup resources, and build lifelong friendships
            with driven builders.
          </p>
        </div>

        <div className="join-grid">
          <div className="join-benefits-card">
            <h3>Why Join EDC BBIT?</h3>
            <p>
              Whether you have a breakthrough startup idea or just want to explore technology and
              management, EDC provides the ideal launchpad.
            </p>

            <ul className="benefits-checklist">
              <li className="benefit-item">
                <div className="check-circle">✓</div>
                <div>
                  <h5>Priority Access to Hackathons</h5>
                  <span>
                    Direct team registration slots for INNOV8, ideathons, and regional tech sprints.
                  </span>
                </div>
              </li>
              <li className="benefit-item">
                <div className="check-circle">✓</div>
                <div>
                  <h5>Founder &amp; Faculty Mentorship</h5>
                  <span>
                    Personalized guidance under President Ashok Shaw Sir, Convener Yusuf Alam, and
                    mentors.
                  </span>
                </div>
              </li>
              <li className="benefit-item">
                <div className="check-circle">✓</div>
                <div>
                  <h5>Official Certification &amp; Recognition</h5>
                  <span>
                    Certificates of active contribution and merit issued under the aegis of BBIT IIC
                    &amp; R&amp;D Cell.
                  </span>
                </div>
              </li>
              <li className="benefit-item">
                <div className="check-circle">✓</div>
                <div>
                  <h5>Cross-Functional Networking</h5>
                  <span>
                    Collaborate with developers, designers, video editors, and organizers across
                    departments.
                  </span>
                </div>
              </li>
            </ul>

            <div
              style={{
                marginTop: '2.5rem',
                padding: '1.2rem',
                background: '#f8fafc',
                borderRadius: 'var(--radius-sm)',
                border: '1.5px solid #e2e8f0',
              }}
            >
              <span
                style={{
                  fontSize: '0.85rem',
                  color: '#000000',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Note for Core Aspirants:
              </span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                The EDC administration manages the official core team directory. Contact the EDC
                administration if your official role needs to be updated.
              </p>
            </div>
          </div>

          <div className="join-form-wrapper">
            <h3>Student Registration Portal</h3>
            <p className="form-subtitle">
              Fill in your college details to request membership. Your application will be reviewed
              by EDC administration.
            </p>

            {!submitted ? (
              <form id="student-join-form" onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="student-name" className="form-label">
                      Full Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      id="student-name"
                      className="form-control"
                      placeholder="e.g. Rahul Sharma"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="student-email" className="form-label">
                      College / Personal Email <span className="req">*</span>
                    </label>
                    <input
                      type="email"
                      id="student-email"
                      className="form-control"
                      placeholder="name@domain.com"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="student-phone" className="form-label">
                      Phone / WhatsApp Number <span className="req">*</span>
                    </label>
                    <input
                      type="tel"
                      id="student-phone"
                      className="form-control"
                      placeholder="10-digit mobile number"
                      pattern="[6-9][0-9]{9}"
                      title="Enter a valid 10-digit Indian mobile number"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="student-roll" className="form-label">
                      College / University Roll No. <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      id="student-roll"
                      className="form-control"
                      placeholder="e.g. 15900122045"
                      required
                      value={form.roll}
                      onChange={(e) => setForm({ ...form, roll: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="student-dept" className="form-label">
                      Department / Branch <span className="req">*</span>
                    </label>
                    <select
                      id="student-dept"
                      className="form-control"
                      required
                      value={form.dept}
                      onChange={(e) => setForm({ ...form, dept: e.target.value })}
                    >
                      <option value="" disabled>
                        Select Department
                      </option>
                      <option value="Computer Science & Engineering (CSE)">
                        Computer Science &amp; Engineering (CSE)
                      </option>
                      <option value="CSE - Artificial Intelligence (AI)">
                        CSE - Artificial Intelligence (AI)
                      </option>
                      <option value="Information Technology (IT)">
                        Information Technology (IT)
                      </option>
                      <option value="Electrical Engineering (EE)">
                        Electrical Engineering (EE)
                      </option>
                      <option value="Mechanical Engineering (ME)">
                        Mechanical Engineering (ME)
                      </option>
                      <option value="Civil Engineering (CE)">Civil Engineering (CE)</option>
                      <option value="Electronics & Communication (ECE)">
                        Electronics &amp; Communication (ECE)
                      </option>
                      <option value="MBA / Management">MBA / Management</option>
                      <option value="Diploma Engineering">Diploma Engineering</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="student-year" className="form-label">
                      Year of Study <span className="req">*</span>
                    </label>
                    <select
                      id="student-year"
                      className="form-control"
                      required
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                    >
                      <option value="" disabled>
                        Select Year
                      </option>
                      <option value="1st Year">1st Year (Freshman)</option>
                      <option value="2nd Year">2nd Year (Sophomore)</option>
                      <option value="3rd Year">3rd Year (Junior)</option>
                      <option value="4th Year">4th Year (Senior / Final)</option>
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <span className="form-label">Areas of Interest (Select all that apply)</span>
                    <div className="interests-selector">
                      {INTEREST_OPTIONS.map((opt) => (
                        <label key={opt} className="checkbox-label">
                          <input
                            type="checkbox"
                            name="interests"
                            value={opt}
                            checked={form.interests.includes(opt)}
                            onChange={() => toggleInterest(opt)}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="student-why" className="form-label">
                      Why do you want to join EDC BBIT?
                    </label>
                    <textarea
                      id="student-why"
                      className="form-control"
                      placeholder="Briefly describe what you hope to achieve, learn, or build with the EDC community..."
                      value={form.reason}
                      onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    />
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="student-idea" className="form-label">
                      Do you already have a startup / prototype idea? (Optional)
                    </label>
                    <input
                      type="text"
                      id="student-idea"
                      className="form-control"
                      placeholder="e.g. Smart campus waste management IoT device, AI study assistant..."
                      value={form.idea}
                      onChange={(e) => setForm({ ...form, idea: e.target.value })}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '1rem' }}
                  disabled={submitting}
                >
                  <span>
                    {submitting ? 'Submitting Application…' : 'Submit Membership Application'}
                  </span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
                <p
                  id="join-form-status"
                  className={`join-form-status${status.isError ? ' is-error' : ''}${
                    status.isPending ? ' is-pending' : ''
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {status.text}
                </p>
              </form>
            ) : (
              <div ref={resultRef} id="join-submit-result" aria-live="polite">
                <p className="join-submit-confirmation" role="status">
                  <strong>Your application to join EDC BBIT was submitted successfully.</strong>
                  <span>Your membership request is pending review.</span>
                  <span
                    className={`membership-email-status${emailStatus.isError ? ' is-error' : ''}`}
                    aria-live="polite"
                  >
                    {emailStatus.text}
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
