import { Link } from 'react-router-dom'

function Home() {
  return (
    <section className="hero">
      <div className="hero-card">
        <h1 className="hero-title">Prof. Firstname Lastname</h1>
        <p className="hero-subtitle">Professor of Computer Science, University Name</p>
        <p>
          Welcome to my academic portfolio. I study systems, data, and human-centered computing. This website showcases selected publications, teaching activities, outreach, and ongoing projects.
        </p>
        <div className="hero-contact">
          <div className="contact-item">
            <div className="contact-item-icon" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16v16H4z" opacity="0"/>
                <path d="M4 8l8 5 8-5" />
                <rect x="4" y="4" width="16" height="16" rx="2" ry="2"/>
              </svg>
            </div>
            <div>
              <div className="label">Email</div>
              <div className="value">prof.placeholder@university.edu</div>
            </div>
          </div>
          <div className="contact-item">
            <div className="contact-item-icon" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.12.81.3 1.6.54 2.36a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.72-1.06a2 2 0 0 1 2.11-.45c.76.24 1.55.42 2.36.54A2 2 0 0 1 22 16.92z"/>
              </svg>
            </div>
            <div>
              <div className="label">Phone</div>
              <div className="value">+91 xxxxxxxxxx</div>
            </div>
          </div>
          <div className="contact-item">
            <div className="contact-item-icon" aria-hidden>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 1 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div>
              <div className="label">Address</div>
              <div className="value">123 City, State, India</div>
            </div>
          </div>
        </div>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '.75rem' }}>
          <Link className="button button-primary" to="/papers">View Publications</Link>
          <Link className="button" to="/activities">Explore Activities</Link>
        </div>
      </div>
      <div className="hero-image" aria-label="Hero image placeholder" />
    </section>
  )
}

export default Home


