import { InitiativeIcon } from './Icons';


export default function InitiativesSection({ initiatives = [] }) {
  return (
    <section id="initiatives" className="initiatives-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Core Pillars</span>
          <h2 className="section-title">
            What <span className="text-gradient">EDC BBIT Does</span>
          </h2>
          <p className="section-desc">
            Comprehensive pathways structured to help every student explore, build, and launch.
          </p>
        </div>

        <div id="initiatives-grid" className="initiatives-grid">
          {initiatives.map((item, idx) => (
            <article key={item.id || idx} className="initiative-card glass-panel">
              <div className="initiative-icon-wrap">
                <InitiativeIcon name={item.icon} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="initiative-tags">
                {(item.tags || []).map((tag) => (
                  <span key={tag} className="init-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
