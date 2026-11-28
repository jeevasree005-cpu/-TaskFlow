import { useState } from 'react'
import Register from './Register'
import Dashboard from './Dashboard'
import './Auth.css'

// Username Icon
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </svg>
  )
}

// Password Icon
function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3" />
    </svg>
  )
}

// Password Eye Icon
function EyeIcon({ visible }) {
  return visible ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      <path d="m3 3 18 18" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function App() {

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem('accessToken') || ''
  )

  const [showPassword, setShowPassword] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  // LOGOUT FUNCTION

  const handleLogout = () => {

    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')

    setAccessToken('')
    setUsername('')
    setPassword('')
    setMessage('')
    setShowRegister(false)

  }

  // LOGIN FUNCTION

  const handleLogin = async (e) => {

    e.preventDefault()

    setLoading(true)
    setMessage('')

    try {

      const response = await fetch('/api/accounts/login/', {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },

        body: JSON.stringify({
          username,
          password,
        }),

      })

      const responseText = await response.text()

      let data = {}

      if (responseText.trim()) {

        try {

          data = JSON.parse(responseText)

        } catch {

          throw new Error(
            `Server returned an invalid response (${response.status}). Check Django terminal.`
          )

        }

      }

      if (!response.ok) {

        throw new Error(
          data.error ||
          data.detail ||
          'Invalid username or password'
        )

      }

      if (!data.access || !data.refresh) {

        throw new Error(
          'Login tokens missing. Check Django login API response.'
        )

      }

      // SAVE JWT TOKENS

      localStorage.setItem('accessToken', data.access)
      localStorage.setItem('refreshToken', data.refresh)

      // OPEN DASHBOARD

      setAccessToken(data.access)

    } catch (error) {

      setMessage(
        error.message ||
        'Something went wrong. Please try again.'
      )

    } finally {

      setLoading(false)

    }

  }

  // SHOW REGISTRATION PAGE

  if (showRegister && !accessToken) {

    return (

      <Register
        onBack={() => {
          setShowRegister(false)
          setMessage('')
        }}
      />

    )

  }

  // SHOW DASHBOARD AFTER LOGIN

  if (accessToken) {

    return (

      <Dashboard
        token={accessToken}
        onLogout={handleLogout}
      />

    )

  }

  // LOGIN PAGE

  return (

    <main className="auth-page">

      <div className="auth-shell">

        {/* LEFT CONTENT PANEL */}

        <section className="auth-visual">

          <div className="auth-orb auth-orb-one"></div>

          <div className="auth-orb auth-orb-two"></div>

          <div className="auth-brand">

            <div className="auth-brand-icon">
              ✓
            </div>

            <span className="brand-name">
              Task<span>Flow.</span>
            </span>

          </div>

          <div className="auth-visual-content">

            <div className="auth-eyebrow">
              PLAN. ORGANIZE. ACHIEVE.
            </div>

            <h1>

              Everything organized.

              <br />

              Everything in <span>control.</span>

            </h1>

            <p className="auth-description">

              Your work, your projects and your team
              — all connected in one smart workspace.

            </p>

            {/* FEATURES */}

            <div className="auth-feature-list">

              {/* FEATURE 1 */}

              <div className="auth-feature">

                <div className="auth-feature-icon">
                  ✓
                </div>

                <div className="auth-feature-text">

                  <strong>
                    Organize Your Projects
                  </strong>

                  <small>
                    Manage all your projects in one place.
                  </small>

                </div>

              </div>

              {/* FEATURE 2 */}

              <div className="auth-feature">

                <div className="auth-feature-icon">
                  ✦
                </div>

                <div className="auth-feature-text">

                  <strong>
                    Track Your Tasks
                  </strong>

                  <small>
                    Stay focused and never miss deadlines.
                  </small>

                </div>

              </div>

              {/* FEATURE 3 */}

              <div className="auth-feature">

                <div className="auth-feature-icon">
                  ↗
                </div>

                <div className="auth-feature-text">

                  <strong>
                    Team Collaboration
                  </strong>

                  <small>
                    Collaborate and achieve goals together.
                  </small>

                </div>

              </div>

              {/* FEATURE 4 */}

              <div className="auth-feature">

                <div className="auth-feature-icon">
                  ♧
                </div>

                <div className="auth-feature-text">

                  <strong>
                    Smart Notifications
                  </strong>

                  <small>
                    Stay updated with every activity.
                  </small>

                </div>

              </div>

            </div>

          </div>

          {/* COPYRIGHT */}

          <div className="auth-footer">

            © 2026 TaskFlow. All rights reserved.

          </div>

        </section>

        {/* RIGHT LOGIN PANEL */}

        <section className="auth-panel">

          <div className="auth-form">

            <div className="auth-welcome">
              WELCOME BACK
            </div>

            <h2 className="auth-title">
              Sign In
            </h2>

            <p className="auth-subtitle">

              Welcome back! Enter your account details
              to access your workspace.

            </p>

            <form onSubmit={handleLogin}>

              {/* USERNAME FIELD */}

              <div className="auth-field">

                <label className="auth-label">
                  Username
                </label>

                <div className="auth-input-wrap">

                  <span className="auth-input-icon">
                    <UserIcon />
                  </span>

                  <input
                    className="auth-input"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) =>
                      setUsername(e.target.value)
                    }
                    autoComplete="username"
                    required
                  />

                </div>

              </div>

              {/* PASSWORD FIELD */}

              <div className="auth-field">

                <label className="auth-label">
                  Password
                </label>

                <div className="auth-input-wrap">

                  <span className="auth-input-icon">
                    <LockIcon />
                  </span>

                  <input
                    className="auth-input"
                    type={
                      showPassword ? 'text' : 'password'
                    }
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />

                  {/* SHOW / HIDE PASSWORD */}

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >

                    <EyeIcon visible={showPassword} />

                  </button>

                </div>

              </div>

              {/* SIGN IN BUTTON */}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >

                {loading ? 'Signing in...' : 'Sign In →'}

              </button>

              {/* SUCCESS / ERROR MESSAGE */}

              {message && (

                <p
                  className={`auth-message ${
                    message.includes('successful')
                      ? 'success'
                      : 'error'
                  }`}
                  role="status"
                >

                  {message}

                </p>

              )}

            </form>

            {/* CREATE ACCOUNT */}

            <div
              className="auth-switch-text"
              style={{ marginTop: '25px' }}
            >

              Don't have an account?{' '}

              <button
                className="auth-switch"
                type="button"
                onClick={() => setShowRegister(true)}
              >

                Create Account

              </button>

            </div>

            {/* SECURITY FOOTER */}

            <p className="auth-security">

              Secure workspace · Powered by TaskFlow

            </p>

          </div>

        </section>

      </div>

    </main>

  )

}

export default App