import '../styles/speakers.css';

export default function DirectoryPanel({ panelRef, headingId, title, icon, entries }) {
  return (
    <aside className="speaker-directory" ref={panelRef} aria-labelledby={headingId}>
      <h3 id={headingId}>{icon}{title}</h3>
      <ul>
        {entries.map(({ name, image, badge, details }) => (
          <li key={name}>
            <details>
              <summary>
                {image ? <img src={image} alt="" width="36" height="36" loading="lazy" /> :
                  <span className="speaker-initials" aria-hidden="true">{name.trim().split(/\s+/).slice(-2).map(word => word[0]).join('')}</span>}
                <strong>{name}</strong>
                <span className="speaker-role">{badge}</span>
              </summary>
              <div className="speaker-profile-details">{details}</div>
            </details>
          </li>
        ))}
      </ul>
    </aside>
  );
}
