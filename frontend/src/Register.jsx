
import { useState } from 'react'
import './Register.css'

function FieldIcon({ type }) {
  if (type === 'user') {
    return (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </svg>
    )
  }

  if (type === 'email') {
    return (
      <svg viewBox="0 0 24 24">
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24">
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3" />
    </svg>
  )
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg viewBox="0 0 24 24">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      <path d="m3 3 18 18" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function Register({ onBack }) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')
    setSuccess(false)

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/accounts/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          email,
          password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || 'Registration failed'
        )
      }

      setSuccess(true)
      setMessage('Your account has been created successfully!')

      setUsername('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="register-page">

      <div className="register-decoration decoration-one"></div>
      <div className="register-decoration decoration-two"></div>
      <div className="register-decoration decoration-three"></div>

      <div className="register-card">

        {/* LEFT PANEL */}

        <section className="register-left">

          <div className="register-logo">
            <span className="register-logo-icon">✓</span>
            <span>Task<span>Flow.</span></span>
          </div>

          <div className="register-left-content">

            <div className="register-eyebrow">
              YOUR JOURNEY STARTS HERE
            </div>

            <h1>
              Start achieving
              <br />
              more with <span>TaskFlow.</span>
            </h1>

            <p>
              Create your account and bring all your
              projects, tasks and teamwork together
              in one organized workspace.
            </p>

            <div className="register-benefits">

              <div>
                <span className="benefit-check">✓</span>
                Easy project management
              </div>

              <div>
                <span className="benefit-check">✓</span>
                Smart task tracking
              </div>

              <div>
                <span className="benefit-check">✓</span>
                Better team collaboration
              </div>

            </div>
          </div>

          <div className="register-left-footer">
            © 2026 TaskFlow. All rights reserved.
          </div>

        </section>

        {/* RIGHT PANEL */}

        <section className="register-right">

          <div className="register-form">

            <div className="register-top-icon">✦</div>

            <div className="register-heading">
              <div className="register-label">
                CREATE YOUR ACCOUNT
              </div>

              <h2>Get Started</h2>

              <p>
                Fill in your details to create your account.
              </p>
            </div>

            <form onSubmit={handleRegister}>

              {/* USERNAME */}

              <div className="register-field">
                <label>Username</label>

                <div className="register-input-wrap">
                  <span className="register-input-icon">
                    <FieldIcon type="user" />
                  </span>

                  <input
                    type="text"
                    placeholder="Choose a username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              {/* EMAIL */}

              <div className="register-field">
                <label>Email Address</label>

                <div className="register-input-wrap">
                  <span className="register-input-icon">
                    <FieldIcon type="email" />
                  </span>

                  <input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}

              <div className="register-field">
                <label>Password</label>

                <div className="register-input-wrap">
                  <span className="register-input-icon">
                    <FieldIcon type="lock" />
                  </span>

                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="register-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}

              <div className="register-field">
                <label>Confirm Password</label>

                <div className="register-input-wrap">
                  <span className="register-input-icon">
                    <FieldIcon type="lock" />
                  </span>

                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="register-eye"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label="Toggle confirm password visibility"
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>
              </div>

              {/* SUBMIT */}

              <button
                className="register-submit"
                type="submit"
                disabled={loading || success}
              >
                {loading
                  ? 'Creating Account...'
                  : success
                    ? 'Account Created ✓'
                    : 'Create Account →'}
              </button>

              {message && (
                <div
                  className={`register-message ${
                    success ? 'register-success' : 'register-error'
                  }`}
                  role="status"
                >
                  {message}
                </div>
              )}

              {success && (
                <button
                  type="button"
                  className="register-back-button"
                  onClick={onBack}
                >
                  Go to Login →
                </button>
              )}

            </form>

            <div className="register-login-text">
              Already have an account?{' '}

              <button
                type="button"
                onClick={onBack}
              >
                Sign In
              </button>
            </div>

            <div className="register-security">
              Secure account · Powered by TaskFlow
            </div>

          </div>
        </section>

      </div>

    </main>
  )
}

export default Register
