import { useCallback, useEffect, useState } from 'react'
import './Notifications.css'

const API = '/api/notifications/'

function Notifications({ token, onBack }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  const readResponse = async (response) => {
    const text = await response.text()

    try {
      return text ? JSON.parse(text) : {}
    } catch {
      return {}
    }
  }

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(API, { headers })
      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load notifications.')
      }

      setNotifications(
        Array.isArray(data) ? data : data.results || []
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  const markAsRead = async (notificationId) => {
    setSaving(true)
    setError('')

    try {
      const response = await fetch(
        `${API}${notificationId}/read/`,
        {
          method: 'PATCH',
          headers,
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to update notification.')
      }

      setNotifications(previous =>
        previous.map(item =>
          item.id === notificationId
            ? { ...item, is_read: true }
            : item
        )
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const markAllAsRead = async () => {
    const unread = notifications.filter(item => !item.is_read)

    if (unread.length === 0) return

    setSaving(true)
    setError('')

    try {
      const response = await fetch(`${API}read-all/`, {
        method: 'POST',
        headers,
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to mark all as read.')
      }

      setNotifications(previous =>
        previous.map(item => ({ ...item, is_read: true }))
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const unreadCount = notifications.filter(
    item => !item.is_read
  ).length

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date unavailable'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return 'Date unavailable'

    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getNotificationIcon = (type) => {
    const value = (type || '').toLowerCase()

    if (value.includes('assigned')) return '📌'
    if (value.includes('updated')) return '🔄'
    if (value.includes('comment')) return '💬'

    return '🔔'
  }

  return (
    <div className="notifications-page">
      <div className="notifications-topbar">
        <div>
          {onBack && (
            <button
              className="notifications-back-btn"
              onClick={onBack}
            >
              ← Back to Dashboard
            </button>
          )}

          <p className="notifications-eyebrow">ACTIVITY CENTER</p>
          <h1>Notifications</h1>
          <p className="notifications-subtitle">
            Stay updated with your tasks and team activities.
          </p>
        </div>

        <button
          className="notifications-refresh-btn"
          onClick={loadNotifications}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="notifications-summary">
        <div className="notifications-summary-icon">🔔</div>
        <div>
          <span>Total Notifications</span>
          <h2>{notifications.length}</h2>
        </div>

        <div className="notifications-unread-info">
          <span>Unread</span>
          <strong>{unreadCount}</strong>
        </div>
      </div>

      {error && (
        <div className="notifications-error">
          {error}
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className="notifications-section-header">
        <div>
          <h2>Recent Activity</h2>
          <p>Your latest updates and alerts</p>
        </div>

        <button
          className="notifications-read-all-btn"
          onClick={markAllAsRead}
          disabled={saving || unreadCount === 0}
        >
          ✓ Mark all as read
        </button>
      </div>

      {loading ? (
        <div className="notifications-loading">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="notifications-empty">
          <div className="notifications-empty-icon">🔔</div>
          <h3>No notifications yet</h3>
          <p>
            You are all caught up! New task and team updates will appear here.
          </p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map(notification => (
            <div
              className={`notification-card ${
                notification.is_read ? 'is-read' : 'is-unread'
              }`}
              key={notification.id}
            >
              <div className="notification-icon">
                {getNotificationIcon(notification.notification_type)}
              </div>

              <div className="notification-content">
                <div className="notification-heading">
                  <strong>
                    {notification.notification_type || 'Notification'}
                  </strong>

                  {!notification.is_read && (
                    <span className="notification-new-badge">
                      NEW
                    </span>
                  )}
                </div>

                <p>{notification.message}</p>

                <span className="notification-date">
                  {formatDate(notification.created_at)}
                </span>
              </div>

              {!notification.is_read && (
                <button
                  className="notification-read-btn"
                  onClick={() => markAsRead(notification.id)}
                  disabled={saving}
                >
                  Mark as read
                </button>
              )}

              {notification.is_read && (
                <span className="notification-read-label">
                  ✓ Read
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Notifications