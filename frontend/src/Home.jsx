
import './Home.css'

function Home({ onLogin, onRegister }) {
  return (
    <div className="home-page">

      {/* NAVIGATION */}
      <nav className="home-nav">
        <a href="#home" className="home-logo">
          <span className="logo-mark">▦</span>
          Task<span>Flow.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="nav-actions">
          <button className="nav-signin" onClick={onLogin}>
            Sign In
          </button>
          <button className="nav-start" onClick={onRegister}>
            Get Started <span>→</span>
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section" id="home">

        <div className="hero-content">

          <div className="hero-badge">
            <span className="badge-dot"></span>
            YOUR WORKSPACE, SIMPLIFIED
          </div>

          <h1>
            Work smarter.
            <br />
            Deliver <span>faster.</span>
          </h1>

          <p className="hero-description">
            Plan projects, manage tasks and collaborate
            with your team. Everything you need to get
            work done, all in one place.
          </p>

          <div className="hero-buttons">
            <button className="hero-primary" onClick={onRegister}>
              Get Started Free <span>→</span>
            </button>

            <button className="hero-secondary" onClick={onLogin}>
              Sign In
            </button>
          </div>

          <div className="hero-trust">
            <div className="trust-check">✓</div>
            Simple workspace · Smart task management
          </div>

        </div>

        {/* DASHBOARD PREVIEW */}
        <div className="preview-area">

          <div className="preview-glow"></div>

          <div className="preview-card">

            <div className="preview-header">
              <div>
                <div className="preview-heading">Workspace Overview</div>
                <small>Your productivity at a glance</small>
              </div>
              <div className="preview-menu">•••</div>
            </div>

            <div className="preview-stats">

              <div className="preview-stat">
                <div className="preview-stat-icon purple">▦</div>
                <span>Total Projects</span>
                <strong>12</strong>
                <small>Active projects</small>
              </div>

              <div className="preview-stat">
                <div className="preview-stat-icon blue">✓</div>
                <span>Total Tasks</span>
                <strong>48</strong>
                <small>Across all projects</small>
              </div>

            </div>

            <div className="preview-project">

              <div className="project-heading">
                <strong>Project Progress</strong>
                <span>View all</span>
              </div>

              <div className="project-item">
                <div className="project-info">
                  <span className="project-color violet"></span>
                  Website Redesign
                  <strong>75%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill fill-violet"></div>
                </div>
              </div>

              <div className="project-item">
                <div className="project-info">
                  <span className="project-color cyan"></span>
                  Mobile Application
                  <strong>55%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill fill-cyan"></div>
                </div>
              </div>

              <div className="project-item">
                <div className="project-info">
                  <span className="project-color green"></span>
                  Marketing Campaign
                  <strong>90%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill fill-green"></div>
                </div>
              </div>

            </div>

            <div className="preview-bottom">
              <div>
                <small>Team activity</small>
                <div className="team-avatars">
                  <span>JD</span>
                  <span>AS</span>
                  <span>RK</span>
                  <span>+4</span>
                </div>
              </div>

              <div className="preview-completed">
                <strong>✓</strong>
                <span>Tasks organized</span>
              </div>
            </div>

          </div>

          <div className="floating-note">
            <span className="floating-check">✓</span>
            <div>
              <strong>Task completed!</strong>
              <small>Great work, team.</small>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">

        <div className="section-heading">
          <span>WHAT WE OFFER</span>
          <h2>Everything your team needs</h2>
          <p>Powerful tools to make project management simple.</p>
        </div>

        <div className="feature-grid">

          <div className="home-feature-card">
            <div className="home-feature-icon purple-icon">▦</div>
            <h3>Project Management</h3>
            <p>
              Create projects, organize work and
              track your progress from one place.
            </p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon blue-icon">✓</div>
            <h3>Task Management</h3>
            <p>
              Assign tasks, set priorities and
              manage deadlines with ease.
            </p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon green-icon">♧</div>
            <h3>Team Collaboration</h3>
            <p>
              Work together, share updates and
              communicate with your team.
            </p>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section" id="how-it-works">

        <div className="section-heading">
          <span>GETTING STARTED</span>
          <h2>Manage your work in 3 steps</h2>
          <p>Start organizing your work without complications.</p>
        </div>

        <div className="steps-grid">

          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Create Your Account</h3>
            <p>Sign up and set up your personal workspace.</p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <h3>Organize Your Projects</h3>
            <p>Create projects and assign tasks to your team.</p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Track Your Progress</h3>
            <p>Monitor tasks, updates and project progress.</p>
          </div>

        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="cta-section">
        <div>
          <span>READY TO GET ORGANIZED?</span>
          <h2>Make every task count.</h2>
          <p>Bring your projects and team together with TaskFlow.</p>
        </div>

        <button onClick={onRegister}>
          Create Your Account →
        </button>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <a href="#home" className="home-logo">
          <span className="logo-mark">▦</span>
          Task<span>Flow.</span>
        </a>

        <p>Plan better. Work smarter. Achieve more.</p>

        <small>© 2026 TaskFlow. All rights reserved.</small>
      </footer>

    </div>
  )
}

export default Home
