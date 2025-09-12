import reactLogo from '../assets/react.svg'

function About() {
  return (
    <section className="section">
      <h2 className="section-title">About</h2>
      <div className="about">
      <div className="avatar" aria-label="Profile placeholder">
        <img
          src={reactLogo}
          alt="Profile"
          style={{ width: '200px', height: '200px', borderRadius: '50%' }}
        />
      </div>

        <div className="hero-card">
          <div className="about-head">
            <div className="about-name">Prof. Firstname Lastname</div>
            <div className="about-role">Professor of Computer Science</div>
          </div>
          <p>
            Short bio goes here. This is a placeholder for CMS-provided content about the professor’s background, research interests, teaching philosophy, and achievements.
          </p>
          <p>
            A résumé/CV download link and additional sections (awards, service, students) can be plugged in via Firebase later.
          </p>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop:'20px'}}>
        <h2>Chill!</h2>
        <iframe
          width="800"
          height="400"
          src="https://www.youtube.com/embed/9l5QY7BJmHQ"
          title="Chill!"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>


    </section>
  )
}

export default About


