import { useEffect, useRef, useState } from 'react'

const Papers = () => {
  const containerRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [papers, setPapers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedPaper, setSelectedPaper] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  // Scroll progress effect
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

  // Fetch papers from Google Drive
  useEffect(() => {
    fetchPapers()
  }, [])

  const fetchPapers = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('http://localhost:5000/api/files/papers')
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Papers folder not found. Make sure you have a "papers" folder in your Google Drive.')
        }
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      
      const processedPapers = data.files.map((file, index) => ({
        id: file.id,
        title: formatTitle(file.name),
        fileName: file.name,
        type: file.type,
        mimeType: file.mimeType,
        url: file.url,
        viewUrl: getViewableUrl(file.id, file.type),
        year: extractYear(file.name) || new Date().getFullYear(),
        index: index
      }))
      
      processedPapers.sort((a, b) => b.year - a.year)
      
      setPapers(processedPapers)
    } catch (err) {
      console.error('Error fetching papers:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const formatTitle = (filename) => {
    return filename
      .replace(/\.[^/.]+$/, '') 
      .replace(/[-_]/g, ' ') 
      .replace(/\b\w/g, l => l.toUpperCase()) 
  }

  const extractYear = (filename) => {
    const yearMatch = filename.match(/(19|20)\d{2}/)
    return yearMatch ? parseInt(yearMatch[0]) : null
  }

  

  const getViewableUrl = (fileId, type) => {
    switch (type) {
      case 'pdf':
        return `https://drive.google.com/file/d/${fileId}/preview`
      case 'document':
        return `https://docs.google.com/document/d/${fileId}/preview`
      default:
        return `https://drive.google.com/uc?id=${fileId}`
    }
  }

  const openPaperModal = (paper) => {
    setSelectedPaper(paper)
    setModalOpen(true)
    document.body.style.overflow = 'hidden'
  }

  const closeModal = () => {
    setSelectedPaper(null)
    setModalOpen(false)
    document.body.style.overflow = 'unset'
  }

  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf':
        return '📄'
      case 'document':
        return '📝'
      default:
        return '📎'
    }
  }

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <h2 className="section-title">Published Papers</h2>
          <div className="paper-loading">
            <div className="loading-spinner"></div>
            <p>Loading your research papers...</p>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <h2 className="section-title">Published Papers</h2>
          <div className="paper-error">
            <div className="error-icon">⚠️</div>
            <h3 className="error-title">Error Loading Papers</h3>
            <p className="error-message">{error}</p>
            <button onClick={fetchPapers} className="button button-primary">
              Try Again
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (papers.length === 0) {
    return (
      <section className="section">
        <div className="container">
          <h2 className="section-title">Published Papers</h2>
          <div className="paper-empty">
            <div className="empty-icon">📄</div>
            <h3 className="empty-title">No Papers Found</h3>
            <p className="empty-message">No documents were found in your "papers" folder.</p>
            <button onClick={fetchPapers} className="button button-primary">
              Refresh
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">Published Papers</h2>
        
        <div className="papers-timeline-container">
          {/* Progress Line */}
          <div 
            className="papers-progress-line"
            style={{
              background: `linear-gradient(to bottom, var(--color-accent) ${progress * 100}%, var(--color-border) ${progress * 100}%)`,
            }}
          />
          
          <div className="timeline" ref={containerRef}>
            {papers.map((paper, index) => (
              <div key={paper.id} className="timeline-item">
                <div className="timeline-dot" />
                
                {/* Paper Card */}
                <div className="paper-card">
                  {/* Paper Header */}
                  <div className="paper-header">
                    <div className="paper-meta">
                      <span className="paper-icon">{getFileIcon(paper.type)}</span>
                      <span className="paper-badge year-badge">{paper.year}</span>
                      <span className="paper-badge type-badge">{paper.type.toUpperCase()}</span>
                    </div>
                    
                    <h3 className="paper-title">{paper.title}</h3>
                    
                    <p className="paper-abstract">{paper.abstract}</p>
                    
                    <div className="paper-footer">
                      <div className="paper-info">
                        <span className="paper-filename">{paper.fileName}</span>
                        {paper.size && <span className="paper-size">• {paper.size}</span>}
                      </div>
                      
                      <div className="paper-actions">
                        <button
                          onClick={() => openPaperModal(paper)}
                          className="button button-primary paper-view-btn"
                        >
                          <span>👁️</span>
                          <span>View</span>
                        </button>
                        
                        <a
                          href={paper.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="button button-ghost paper-open-btn"
                        >
                          <span>🔗</span>
                          <span>Open</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal for Paper Viewing */}
        {modalOpen && selectedPaper && (
          <div className="paper-modal-overlay">
            <div className="paper-modal">
              {/* Modal Header */}
              <div className="paper-modal-header">
                <div className="modal-title-section">
                  <h3 className="modal-title">{selectedPaper.title}</h3>
                  <p className="modal-subtitle">
                    {selectedPaper.fileName} • {selectedPaper.year}
                  </p>
                </div>
                
                <div className="modal-actions">
                  <a
                    href={selectedPaper.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="modal-action-btn"
                    title="Open in new tab"
                  >
                    🔗
                  </a>
                  <button onClick={closeModal} className="modal-close-btn">
                    ✕
                  </button>
                </div>
              </div>
              
              {/* Modal Body */}
              <div className="paper-modal-body">
                <iframe
                  src={selectedPaper.viewUrl}
                  className="paper-iframe"
                  title={selectedPaper.title}
                  onError={() => {
                    console.log('iframe failed to load, showing fallback')
                  }}
                />
              </div>
            </div>
          </div>
        )}

        <div className="papers-refresh">
          <button onClick={fetchPapers} className="accordion-toggle">
            Refresh
          </button>
        </div>
      </div>
    </section>
  )
}

export default Papers