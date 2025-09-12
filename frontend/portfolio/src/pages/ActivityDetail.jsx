import { useState, useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'

const folderMapping = {
  'guest-lectures': 'guest lectures',
  'outreach': 'outreach activities', 
  'projects': 'projects undertaken'
}

const placeholderContent = {
  'guest-lectures': {
    title: 'Guest Lectures',
    description: 'Gallery of invited talks and guest lectures.',
  },
  'outreach': {
    title: 'Outreach Activities',
    description: 'Images and summaries of outreach and community engagement.',
  },
  'projects': {
    title: 'Projects Undertaken',
    description: 'Project descriptions with images and optional links to code or papers.',
  },
}

function ActivityDetail() {
  const { category } = useParams()
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  
  const content = useMemo(() => placeholderContent[category] || placeholderContent['guest-lectures'], [category])
  const folderName = folderMapping[category] || 'guest lectures'

  useEffect(() => {
    const fetchFiles = async () => {
      setLoading(true)
      setError(null)
      
      try {
        console.log(encodeURIComponent(folderName));
        const response = await fetch(`http://localhost:5000/api/files/activities/${encodeURIComponent(folderName)}`)
        
        if (!response.ok) {
          throw new Error(`Failed to fetch files: ${response.statusText}`)
        }
        
        const data = await response.json()
        setFiles(data.files || [])
      } catch (err) {
        console.error('Error fetching files:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchFiles()
  }, [folderName])

  const getViewableUrl = (file) => {
    const { id, type } = file
    switch (type) {
      case 'pdf':
        return `https://drive.google.com/file/d/${id}/preview`
      case 'document':
        return `https://docs.google.com/document/d/${id}/preview`
      case 'image':
        return file.url
      case 'video':
        return file.url
      default:
        return `https://drive.google.com/uc?id=${id}`
    }
  }

  const openFileModal = (file) => {
    setSelectedFile(file)
    setModalOpen(true)
    document.body.style.overflow = 'hidden'
  }

  const closeModal = () => {
    setSelectedFile(null)
    setModalOpen(false)
    document.body.style.overflow = 'unset'
  }

  const isPreviewable = (type) => {
    return ['pdf', 'document', 'image', 'video'].includes(type)
  }

  const renderFile = (file, index) => {
    const { name, url, type, id } = file
    
    switch (type) {
      case 'image':
        return (
          <div key={index} className="card">
            <img 
              src={url} 
              alt={name}
              style={{ width: '100%', height: '12rem', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem', cursor: 'pointer' }}
              onClick={() => openFileModal(file)}
              onError={(e) => {
                // Fallback to content endpoint if direct URL fails
                e.target.src = `/api/files/${id}/content`
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: '700', color: 'var(--color-text)', margin: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: '1' }}>
                {name}
              </h3>
              <button
                onClick={() => openFileModal(file)}
                className="button button-ghost"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', marginLeft: '0.5rem' }}
              >
                👁️ View
              </button>
            </div>
          </div>
        )
      
      case 'video':
        return (
          <div key={index} className="card">
            <video 
              controls 
              style={{ width: '100%', height: '12rem', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem' }}
              preload="metadata"
            >
              <source src={url} />
              <source src={`/api/files/${id}/content`} />
              Your browser does not support the video tag.
            </video>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: '700', color: 'var(--color-text)', margin: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: '1' }}>
                {name}
              </h3>
              <button
                onClick={() => openFileModal(file)}
                className="button button-ghost"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', marginLeft: '0.5rem' }}
              >
                👁️ View
              </button>
            </div>
          </div>
        )
      
      case 'pdf':
        return (
          <div key={index} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ flexShrink: '0' }}>
                <svg style={{ width: '2rem', height: '2rem', color: 'var(--color-accent)' }} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
              </div>
              <div style={{ flex: '1', minWidth: '0' }}>
                <h3 style={{ fontWeight: '700', color: 'var(--color-text)', margin: '0 0 0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {name}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)', margin: '0' }}>PDF Document</p>
              </div>
              <div style={{ flexShrink: '0', display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => openFileModal(file)}
                  className="button button-primary"
                  style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                >
                  👁️ Preview
                </button>
                <a 
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-ghost"
                  style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                >
                  🔗 Open
                </a>
              </div>
            </div>
          </div>
        )
      
      case 'document':
        return (
          <div key={index} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ flexShrink: '0' }}>
                <svg style={{ width: '2rem', height: '2rem', color: 'var(--color-accent-2)' }} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
              </div>
              <div style={{ flex: '1', minWidth: '0' }}>
                <h3 style={{ fontWeight: '700', color: 'var(--color-text)', margin: '0 0 0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {name}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)', margin: '0' }}>Document</p>
              </div>
              <div style={{ flexShrink: '0', display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => openFileModal(file)}
                  className="button button-primary"
                  style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                >
                  👁️ Preview
                </button>
                <a 
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-ghost"
                  style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                >
                  🔗 Open
                </a>
              </div>
            </div>
          </div>
        )
      
      default:
        return (
          <div key={index} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ flexShrink: '0' }}>
                <svg style={{ width: '2rem', height: '2rem', color: 'var(--color-muted)' }} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
              </div>
              <div style={{ flex: '1', minWidth: '0' }}>
                <h3 style={{ fontWeight: '700', color: 'var(--color-text)', margin: '0 0 0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {name}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)', margin: '0' }}>File</p>
              </div>
              <div style={{ flexShrink: '0' }}>
                <a 
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button"
                  style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                >
                  📥 Download
                </a>
              </div>
            </div>
          </div>
        )
    }
  }

  const renderModalContent = () => {
    if (!selectedFile) return null

    const { type, name, url, id } = selectedFile
    const viewableUrl = getViewableUrl(selectedFile)

    switch (type) {
      case 'image':
        return (
          <img
            src={url}
            alt={name}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              borderRadius: '8px'
            }}
            onError={(e) => {
              e.target.src = `/api/files/${id}/content`
            }}
          />
        )
      
      case 'video':
        return (
          <video
            controls
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              borderRadius: '8px'
            }}
            autoPlay
          >
            <source src={url} />
            <source src={`/api/files/${id}/content`} />
            Your browser does not support the video tag.
          </video>
        )
      
      case 'pdf':
      case 'document':
        return (
          <iframe
            src={viewableUrl}
            className="paper-iframe"
            title={name}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              borderRadius: '8px'
            }}
            onError={() => {
              console.log('iframe failed to load for file:', name)
            }}
          />
        )
      
      default:
        return (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            height: '100%',
            color: 'var(--color-muted)'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📎</div>
            <p>Preview not available for this file type</p>
            <a 
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-primary"
              style={{ marginTop: '1rem' }}
            >
              Open File
            </a>
          </div>
        )
    }
  }

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <Link 
            to="/activities" 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              color: 'var(--color-accent)', 
              marginBottom: '1rem',
              fontSize: '0.875rem',
              fontWeight: '600'
            }}
          >
            <svg style={{ width: '1rem', height: '1rem', marginRight: '0.5rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </Link>
          <h1 className="section-title">{content.title}</h1>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '1.125rem' }}>{content.description}</p>
        </div>

        {loading && (
          <div className="paper-loading">
            <div className="loading-spinner"></div>
            <p>Loading files...</p>
          </div>
        )}

        {error && (
          <div className="paper-error">
            <div className="error-icon">⚠️</div>
            <h3 className="error-title">Error loading files</h3>
            <p className="error-message">{error}</p>
          </div>
        )}

        {!loading && !error && files.length === 0 && (
          <div className="paper-empty">
            <div className="empty-icon">📁</div>
            <h3 className="empty-title">No files found</h3>
            <p className="empty-message">
              The folder "{folderName}" appears to be empty or doesn't exist.
            </p>
          </div>
        )}

        {!loading && !error && files.length > 0 && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-muted)' }}>
                Showing {files.length} file{files.length !== 1 ? 's' : ''} from "{folderName}"
              </p>
            </div>
            <div className="card-grid">
              {files.map((file, index) => renderFile(file, index))}
            </div>
          </div>
        )}

        {/* Modal for File Preview */}
        {modalOpen && selectedFile && (
          <div className="paper-modal-overlay">
            <div className="paper-modal">
              {/* Modal Header */}
              <div className="paper-modal-header">
                <div className="modal-title-section">
                  <h3 className="modal-title">{selectedFile.name}</h3>
                  <p className="modal-subtitle">
                    {selectedFile.type.toUpperCase()} • {content.title}
                  </p>
                </div>
                
                <div className="modal-actions">
                  <a
                    href={selectedFile.url}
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
                {renderModalContent()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ActivityDetail