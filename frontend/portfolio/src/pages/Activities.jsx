import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const activityCards = [
  { 
    key: 'guest-lectures', 
    title: 'Guest Lectures', 
    description: 'Talks and invited lectures at conferences and universities.',
    folderName: 'guest lectures'
  },
  { 
    key: 'outreach', 
    title: 'Outreach Activities', 
    description: 'Community engagement, STEM outreach, and public scholarship.',
    folderName: 'outreach activities'
  },
  { 
    key: 'projects', 
    title: 'Projects Undertaken', 
    description: 'Research and applied projects with collaborators and students.',
    folderName: 'projects undertaken'
  },
]

function Activities() {
  const [folderInfo, setFolderInfo] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFolderInfo = async () => {
      try {
        // Fetch info for each folder
        const folderData = {}
        
        for (const card of activityCards) {
          try {
            const response = await fetch(`/api/files/${encodeURIComponent(card.folderName)}`)
            if (response.ok) {
              const data = await response.json()
              folderData[card.key] = {
                count: data.count || 0,
                error: null
              }
            } else {
              folderData[card.key] = {
                count: 0,
                error: 'Folder not found'
              }
            }
          } catch (error) {
            folderData[card.key] = {
              count: 0,
              error: error.message
            }
          }
        }
        
        setFolderInfo(folderData)
      } catch (error) {
        console.error('Error fetching folder info:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFolderInfo()
  }, [])

  const getCardIcon = (key) => {
    switch (key) {
      case 'guest-lectures':
        return (
          <svg width="32" height="32" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10.496 2.132a1 1 0 00-.992 0l-7 4A1 1 0 003 8v7a1 1 0 100 2h14a1 1 0 100-2V8a1 1 0 00.496-1.868l-7-4zM6 9a1 1 0 011-1h.01a1 1 0 110 2H7a1 1 0 01-1-1zm3 0a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1zm3 0a1 1 0 011-1h.01a1 1 0 110 2H13a1 1 0 01-1-1zm-9 3a1 1 0 011-1h.01a1 1 0 110 2H4a1 1 0 01-1-1zm3 0a1 1 0 011-1h.01a1 1 0 110 2H7a1 1 0 01-1-1zm3 0a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1zm3 0a1 1 0 011-1h.01a1 1 0 110 2H13a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        )
      case 'outreach':
        return (
          <svg width="32" height="32" fill="currentColor" viewBox="0 0 20 20">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
          </svg>
        )
      case 'projects':
        return (
          <svg width="32" height="32" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 01.293.707V12a1 1 0 102 0V9a1 1 0 01.293-.707L13.586 6H12a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293A1 1 0 0112 9v3a3 3 0 11-6 0V8a1 1 0 01.293-.707L8.586 5H7a1 1 0 01-1-1V4z" clipRule="evenodd" />
          </svg>
        )
      default:
        return (
          <svg width="32" height="32" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
          </svg>
        )
    }
  }

  return (
    <div className="section">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 className="section-title" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Activities</h1>
          <p style={{ fontSize: '1.125rem', color: 'var(--color-muted)', maxWidth: '48rem', margin: '0 auto' }}>
            Explore my professional activities including guest lectures, community outreach, 
            and collaborative research projects.
          </p>
        </div>

        <div className="activity-grid">
          {activityCards.map((card) => {
            const info = folderInfo[card.key] || { count: 0, error: null }
            
            return (
              <Link key={card.key} to={`/activities/${card.key}`} className="activity-tile">
                <div className="activity-icon">
                  {getCardIcon(card.key)}
                </div>
                
                <div className="activity-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <h3 className="activity-title">{card.title}</h3>
                    
                  </div>
                  
                  <p className="activity-desc">{card.description}</p>

                  <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.75rem', color: 'var(--color-accent-2)' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>View content</span>
                    <svg style={{ marginLeft: '0.5rem', width: '1rem', height: '1rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {!loading && (
          <div style={{ marginTop: '3rem', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', padding: '0.75rem 1rem', background: 'rgba(69, 123, 157, 0.1)', borderRadius: '0.5rem', color: 'var(--color-accent-2)' }}>
              <svg style={{ width: '1.25rem', height: '1.25rem', marginRight: '0.5rem' }} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Content is dynamically loaded from Google Drive folders
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Activities