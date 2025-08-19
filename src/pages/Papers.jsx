import { useEffect, useRef, useState } from 'react'

const samplePapers = [
  {
    id: 'p1',
    title: 'Understanding Distributed Systems at Scale',
    abstract:
      'We present a comprehensive study of the trade-offs in building and operating large-scale distributed systems, unifying insights from scheduling, storage, and networking.',
    year: 2024,
  },
  {
    id: 'p2',
    title: 'Human-Centered Data Pipelines',
    abstract:
      'This work explores design patterns for collaborative, explainable data pipelines with a focus on transparency and human-in-the-loop auditing.',
    year: 2023,
  },
  {
    id: 'p3',
    title: 'Efficient Query Processing on Edge Devices',
    abstract:
      'We introduce adaptive indexing and lightweight vectorization techniques to deliver near-cloud performance on constrained edge hardware.',
    year: 2022,
  },
  {
    id: 'p4',
    title: 'Privacy-Preserving Analytics',
    abstract:
      'A practical approach to privacy by design using secure enclaves and differential privacy to enable trustworthy analytics.',
    year: 2021,
  },
]

function Papers() {
  const containerRef = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    function onScroll() {
      const el = containerRef.current
      if (!el) return
      const { top, height } = el.getBoundingClientRect()
      const viewport = window.innerHeight
      const visible = Math.min(Math.max(viewport - Math.max(top, 0), 0), height)
      const ratio = height > 0 ? visible / height : 0
      setProgress(Math.min(1, Math.max(0, ratio)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const [openId, setOpenId] = useState(null)

  return (
    <section className="section">
      <h2 className="section-title">Published Papers</h2>
      <div style={{ position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '8px',
            background: `linear-gradient(to bottom, var(--color-accent) ${progress * 100}%, var(--color-border) ${progress * 100}%)`,
            borderRadius: '4px',
            transform: 'translateX(-18px)',
            transition: 'height 200ms ease',
          }}
        />
        <div className="timeline" ref={containerRef}>
          {samplePapers.map((p) => {
            const isOpen = openId === p.id
            return (
              <div className="timeline-item" key={p.id}>
                <div className="timeline-dot" />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem' }}>
                  <div>
                    <div className="paper-title">{p.title}</div>
                    <div className="paper-year">{p.year}</div>
                  </div>
                  <button
                    onClick={() => setOpenId(isOpen ? null : p.id)}
                    className="accordion-toggle"
                    aria-expanded={isOpen}
                    aria-controls={`abs-${p.id}`}
                  >
                    {isOpen ? 'Hide abstract' : 'Show abstract'}
                  </button>
                </div>
                <div
                  id={`abs-${p.id}`}
                  style={{
                    gridColumn: '1 / -1',
                    marginTop: isOpen ? '0.5rem' : '0',
                    maxHeight: isOpen ? '500px' : '0px',
                    overflow: 'hidden',
                    transition: 'max-height 260ms ease, margin-top 260ms ease',
                  }}
                >
                  <p className="paper-abstract">{p.abstract}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <p style={{ color: 'var(--color-muted)', marginTop: '1rem' }}>
        CMS-ready: add/edit/delete papers → timeline updates automatically.
      </p>
    </section>
  )
}

export default Papers


