import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'

const placeholderContent = {
  'guest-lectures': {
    title: 'Guest Lectures',
    description: 'Gallery of invited talks and guest lectures. Content will be managed via Firebase CMS.',
    images: [
      'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1498079022511-d15614cb1c02?w=800&q=80&auto=format&fit=crop',
    ],
  },
  'outreach': {
    title: 'Outreach Activities',
    description: 'Images and summaries of outreach and community engagement.',
    images: [
      'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&auto=format&fit=crop',
    ],
  },
  'projects': {
    title: 'Projects Undertaken',
    description: 'Project descriptions with images and optional links to code or papers.',
    images: [
      'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=800&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=1200&q=80&auto=format&fit=crop',
    ],
  },
}

function ActivityDetail() {
  const { category } = useParams()
  const content = useMemo(() => placeholderContent[category] || placeholderContent['guest-lectures'], [category])

  return (
    <section className="section">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="/activities" className="button button-ghost" aria-label="Back to activities">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Back
          </span>
        </Link>
        <h2 className="section-title" style={{ margin: 0 }}>{content.title}</h2>
      </div>
      <p style={{ color: 'var(--color-muted)' }}>{content.description}</p>
      <div className="card-grid" style={{ marginTop: '1rem' }}>
        {content.images.map((src, i) => (
          <div key={i} className="card">
            <img src={src} alt="placeholder" />
            <div style={{ marginTop: '.5rem', color: 'var(--color-muted)' }}>Short caption from CMS</div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default ActivityDetail


