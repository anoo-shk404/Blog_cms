import { Link } from 'react-router-dom'

const activityCards = [
  { key: 'guest-lectures', title: 'Guest Lectures', description: 'Talks and invited lectures at conferences and universities.' },
  { key: 'outreach', title: 'Outreach Activities', description: 'Community engagement, STEM outreach, and public scholarship.' },
  { key: 'projects', title: 'Projects Undertaken', description: 'Research and applied projects with collaborators and students.' },
]

function Activities() {
  return (
    <section className="section">
      <h2 className="section-title">Activities</h2>
      <div className="activity-grid">
        {activityCards.map((c) => (
          <Link to={`/activities/${c.key}`} key={c.key} className="activity-tile">
            <div className="activity-icon" aria-hidden>
              {c.key === 'guest-lectures' && (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 3v4M19 3v4M5 7h14"/><path d="M4 21h16a1 1 0 0 0 1-1V7H3v13a1 1 0 0 0 1 1Z"/><path d="M12 10v6"/></svg>
              )}
              {c.key === 'outreach' && (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
              )}
              {c.key === 'projects' && (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              )}
            </div>
            <div className="activity-content">
              <div className="activity-title">{c.title}</div>
              <div className="activity-desc">{c.description}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default Activities


