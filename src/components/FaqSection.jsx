import { useState } from 'react';
import { FAQS } from '../data/edcData';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="faq-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Got Questions?</span>
          <h2 className="section-title">
            Frequently Asked <span className="text-gradient">Questions</span>
          </h2>
          <p className="section-desc">
            Common queries regarding EDC BBIT membership, activities, and opportunities.
          </p>
        </div>

        <div className="faq-list">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <details
                key={idx}
                className="faq-item"
                open={isOpen}
                onClick={(e) => {
                  if (e.target.closest('summary')) {
                    e.preventDefault();
                    setOpenIndex(isOpen ? -1 : idx);
                  }
                }}
              >
                <summary className="faq-question">
                  <span>{item.q}</span>
                  <svg
                    className="faq-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </summary>
                <div className="faq-answer">{item.a}</div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
