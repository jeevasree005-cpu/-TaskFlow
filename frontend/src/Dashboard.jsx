import { useEffect, useMemo, useRef, useState } from 'react'
import './Dashboard.css'
import Projects from './Projects'
import Tasks from './Tasks'
import Workspaces from './Workspaces'
import Notifications from './Notifications'

function Dashboard({ token, onLogout }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [retryKey, setRetryKey] = useState(0)
  const [activePage, setActivePage] = useState('dashboard')

  const [notifications, setNotifications] = useState([])
  const [notificationLoading, setNotificationLoading] = useState(false)
  const [notificationError, setNotificationError] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)

  const notificationRef = useRef(null)

  // Close notification when clicking outside
  useEffect(() => {
    if (!showNotifications) return

    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowNotifications(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [showNotifications])

  // Fetch dashboard data
  useEffect(() => {
    const controller = new AbortController()

    const fetchDashboard = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await fetch('/api/dashboard/', {
          headers: {
            Authorization: `Bearer ${token}`
          },
          signal: controller.signal
        })

        const raw = await response.text()
        let result

        try {
          result = raw ? JSON.parse(raw) : {}
        } catch {
          throw new Error('Server returned an invalid response.')
        }

        if (!response.ok) {
          throw new Error(
            result.detail ||
            result.error ||
            'Unable to load dashboard.'
          )
        }

        setData(result)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchDashboard()

    return () => controller.abort()
  }, [token, retryKey])

  // Fetch notifications
  const loadNotifications = async () => {
    setNotificationLoading(true)
    setNotificationError('')

    try {
      const response = await fetch('/api/notifications/', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const raw = await response.text()
      let result

      try {
        result = raw ? JSON.parse(raw) : []
      } catch {
        throw new Error('Invalid notification response.')
      }

      if (!response.ok) {
        throw new Error(
          result.detail || 'Unable to load notifications.'
        )
      }

      setNotifications(
        Array.isArray(result) ? result : result.results || []
      )
    } catch (err) {
      setNotificationError(err.message)
    } finally {
      setNotificationLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      loadNotifications()
    }
  }, [token])

  const unreadCount = notifications.filter(
    notification => !notification.is_read
  ).length

  // Mark single notification as read
  const markAsRead = async (id) => {
    try {
      const response = await fetch(
        `/api/notifications/${id}/read/`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Unable to mark notification as read.')
      }

      setNotifications(previous =>
        previous.map(item =>
          item.id === id
            ? { ...item, is_read: true }
            : item
        )
      )
    } catch (err) {
      alert(err.message)
    }
  }

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const response = await fetch(
        '/api/notifications/read-all/',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Unable to mark all notifications as read.')
      }

      setNotifications(previous =>
        previous.map(item => ({
          ...item,
          is_read: true
        }))
      )
    } catch (err) {
      alert(err.message)
    }
  }

  const formatDate = (date) => {
    if (!date) return ''

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatDueDate = (date) => {
    if (!date) return 'No due date'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  // Normalize task status data
  const statusRows = useMemo(() => {
    if (!Array.isArray(data?.tasks_by_status)) return []

    const statusOrder = ['To Do', 'In Progress', 'Completed']

    const normalizedRows = data.tasks_by_status.map(item => {
      const rawStatus = String(item.status || 'Other')

      const normalized = rawStatus
        .toLowerCase()
        .replace(/[_-]/g, ' ')
        .trim()

      let label = rawStatus
      let color = 'other'

      if (normalized === 'todo' || normalized === 'to do') {
        label = 'To Do'
        color = 'todo'
      } else if (
        normalized === 'in progress' ||
        normalized === 'inprogress'
      ) {
        label = 'In Progress'
        color = 'progress'
      } else if (
        normalized === 'completed' ||
        normalized === 'done'
      ) {
        label = 'Completed'
        color = 'completed'
      }

      return {
        label,
        color,
        count: Number(item.count) || 0
      }
    })

    return normalizedRows.sort(
      (a, b) =>
        statusOrder.indexOf(a.label) -
        statusOrder.indexOf(b.label)
    )
  }, [data])

  // Normalize priority data
  const priorityRows = useMemo(() => {
    const priorities = ['Low', 'Medium', 'High']

    const source = Array.isArray(data?.tasks_by_priority)
      ? data.tasks_by_priority
      : []

    return priorities.map(priority => {
      const found = source.find(
        item =>
          String(item.priority || '').toLowerCase() ===
          priority.toLowerCase()
      )

      return {
        label: priority,
        count: Number(found?.count) || 0,
        color: priority.toLowerCase()
      }
    })
  }, [data])

  const totalTasks = Number(data?.total_tasks) || 0

  const statusTotal = statusRows.reduce(
    (sum, item) => sum + item.count,
    0
  )

  const statusChartRows = statusRows.filter(
    item => item.count > 0
  )

  const statusColors = {
    todo: '#f59e0b',
    progress: '#6366f1',
    completed: '#10b981',
    other: '#94a3b8'
  }

  let currentAngle = 0

  const donutGradient = statusChartRows.length
    ? `conic-gradient(${statusChartRows.map(item => {
        const percentage = statusTotal > 0
          ? (item.count / statusTotal) * 100
          : 0

        const start = currentAngle
        currentAngle += percentage

        return `${statusColors[item.color] || statusColors.other} ${start}% ${currentAngle}%`
      }).join(', ')})`
    : 'conic-gradient(#e5e7eb 0% 100%)'

  // Dashboard overview cards
  const cards = [
    {
      title: 'Total Projects',
      value: data?.total_projects,
      icon: '▦',
      color: 'purple',
      description: 'Projects in your workspace'
    },
    {
      title: 'Active Projects',
      value: data?.active_projects,
      icon: '◷',
      color: 'blue',
      description: 'Projects currently active'
    },
    {
      title: 'Completed Projects',
      value: data?.completed_projects,
      icon: '✓',
      color: 'green',
      description: 'Projects fully completed'
    },
    {
      title: 'Total Tasks',
      value: data?.total_tasks,
      icon: '☷',
      color: 'orange',
      description: 'Tasks across your projects'
    },
    {
      title: 'Assigned Tasks',
      value: data?.assigned_tasks,
      icon: '♙',
      color: 'pink',
      description: 'Tasks assigned to you'
    },
    {
      title: 'Overdue Tasks',
      value: data?.overdue_tasks_count,
      icon: '!',
      color: 'red',
      description: 'Tasks past their due date'
    }
  ]

  const projectProgress = Array.isArray(data?.project_progress)
    ? data.project_progress
    : []

  const overdueTasks = Array.isArray(data?.overdue_tasks)
    ? data.overdue_tasks
    : []

  const teamOverview = Array.isArray(data?.team_overview)
    ? data.team_overview
    : []

  // Loading screen
  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loader"></div>
        <h3>Loading TaskFlow...</h3>
        <p>Preparing your workspace</p>
      </div>
    )
  }

  // API error screen
  if (error) {
    return (
      <div className="dashboard-error">
        <div className="error-icon">!</div>

        <h2>Unable to load dashboard</h2>
        <p>{error}</p>

        <button onClick={() => setRetryKey(key => key + 1)}>
          Try Again
        </button>

        <button
          className="error-logout"
          onClick={onLogout}
        >
          Back to Login
        </button>
      </div>
    )
  }

  // Projects page
  if (activePage === 'projects') {
    return (
      <Projects
        token={token}
        onBack={() => setActivePage('dashboard')}
      />
    )
  }

  // Tasks page
  if (activePage === 'tasks') {
    return (
      <Tasks
        token={token}
        onBack={() => setActivePage('dashboard')}
      />
    )
  }

  // Workspaces page
  if (activePage === 'workspaces') {
    return (
      <Workspaces
        token={token}
        onBack={() => setActivePage('dashboard')}
      />
    )
  }

  // Notifications page
  if (activePage === 'notifications') {
    return (
      <Notifications
        token={token}
        onBack={() => setActivePage('dashboard')}
      />
    )
  }

  return (
    <div className="dashboard-page">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">

        <div className="dashboard-logo">
          <span className="dashboard-logo-icon">✓</span>
          <span>Task<span>Flow.</span></span>
        </div>

        <div className="sidebar-label">
          WORKSPACE
        </div>

        <nav className="dashboard-nav">

          <button
            type="button"
            className={`nav-item nav-item-button ${
              activePage === 'workspaces' ? 'active' : ''
            }`}
            onClick={() => {
              setShowNotifications(false)
              setActivePage('workspaces')
            }}
          >
            <span>▦</span>
            Workspaces
          </button>

          <button
            type="button"
            className={`nav-item nav-item-button ${
              activePage === 'tasks' ? 'active' : ''
            }`}
            onClick={() => {
              setShowNotifications(false)
              setActivePage('tasks')
            }}
          >
            <span>▤</span>
            My Tasks
          </button>

          <button
            type="button"
            className={`nav-item nav-item-button ${
              activePage === 'projects' ? 'active' : ''
            }`}
            onClick={() => {
              setShowNotifications(false)
              setActivePage('projects')
            }}
          >
            <span>▧</span>
            Projects
          </button>

          <button
            type="button"
            className={`nav-item nav-item-button ${
              activePage === 'notifications' ? 'active' : ''
            }`}
            onClick={() => {
              setShowNotifications(false)
              setActivePage('notifications')
            }}
          >
            <span>♧</span>
            Notifications

            {unreadCount > 0 && (
              <span className="nav-notification-count">
                {unreadCount}
              </span>
            )}
          </button>

        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-workspace">

            <div className="workspace-avatar">
              TF
            </div>

            <div>
              <strong>TaskFlow Workspace</strong>
              <small>Management System</small>
            </div>

          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>

            <div className="dashboard-date-label">
              YOUR WORKSPACE
            </div>

            <h1>Dashboard</h1>

            <p>
              Welcome back! Here's your project overview.
            </p>

          </div>

          <div className="dashboard-header-actions">

            {/* NOTIFICATION BELL */}
            <div
              className="notification-bell-wrapper"
              ref={notificationRef}
            >

              <button
                type="button"
                className="notification-bell-button"
                onClick={() => {
                  const nextState = !showNotifications

                  setShowNotifications(nextState)

                  if (nextState) {
                    loadNotifications()
                  }
                }}
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={showNotifications}
              >
                ♧

                {unreadCount > 0 && (
                  <span className="notification-bell-count">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}

              </button>

              {/* NOTIFICATION DROPDOWN */}
              {showNotifications && (
                <div className="notification-dropdown">

                  <div className="notification-dropdown-header">

                    <div>
                      <strong>Notifications</strong>
                      <p>{unreadCount} unread updates</p>
                    </div>

                    <button
                      type="button"
                      className="notification-close"
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      ×
                    </button>

                  </div>

                  {unreadCount > 0 && (
                    <div className="notification-mark-all">

                      <button
                        type="button"
                        onClick={markAllAsRead}
                      >
                        Mark all as read
                      </button>

                    </div>
                  )}

                  <div className="notification-dropdown-list">

                    {notificationLoading ? (

                      <p className="notification-message">
                        Loading notifications...
                      </p>

                    ) : notificationError ? (

                      <div className="notification-message notification-error">

                        {notificationError}

                        <button
                          type="button"
                          onClick={loadNotifications}
                        >
                          Retry
                        </button>

                      </div>

                    ) : notifications.length === 0 ? (

                      <div className="notification-empty">

                        <div>♧</div>

                        <strong>No notifications yet</strong>

                        <p>
                          Your updates will appear here.
                        </p>

                      </div>

                    ) : (

                      notifications.map(notification => (

                        <div
                          key={notification.id}
                          className={`notification-item ${
                            notification.is_read ? '' : 'unread'
                          }`}
                        >

                          <div className="notification-item-icon">
                            ♧
                          </div>

                          <div className="notification-item-content">

                            <strong>
                              {notification.notification_type}
                            </strong>

                            <p>
                              {notification.message}
                            </p>

                            {notification.task_title && (
                              <small className="notification-task-title">
                                Task: {notification.task_title}
                              </small>
                            )}

                            <small className="notification-date">
                              {formatDate(notification.created_at)}
                            </small>

                            {!notification.is_read && (

                              <button
                                type="button"
                                className="notification-read-button"
                                onClick={() => markAsRead(notification.id)}
                              >
                                Mark as read
                              </button>

                            )}

                          </div>

                          {!notification.is_read && (
                            <span className="notification-unread-dot"></span>
                          )}

                        </div>

                      ))

                    )}

                  </div>

                </div>
              )}

            </div>

            <div className="profile-avatar">
              TF
            </div>

            <button
              className="dashboard-logout"
              onClick={() => {
                setShowNotifications(false)
                onLogout()
              }}
            >
              ↪ <span>Logout</span>
            </button>

          </div>

        </header>

        {/* OVERVIEW CARDS */}
        <section className="dashboard-overview">

          <div className="section-heading">

            <div>
              <h2>Project Overview</h2>
              <p>Track your workspace performance</p>
            </div>

            <button
              className="refresh-button"
              onClick={() => {
                setShowNotifications(false)
                setRetryKey(key => key + 1)
                loadNotifications()
              }}
            >
              ↻ Refresh
            </button>

          </div>

          <div className="dashboard-cards">

            {cards.map(card => (

              <article
                className="dashboard-card"
                key={card.title}
              >

                <div className="dashboard-card-top">

                  <span>{card.title}</span>

                  <div className={`card-icon ${card.color}`}>
                    {card.icon}
                  </div>

                </div>

                <h3>
                  {Number(card.value) || 0}
                </h3>

                <p>{card.description}</p>

              </article>

            ))}

          </div>

        </section>

        {/* TASK ANALYTICS */}
        <section className="advanced-dashboard-grid">

          {/* TASK STATUS DONUT CHART */}
          <div className="dashboard-panel chart-panel">

            <div className="panel-heading">

              <div>
                <h2>Task Status</h2>
                <p>Overall task distribution</p>
              </div>

              <span className="panel-symbol">
                ◉
              </span>

            </div>

            <div className="donut-chart-layout">

              <div
                className="donut-chart"
                style={{
                  background: donutGradient
                }}
              >

                <div className="donut-chart-center">

                  <strong>{totalTasks}</strong>

                  <span>Total Tasks</span>

                </div>

              </div>

              <div className="chart-legend">

                {statusRows.map(item => (

                  <div
                    className="chart-legend-item"
                    key={item.label}
                  >

                    <div className="chart-legend-label">

                      <span
                        className={`status-dot ${item.color}`}
                      ></span>

                      <span>{item.label}</span>

                    </div>

                    <strong>{item.count}</strong>

                  </div>

                ))}

                {statusRows.length === 0 && (

                  <p className="chart-empty-text">
                    No task data available.
                  </p>

                )}

              </div>

            </div>

          </div>

          {/* PRIORITY CHART */}
          <div className="dashboard-panel chart-panel">

            <div className="panel-heading">

              <div>
                <h2>Priority Distribution</h2>
                <p>Tasks grouped by priority</p>
              </div>

              <span className="panel-symbol">
                ▥
              </span>

            </div>

            <div className="priority-chart">

              {priorityRows.map(item => {

                const percentage = totalTasks > 0
                  ? Math.min(
                      100,
                      Math.round(item.count / totalTasks * 100)
                    )
                  : 0

                return (

                  <div
                    className="priority-item"
                    key={item.label}
                  >

                    <div className="priority-info">

                      <span
                        className={`priority-dot ${item.color}`}
                      ></span>

                      <strong>{item.label}</strong>

                      <span className="priority-count">
                        {item.count} tasks
                      </span>

                    </div>

                    <div className="priority-track">

                      <div
                        className={`priority-fill ${item.color}`}
                        style={{
                          width: `${percentage}%`
                        }}
                      ></div>

                    </div>

                    <small>{percentage}%</small>

                  </div>

                )
              })}

            </div>

          </div>

        </section>

        {/* PROJECT PROGRESS */}
        <section className="dashboard-panel project-progress-panel">

          <div className="panel-heading">

            <div>

              <h2>Project Progress</h2>

              <p>
                Completion percentage for each project
              </p>

            </div>

            <span className="panel-symbol">
              ▧
            </span>

          </div>

          {projectProgress.length > 0 ? (

            <div className="project-progress-list">

              {projectProgress.map(project => {

                const progress = Math.min(
                  100,
                  Math.max(
                    0,
                    Number(project.progress) || 0
                  )
                )

                return (

                  <div
                    className="project-progress-item"
                    key={project.project_id}
                  >

                    <div className="project-progress-info">

                      <div>

                        <strong>
                          {project.project_name}
                        </strong>

                        <small>
                          {project.completed_tasks} of {project.total_tasks} tasks completed
                        </small>

                      </div>

                      <strong className="project-progress-percent">
                        {progress}%
                      </strong>

                    </div>

                    <div className="project-progress-track">

                      <div
                        className="project-progress-fill"
                        style={{
                          width: `${progress}%`
                        }}
                      ></div>

                    </div>

                  </div>

                )
              })}

            </div>

          ) : (

            <div className="empty-state">

              <div>▧</div>

              <strong>
                No project progress available
              </strong>

              <p>
                Create projects and tasks to track progress.
              </p>

            </div>

          )}

        </section>

        {/* OVERDUE TASKS AND TEAM OVERVIEW */}
        <section className="advanced-dashboard-grid">

          {/* OVERDUE TASKS */}
          <div className="dashboard-panel overdue-panel">

            <div className="panel-heading">

              <div>

                <h2>Overdue Tasks</h2>

                <p>
                  Tasks that have passed their due date
                </p>

              </div>

              <span className="panel-symbol overdue-symbol">
                !
              </span>

            </div>

            {overdueTasks.length > 0 ? (

              <div className="overdue-task-list">

                {overdueTasks.map(task => (

                  <div
                    className="overdue-task-item"
                    key={task.id}
                  >

                    <div className="overdue-task-main">

                      <strong>{task.title}</strong>

                      <small>
                        {task.project__name || 'No project'}
                      </small>

                      <small>
                        Assigned to: {task.assigned_to__username || 'Unassigned'}
                      </small>

                    </div>

                    <div className="overdue-task-meta">

                      <span
                        className={`priority-badge ${String(
                          task.priority || ''
                        ).toLowerCase()}`}
                      >
                        {task.priority || 'Normal'}
                      </span>

                      <small>
                        Due: {formatDueDate(task.due_date)}
                      </small>

                    </div>

                  </div>

                ))}

              </div>

            ) : (

              <div className="empty-state">

                <div>✓</div>

                <strong>No overdue tasks</strong>

                <p>
                  Great! All your tasks are on schedule.
                </p>

              </div>

            )}

          </div>

          {/* TEAM OVERVIEW */}
          <div className="dashboard-panel team-panel">

            <div className="panel-heading">

              <div>

                <h2>Team Overview</h2>

                <p>
                  Task distribution among team members
                </p>

              </div>

              <span className="panel-symbol">
                ♙
              </span>

            </div>

            {teamOverview.length > 0 ? (

              <div className="team-overview-list">

                {teamOverview.map(member => {

                  const memberName =
                    member.assigned_to__username || 'Unknown'

                  const completed =
                    Number(member.completed_tasks) || 0

                  const inProgress =
                    Number(member.in_progress_tasks) || 0

                  const todo =
                    Number(member.todo_tasks) || 0

                  const total =
                    Number(member.total_tasks) || 0

                  return (

                    <div
                      className="team-member-item"
                      key={member.assigned_to_id}
                    >

                      <div className="team-member-header">

                        <div className="team-member-profile">

                          <div className="team-member-avatar">

                            {memberName.charAt(0).toUpperCase()}

                          </div>

                          <div>

                            <strong>{memberName}</strong>

                            <small>
                              {total} assigned tasks
                            </small>

                          </div>

                        </div>

                        <strong className="team-member-total">
                          {total}
                        </strong>

                      </div>

                      <div className="team-task-breakdown">

                        <span className="team-completed">
                          {completed} Completed
                        </span>

                        <span className="team-inprogress">
                          {inProgress} In Progress
                        </span>

                        <span className="team-todo">
                          {todo} To Do
                        </span>

                      </div>

                    </div>

                  )
                })}

              </div>

            ) : (

              <div className="empty-state">

                <div>♙</div>

                <strong>
                  No team assignments yet
                </strong>

                <p>
                  Assign tasks to team members to see the overview.
                </p>

              </div>

            )}

          </div>

        </section>

        {/* NOTIFICATION SUMMARY */}
        <section className="dashboard-panel notification-panel">

          <div className="panel-heading">

            <div>

              <h2>Notifications</h2>

              <p>Your workspace updates</p>

            </div>

            <span className="notification-icon">
              ♧
            </span>

          </div>

          <div className="notification-number">
            {unreadCount}
          </div>

          <strong>
            Unread notifications
          </strong>

          <p className="notification-description">

            You have {unreadCount} unread updates in your workspace.

          </p>

          <div className="notification-total">

            <span>Total notifications</span>

            <strong>
              {notifications.length}
            </strong>

          </div>

          <button
            type="button"
            onClick={() => {
              setShowNotifications(false)
              setActivePage('notifications')
            }}
            className="view-notifications-button"
          >
            View Notifications
          </button>

        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">

          <span>
            © 2026 TaskFlow
          </span>

          <span>
            Plan better. Work smarter. Achieve more.
          </span>

        </footer>

      </main>

    </div>
  )
}

export default Dashboard