import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef
} from 'react'

import './Tasks.css'

const API = '/api'

const STATUS_OPTIONS = [
  {
    value: 'To Do',
    title: 'To Do',
    description: 'Tasks waiting to start'
  },
  {
    value: 'In Progress',
    title: 'In Progress',
    description: 'Currently being worked on'
  },
  {
    value: 'Completed',
    title: 'Completed',
    description: 'Finished tasks'
  }
]

const PRIORITIES = ['Low', 'Medium', 'High']

const emptyForm = {
  title: '',
  description: '',
  project: '',
  assigned_to: '',
  status: 'To Do',
  priority: 'Medium',
  due_date: '',
  labels: ''
}

function Tasks({ token, onBack }) {

  // =========================================
  // STATES
  // =========================================

  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [filterPriority, setFilterPriority] = useState('All')
  const [filterProject, setFilterProject] = useState('All')

  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const [commentsTask, setCommentsTask] = useState(null)
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [commentSaving, setCommentSaving] = useState(false)

  // =========================================
  // DRAG AND DROP STATES
  // =========================================

  const [draggedTask, setDraggedTask] = useState(null)

  const [dragOverColumn, setDragOverColumn] = useState('')

  const [updatingTaskIds, setUpdatingTaskIds] = useState([])

  const dragRef = useRef(null)

  const ghostRef = useRef(null)

  const cleanupRef = useRef(null)

  const updatingRef = useRef(new Set())

  // =========================================
  // AUTHENTICATION
  // =========================================

  const accessToken =
    token ||
    localStorage.getItem('access_token') ||
    localStorage.getItem('access') ||
    localStorage.getItem('token')

  const headers = useMemo(() => ({
    'Content-Type': 'application/json',
    ...(accessToken
      ? { Authorization: `Bearer ${accessToken}` }
      : {})
  }), [accessToken])

  // =========================================
  // API REQUEST
  // =========================================

  const request = useCallback(async (url, options = {}) => {

    const response = await fetch(`${API}${url}`, {

      ...options,

      headers: {
        ...headers,
        ...options.headers
      }

    })

    if (response.status === 204) {
      return null
    }

    const data = await response.json().catch(() => null)

    if (!response.ok) {

      const message =
        data?.detail ||
        data?.error ||
        (data
          ? Object.values(data).flat().join(' ')
          : '') ||
        `Request failed: ${response.status}`

      throw new Error(message)

    }

    if (data === null) {
      throw new Error('Invalid API response.')
    }

    return data

  }, [headers])

  // =========================================
  // LOAD DATA
  // =========================================

  const loadData = useCallback(async () => {

    setLoading(true)
    setError('')

    try {

      const [taskData, projectData, userData] =
        await Promise.all([

          request('/tasks/'),

          request('/projects/'),

          request('/accounts/users/').catch(() => [])

        ])

      setTasks(
        Array.isArray(taskData)
          ? taskData
          : taskData?.results || []
      )

      setProjects(
        Array.isArray(projectData)
          ? projectData
          : projectData?.results || []
      )

      setUsers(
        Array.isArray(userData)
          ? userData
          : userData?.results || []
      )

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }

  }, [request])

  useEffect(() => {

    loadData()

  }, [loadData])

  // =========================================
  // SEARCH AND FILTER
  // =========================================

  const filteredTasks = useMemo(() => {

    const searchText = search.trim().toLowerCase()

    return tasks.filter(task => {

      const searchableText = [
        task.title,
        task.description,
        task.project_name,
        task.assigned_username
      ].filter(Boolean).join(' ').toLowerCase()

      const matchesSearch =
        searchableText.includes(searchText)

      const matchesPriority =
        filterPriority === 'All' ||
        task.priority === filterPriority

      const matchesProject =
        filterProject === 'All' ||
        String(task.project) === String(filterProject)

      return (
        matchesSearch &&
        matchesPriority &&
        matchesProject
      )

    })

  }, [tasks, search, filterPriority, filterProject])

  // =========================================
  // GET TASKS BY STATUS
  // =========================================

  const getTasksByStatus = status => {

    return filteredTasks.filter(
      task => task.status === status
    )

  }

  // =========================================
  // PROJECT NAME
  // =========================================

  const getProjectName = task => {

    return (
      task.project_name ||

      projects.find(
        project =>
          String(project.id) === String(task.project)
      )?.name ||

      'No project'
    )

  }

  // =========================================
  // ASSIGNED USER
  // =========================================

  const getUserName = task => {

    return (
      task.assigned_username ||

      users.find(
        user =>
          String(user.id) === String(task.assigned_to)
      )?.username ||

      'Unassigned'
    )

  }

  // =========================================
  // CREATE TASK
  // =========================================

  const openCreateModal = () => {

    setEditingTask(null)

    setForm({ ...emptyForm })

    setError('')

    setShowModal(true)

  }

  // =========================================
  // EDIT TASK
  // =========================================

  const openEditModal = task => {

    setEditingTask(task)

    setForm({

      title: task.title || '',

      description: task.description || '',

      project: task.project || '',

      assigned_to: task.assigned_to || '',

      status: task.status || 'To Do',

      priority: task.priority || 'Medium',

      due_date: task.due_date || '',

      labels: Array.isArray(task.labels)
        ? task.labels.join(', ')
        : task.labels || ''

    })

    setError('')

    setShowModal(true)

  }

  // =========================================
  // CLOSE MODAL
  // =========================================

  const closeModal = () => {

    setShowModal(false)

    setEditingTask(null)

    setForm({ ...emptyForm })

  }

  // =========================================
  // FORM CHANGE
  // =========================================

  const handleFormChange = event => {

    const { name, value } = event.target

    setForm(previous => ({

      ...previous,

      [name]: value

    }))

  }

  // =========================================
  // SAVE TASK
  // =========================================

  const handleSaveTask = async event => {

    event.preventDefault()

    if (!form.title.trim()) {

      setError('Please enter a task title.')

      return

    }

    if (!form.project) {

      setError('Please select a project.')

      return

    }

    const payload = {

      title: form.title.trim(),

      description: form.description,

      project: Number(form.project),

      assigned_to: form.assigned_to
        ? Number(form.assigned_to)
        : null,

      status: form.status,

      priority: form.priority,

      due_date: form.due_date || null,

      labels: form.labels
        .split(',')
        .map(label => label.trim())
        .filter(Boolean)

    }

    setSaving(true)

    setError('')

    try {

      if (editingTask) {

        await request(
          `/tasks/${editingTask.id}/`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload)
          }
        )

        setSuccess('Task updated successfully.')

      } else {

        await request('/tasks/', {

          method: 'POST',

          body: JSON.stringify(payload)

        })

        setSuccess('Task created successfully.')

      }

      closeModal()

      await loadData()

    } catch (err) {

      setError(err.message)

    } finally {

      setSaving(false)

    }

  }

  // =========================================
  // DELETE TASK
  // =========================================

  const handleDeleteTask = async task => {

    const confirmed = window.confirm(
      `Delete "${task.title}"?`
    )

    if (!confirmed) return

    try {

      await request(`/tasks/${task.id}/`, {

        method: 'DELETE'

      })

      setTasks(previous =>
        previous.filter(
          item => item.id !== task.id
        )
      )

      setSuccess('Task deleted successfully.')

    } catch (err) {

      setError(err.message)

    }

  }

  // =========================================
  // UPDATE TASK STATUS
  // =========================================

  const updateTaskStatus = async (task, status) => {

    if (!task || task.status === status) return

    if (updatingRef.current.has(task.id)) return

    const oldStatus = task.status

    updatingRef.current.add(task.id)

    setUpdatingTaskIds(previous => [

      ...previous,

      task.id

    ])

    setError('')

    // Immediately move the card in the UI

    setTasks(previous =>
      previous.map(item =>
        item.id === task.id
          ? { ...item, status }
          : item
      )
    )

    try {

      // Save new status to Django database

      const updated = await request(
        `/tasks/${task.id}/`,
        {

          method: 'PATCH',

          body: JSON.stringify({
            status: status
          })

        }
      )

      if (updated) {

        setTasks(previous =>
          previous.map(item =>
            item.id === task.id
              ? { ...item, ...updated }
              : item
          )
        )

      }

      setSuccess(`Task moved to ${status}.`)

    } catch (err) {

      // Restore previous status if API fails

      setTasks(previous =>
        previous.map(item =>
          item.id === task.id
            ? { ...item, status: oldStatus }
            : item
        )
      )

      setError(
        `Unable to move task: ${err.message}`
      )

    } finally {

      updatingRef.current.delete(task.id)

      setUpdatingTaskIds(previous =>
        previous.filter(
          id => id !== task.id
        )
      )

    }

  }

  // =========================================
  // REMOVE DRAG PREVIEW
  // =========================================

  const removeDragPreview = () => {

    if (ghostRef.current) {

      ghostRef.current.remove()

      ghostRef.current = null

    }

  }

  // =========================================
  // CUSTOM POINTER DRAG AND DROP
  // =========================================

  const handlePointerDown = (event, task) => {

    // Only left mouse button

    if (event.button !== 0) return

    if (!event.isPrimary) return

    if (dragRef.current) return

    if (updatingRef.current.has(task.id)) return

    // Do not drag while clicking buttons or inputs

    if (
      event.target.closest(
        'button, select, input, textarea, a, label'
      )
    ) {
      return
    }

    const card = event.currentTarget

    const rect = card.getBoundingClientRect()

    const pointerId = event.pointerId

    const startX = event.clientX

    const startY = event.clientY

    const offsetX = startX - rect.left

    const offsetY = startY - rect.top

    const oldCursor = document.body.style.cursor

    const oldUserSelect = document.body.style.userSelect

    dragRef.current = {

      task,

      card,

      pointerId,

      startX,

      startY,

      offsetX,

      offsetY,

      started: false

    }

    // =====================================
    // POINTER MOVE
    // =====================================

    const handlePointerMove = moveEvent => {

      const drag = dragRef.current

      if (!drag) return

      if (moveEvent.pointerId !== pointerId) return

      const distanceX =
        Math.abs(moveEvent.clientX - startX)

      const distanceY =
        Math.abs(moveEvent.clientY - startY)

      // Avoid accidental dragging on click

      if (
        !drag.started &&
        distanceX < 5 &&
        distanceY < 5
      ) {
        return
      }

      if (moveEvent.cancelable) {

        moveEvent.preventDefault()

      }

      // =====================================
      // CREATE FLOATING TASK CARD
      // =====================================

      if (!drag.started) {

        drag.started = true

        const ghost = card.cloneNode(true)

        ghost.classList.remove(
          'task-card-dragging',
          'task-card-updating'
        )

        ghost.classList.add('task-floating-card')

        ghost.setAttribute('aria-hidden', 'true')

        ghost.removeAttribute('draggable')

        ghost.querySelectorAll('[id]').forEach(element => {

          element.removeAttribute('id')

        })

        ghost.removeAttribute('id')

        Object.assign(ghost.style, {

          position: 'fixed',

          left: `${rect.left}px`,

          top: `${rect.top}px`,

          width: `${rect.width}px`,

          height: `${rect.height}px`,

          margin: '0',

          zIndex: '999999',

          pointerEvents: 'none',

          opacity: '1',

          background: '#ffffff',

          border: '2px solid #7659e8',

          borderRadius: '15px',

          boxShadow:
            '0 20px 45px rgba(118, 89, 232, 0.35)',

          transform: 'rotate(2deg)',

          transition: 'none',

          animation: 'none',

          boxSizing: 'border-box',

          fontFamily: '"Segoe UI", sans-serif'

        })

        document.body.appendChild(ghost)

        ghostRef.current = ghost

        document.body.style.cursor = 'grabbing'

        document.body.style.userSelect = 'none'

        setDraggedTask(task)

      }

      // =====================================
      // FOLLOW MOUSE CURSOR
      // =====================================

      if (ghostRef.current) {

        ghostRef.current.style.left =
          `${moveEvent.clientX - offsetX}px`

        ghostRef.current.style.top =
          `${moveEvent.clientY - offsetY}px`

      }

      // =====================================
      // FIND TARGET COLUMN
      // =====================================

      const targetElement =
        document.elementFromPoint(

          moveEvent.clientX,

          moveEvent.clientY

        )

      const targetColumn =
        targetElement?.closest(
          '.task-column[data-status]'
        )

      const targetStatus =
        targetColumn?.dataset.status || ''

      setDragOverColumn(targetStatus)

    }

    // =====================================
    // CLEANUP
    // =====================================

    const cleanup = () => {

      window.removeEventListener(
        'pointermove',
        handlePointerMove
      )

      window.removeEventListener(
        'pointerup',
        handlePointerUp
      )

      window.removeEventListener(
        'pointercancel',
        handlePointerCancel
      )

      window.removeEventListener(
        'keydown',
        handleKeyDown
      )

      window.removeEventListener(
        'blur',
        handlePointerCancel
      )

      removeDragPreview()

      document.body.style.cursor = oldCursor

      document.body.style.userSelect = oldUserSelect

      dragRef.current = null

      cleanupRef.current = null

      setDraggedTask(null)

      setDragOverColumn('')

    }

    // =====================================
    // POINTER UP - DROP TASK
    // =====================================

    const handlePointerUp = upEvent => {

      const drag = dragRef.current

      if (!drag) return

      if (upEvent.pointerId !== pointerId) return

      const wasDragging = drag.started

      const targetElement =
        document.elementFromPoint(

          upEvent.clientX,

          upEvent.clientY

        )

      const targetColumn =
        targetElement?.closest(
          '.task-column[data-status]'
        )

      const newStatus =
        targetColumn?.dataset.status || ''

      const selectedTask = drag.task

      cleanup()

      if (!wasDragging) return

      if (!newStatus) return

      if (
        !STATUS_OPTIONS.some(
          option => option.value === newStatus
        )
      ) {
        return
      }

      // Move task to selected column

      if (selectedTask.status !== newStatus) {

        updateTaskStatus(
          selectedTask,
          newStatus
        )

      }

    }

    // =====================================
    // CANCEL DRAG
    // =====================================

    const handlePointerCancel = cancelEvent => {

      if (
        cancelEvent.type === 'pointercancel' &&
        cancelEvent.pointerId !== pointerId
      ) {
        return
      }

      cleanup()

    }

    const handleKeyDown = keyEvent => {

      if (keyEvent.key === 'Escape') {

        cleanup()

      }

    }

    // =====================================
    // REGISTER POINTER EVENTS
    // =====================================

    cleanupRef.current = cleanup

    window.addEventListener(

      'pointermove',

      handlePointerMove,

      { passive: false }

    )

    window.addEventListener(

      'pointerup',

      handlePointerUp

    )

    window.addEventListener(

      'pointercancel',

      handlePointerCancel

    )

    window.addEventListener(

      'keydown',

      handleKeyDown

    )

    window.addEventListener(

      'blur',

      handlePointerCancel

    )

  }

  // =========================================
  // CLEANUP ON PAGE EXIT
  // =========================================

  useEffect(() => {

    return () => {

      if (cleanupRef.current) {

        cleanupRef.current()

      }

    }

  }, [])

  // =========================================
  // LOAD COMMENTS
  // =========================================

  const loadComments = async task => {

    setCommentsTask(task)

    setComments([])

    setCommentText('')

    setCommentsLoading(true)

    setError('')

    try {

      const data = await request(
        `/tasks/${task.id}/comments/`
      )

      setComments(
        Array.isArray(data)
          ? data
          : data?.results || []
      )

    } catch (err) {

      setError(err.message)

    } finally {

      setCommentsLoading(false)

    }

  }

  // =========================================
  // ADD COMMENT
  // =========================================

  const handleAddComment = async event => {

    event.preventDefault()

    if (!commentText.trim() || !commentsTask) {

      return

    }

    setCommentSaving(true)

    setError('')

    try {

      const newComment = await request(

        `/tasks/${commentsTask.id}/comments/`,

        {

          method: 'POST',

          body: JSON.stringify({

            comment: commentText.trim()

          })

        }

      )

      setComments(previous => [

        ...previous,

        newComment

      ])

      setCommentText('')

    } catch (err) {

      setError(err.message)

    } finally {

      setCommentSaving(false)

    }

  }

  // =========================================
  // USER INITIALS
  // =========================================

  const getInitials = name => {

    if (!name || name === 'Unassigned') {

      return '?'

    }

    return name

      .trim()

      .split(/\s+/)

      .map(part => part[0])

      .join('')

      .slice(0, 2)

      .toUpperCase()

  }

  // =========================================
  // OVERDUE CHECK
  // =========================================

  const isOverdue = task => {

    if (
      !task.due_date ||
      task.status === 'Completed'
    ) {

      return false

    }

    const today = new Date()

    today.setHours(0, 0, 0, 0)

    const dueDate = new Date(
      `${task.due_date.slice(0, 10)}T00:00:00`
    )

    return dueDate < today

  }

  // =========================================
  // DATE FORMAT
  // =========================================

  const formatDate = date => {

    if (!date) return 'No due date'

    return new Date(
      `${date.slice(0, 10)}T00:00:00`
    ).toLocaleDateString('en-IN', {

      day: 'numeric',

      month: 'short',

      year: 'numeric'

    })

  }

  // =========================================
  // STATISTICS
  // =========================================

  const totalTasks = tasks.length

  const todoTasks = tasks.filter(
    task => task.status === 'To Do'
  ).length

  const inProgressTasks = tasks.filter(
    task => task.status === 'In Progress'
  ).length

  const completedTasks = tasks.filter(
    task => task.status === 'Completed'
  ).length

  // =========================================
  // MAIN USER INTERFACE
  // =========================================

  return (

    <div className="tasks-page">

      {/* =================================
          TOP BAR
      ================================= */}

      <div className="tasks-topbar">

        <div className="tasks-topbar-left">

          <button

            className="tasks-back-btn"

            onClick={onBack}

          >

            ← Back

          </button>

          <div>

            <h1>Task Management</h1>

            <p>

              Organize, track and complete your team's work

            </p>

          </div>

        </div>

        <button

          className="tasks-create-btn"

          onClick={openCreateModal}

        >

          + Create Task

        </button>

      </div>

      {/* =================================
          ERROR MESSAGE
      ================================= */}

      {error && (

        <div className="tasks-alert tasks-alert-error">

          <span>{error}</span>

          <button

            onClick={() => setError('')}

          >

            ×

          </button>

        </div>

      )}

      {/* =================================
          SUCCESS MESSAGE
      ================================= */}

      {success && (

        <div className="tasks-alert tasks-alert-success">

          <span>{success}</span>

          <button

            onClick={() => setSuccess('')}

          >

            ×

          </button>

        </div>

      )}

      {/* =================================
          STATISTICS CARDS
      ================================= */}

      <div className="tasks-stats">

        <div className="tasks-stat-card">

          <span className="tasks-stat-icon">

            📋

          </span>

          <div>

            <p>Total Tasks</p>

            <h2>{totalTasks}</h2>

          </div>

        </div>

        <div className="tasks-stat-card">

          <span className="tasks-stat-icon">

            📝

          </span>

          <div>

            <p>To Do</p>

            <h2>{todoTasks}</h2>

          </div>

        </div>

        <div className="tasks-stat-card">

          <span className="tasks-stat-icon">

            ⚡

          </span>

          <div>

            <p>In Progress</p>

            <h2>{inProgressTasks}</h2>

          </div>

        </div>

        <div className="tasks-stat-card">

          <span className="tasks-stat-icon">

            ✓

          </span>

          <div>

            <p>Completed</p>

            <h2>{completedTasks}</h2>

          </div>

        </div>

      </div>

      {/* =================================
          SEARCH AND FILTER
      ================================= */}

      <div className="tasks-toolbar">

        <div className="tasks-search-box">

          <span>⌕</span>

          <input

            type="text"

            placeholder="Search tasks, projects or members..."

            value={search}

            onChange={event =>
              setSearch(event.target.value)
            }

          />

        </div>

        <select

          value={filterPriority}

          onChange={event =>
            setFilterPriority(event.target.value)
          }

        >

          <option value="All">

            All Priorities

          </option>

          {PRIORITIES.map(priority => (

            <option

              key={priority}

              value={priority}

            >

              {priority}

            </option>

          ))}

        </select>

        <select

          value={filterProject}

          onChange={event =>
            setFilterProject(event.target.value)
          }

        >

          <option value="All">

            All Projects

          </option>

          {projects.map(project => (

            <option

              key={project.id}

              value={project.id}

            >

              {project.name}

            </option>

          ))}

        </select>

        <button

          className="tasks-refresh-btn"

          onClick={loadData}

          disabled={loading || Boolean(draggedTask)}

        >

          ↻ Refresh

        </button>

      </div>

      {/* =================================
          LOADING
      ================================= */}

      {loading ? (

        <div className="tasks-loading">

          <div className="tasks-spinner"></div>

          <p>Loading your tasks...</p>

        </div>

      ) : (

        /* =================================
           KANBAN BOARD
        ================================= */

        <div className="tasks-board">

          {STATUS_OPTIONS.map((column, index) => {

            const columnTasks =
              getTasksByStatus(column.value)

            return (

              <div

                key={column.value}

                data-status={column.value}

                className={[

                  'task-column',

                  `task-column-${index + 1}`,

                  dragOverColumn === column.value
                    ? 'task-column-drag-over'
                    : ''

                ].join(' ')}

              >

                {/* COLUMN HEADER */}

                <div className="task-column-header">

                  <div className="task-column-heading">

                    <div

                      className={
                        `task-column-indicator indicator-${index + 1}`
                      }

                    ></div>

                    <div>

                      <h3>{column.title}</h3>

                      <p>{column.description}</p>

                    </div>

                  </div>

                  <span className="task-column-count">

                    {columnTasks.length}

                  </span>

                </div>

                {/* COLUMN LIST */}

                <div

                  className={[

                    'task-column-list',

                    dragOverColumn === column.value
                      ? 'task-column-list-drag-over'
                      : ''

                  ].join(' ')}

                >

                  {columnTasks.length === 0 ? (

                    <div className="task-empty-state">

                      <span>✦</span>

                      <h4>No tasks yet</h4>

                      <p>

                        Drag a task here or create a new one.

                      </p>

                    </div>

                  ) : (

                    columnTasks.map(task => {

                      const assignee = getUserName(task)

                      const labels = Array.isArray(task.labels)

                        ? task.labels

                        : typeof task.labels === 'string'

                          ? task.labels
                              .split(',')
                              .map(label => label.trim())
                              .filter(Boolean)

                          : []

                      return (

                        /* =================================
                           DRAGGABLE TASK CARD
                        ================================= */

                        <div

                          key={task.id}

                          className={[

                            'task-card',

                            draggedTask?.id === task.id
                              ? 'task-card-dragging'
                              : '',

                            updatingTaskIds.includes(task.id)
                              ? 'task-card-updating'
                              : ''

                          ].join(' ')}

                          draggable={false}

                          onDragStart={event =>
                            event.preventDefault()
                          }

                          onPointerDown={event =>
                            handlePointerDown(event, task)
                          }

                          style={{
                            touchAction: 'none',
                            userSelect: 'none',
                            cursor: draggedTask?.id === task.id
                              ? 'grabbing'
                              : 'grab'
                          }}

                        >

                          {/* PRIORITY AND ACTIONS */}

                          <div className="task-card-top">

                            <span

                              className={
                                `task-priority priority-${(
                                  task.priority || 'Medium'
                                ).toLowerCase()}`
                              }

                            >

                              <span className="task-priority-dot">
                              </span>

                              {task.priority || 'Medium'}

                            </span>

                            <div className="task-card-actions">

                              <button

                                type="button"

                                title="Edit task"

                                onClick={() =>
                                  openEditModal(task)
                                }

                              >

                                ✎

                              </button>

                              <button

                                type="button"

                                title="Delete task"

                                onClick={() =>
                                  handleDeleteTask(task)
                                }

                              >

                                🗑

                              </button>

                            </div>

                          </div>

                          {/* TASK TITLE */}

                          <h4 className="task-card-title">

                            {task.title}

                          </h4>

                          {/* TASK DESCRIPTION */}

                          {task.description && (

                            <p className="task-card-description">

                              {task.description}

                            </p>

                          )}

                          {/* LABELS */}

                          {labels.length > 0 && (

                            <div className="task-card-labels">

                              {labels.map((label, labelIndex) => (

                                <span

                                  key={`${label}-${labelIndex}`}

                                >

                                  {label}

                                </span>

                              ))}

                            </div>

                          )}

                          {/* PROJECT */}

                          <div className="task-card-project">

                            <span>▦</span>

                            {getProjectName(task)}

                          </div>

                          {/* DUE DATE */}

                          <div className="task-card-meta">

                            <div

                              className={
                                `task-card-due ${
                                  isOverdue(task)
                                    ? 'task-overdue'
                                    : ''
                                }`
                              }

                            >

                              <span>◷</span>

                              {formatDate(task.due_date)}

                              {isOverdue(task) && (

                                <small>Overdue</small>

                              )}

                            </div>

                          </div>

                          {/* ASSIGNEE AND COMMENTS */}

                          <div className="task-card-footer">

                            <div className="task-assignee">

                              <span className="task-avatar">

                                {getInitials(assignee)}

                              </span>

                              <span>

                                {assignee}

                              </span>

                            </div>

                            <button

                              type="button"

                              className="task-comments-btn"

                              onClick={() =>
                                loadComments(task)
                              }

                            >

                              ▤ Comments

                            </button>

                          </div>

                          {/* STATUS DROPDOWN */}

                          <div className="task-card-status">

                            <select

                              value={task.status}

                              disabled={
                                updatingTaskIds.includes(task.id)
                              }

                              onChange={event =>
                                updateTaskStatus(
                                  task,
                                  event.target.value
                                )
                              }

                            >

                              {STATUS_OPTIONS.map(option => (

                                <option

                                  key={option.value}

                                  value={option.value}

                                >

                                  {option.title}

                                </option>

                              ))}

                            </select>

                          </div>

                        </div>

                      )

                    })

                  )}

                </div>

              </div>

            )

          })}

        </div>

      )}

      {/* =================================
          CREATE / EDIT TASK MODAL
      ================================= */}

      {showModal && (

        <div

          className="tasks-modal-overlay"

          onClick={closeModal}

        >

          <div

            className="tasks-modal"

            onClick={event =>
              event.stopPropagation()
            }

          >

            <div className="tasks-modal-header">

              <div>

                <h2>

                  {editingTask
                    ? 'Edit Task'
                    : 'Create New Task'}

                </h2>

                <p>

                  Fill in the task details below.

                </p>

              </div>

              <button

                type="button"

                onClick={closeModal}

              >

                ×

              </button>

            </div>

            <form onSubmit={handleSaveTask}>

              {/* TITLE */}

              <div className="tasks-form-group">

                <label>Task Title *</label>

                <input

                  type="text"

                  name="title"

                  value={form.title}

                  onChange={handleFormChange}

                  placeholder="Enter task title"

                  required

                />

              </div>

              {/* DESCRIPTION */}

              <div className="tasks-form-group">

                <label>Description</label>

                <textarea

                  name="description"

                  value={form.description}

                  onChange={handleFormChange}

                  placeholder="Describe the task..."

                  rows="3"

                />

              </div>

              {/* PROJECT AND ASSIGNEE */}

              <div className="tasks-form-row">

                <div className="tasks-form-group">

                  <label>Project *</label>

                  <select

                    name="project"

                    value={form.project}

                    onChange={handleFormChange}

                    required

                  >

                    <option value="">

                      Select Project

                    </option>

                    {projects.map(project => (

                      <option

                        key={project.id}

                        value={project.id}

                      >

                        {project.name}

                      </option>

                    ))}

                  </select>

                </div>

                <div className="tasks-form-group">

                  <label>Assign To</label>

                  <select

                    name="assigned_to"

                    value={form.assigned_to}

                    onChange={handleFormChange}

                  >

                    <option value="">

                      Unassigned

                    </option>

                    {users.map(user => (

                      <option

                        key={user.id}

                        value={user.id}

                      >

                        {user.username}

                      </option>

                    ))}

                  </select>

                </div>

              </div>

              {/* STATUS AND PRIORITY */}

              <div className="tasks-form-row">

                <div className="tasks-form-group">

                  <label>Status</label>

                  <select

                    name="status"

                    value={form.status}

                    onChange={handleFormChange}

                  >

                    {STATUS_OPTIONS.map(option => (

                      <option

                        key={option.value}

                        value={option.value}

                      >

                        {option.title}

                      </option>

                    ))}

                  </select>

                </div>

                <div className="tasks-form-group">

                  <label>Priority</label>

                  <select

                    name="priority"

                    value={form.priority}

                    onChange={handleFormChange}

                  >

                    {PRIORITIES.map(priority => (

                      <option

                        key={priority}

                        value={priority}

                      >

                        {priority}

                      </option>

                    ))}

                  </select>

                </div>

              </div>

              {/* DUE DATE */}

              <div className="tasks-form-group">

                <label>Due Date</label>

                <input

                  type="date"

                  name="due_date"

                  value={form.due_date}

                  onChange={handleFormChange}

                />

              </div>

              {/* LABELS */}

              <div className="tasks-form-group">

                <label>Labels</label>

                <input

                  type="text"

                  name="labels"

                  value={form.labels}

                  onChange={handleFormChange}

                  placeholder="Frontend, Backend, Testing"

                />

                <small>

                  Separate multiple labels with commas.

                </small>

              </div>

              {error && (

                <div className="tasks-alert tasks-alert-error">

                  {error}

                </div>

              )}

              {/* FORM BUTTONS */}

              <div className="tasks-modal-actions">

                <button

                  type="button"

                  className="tasks-cancel-btn"

                  onClick={closeModal}

                  disabled={saving}

                >

                  Cancel

                </button>

                <button

                  type="submit"

                  className="tasks-save-btn"

                  disabled={saving}

                >

                  {saving

                    ? 'Saving...'

                    : editingTask

                      ? 'Update Task'

                      : 'Create Task'}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* =================================
          COMMENTS MODAL
      ================================= */}

      {commentsTask && (

        <div

          className="tasks-modal-overlay"

          onClick={() =>
            setCommentsTask(null)
          }

        >

          <div

            className="tasks-comments-modal"

            onClick={event =>
              event.stopPropagation()
            }

          >

            <div className="tasks-modal-header">

              <div>

                <h2>Task Comments</h2>

                <p>{commentsTask.title}</p>

              </div>

              <button

                type="button"

                onClick={() =>
                  setCommentsTask(null)
                }

              >

                ×

              </button>

            </div>

            {/* COMMENTS LIST */}

            <div className="tasks-comments-list">

              {commentsLoading ? (

                <div className="tasks-loading">

                  <div className="tasks-spinner"></div>

                  <p>Loading comments...</p>

                </div>

              ) : comments.length === 0 ? (

                <div className="task-empty-state">

                  <span>💬</span>

                  <h4>No comments yet</h4>

                  <p>Start the conversation.</p>

                </div>

              ) : (

                comments.map((comment, index) => {

                  const username =
                    comment.username ||
                    comment.user_name ||
                    comment.user?.username ||
                    'User'

                  return (

                    <div

                      className="task-comment-item"

                      key={comment.id || index}

                    >

                      <div className="task-comment-avatar">

                        {getInitials(username)}

                      </div>

                      <div className="task-comment-content">

                        <strong>

                          {username}

                        </strong>

                        <p>

                          {comment.comment ||
                            comment.content ||
                            ''}

                        </p>

                        <small>

                          {comment.created_at

                            ? new Date(
                                comment.created_at
                              ).toLocaleString('en-IN')

                            : ''}

                        </small>

                      </div>

                    </div>

                  )

                })

              )}

            </div>

            {error && (

              <div className="tasks-alert tasks-alert-error">

                {error}

              </div>

            )}

            {/* ADD COMMENT */}

            <form

              className="tasks-comment-form"

              onSubmit={handleAddComment}

            >

              <input

                type="text"

                value={commentText}

                onChange={event =>
                  setCommentText(event.target.value)
                }

                placeholder="Write a comment..."

              />

              <button

                type="submit"

                disabled={
                  commentSaving ||
                  !commentText.trim()
                }

              >

                {commentSaving
                  ? 'Sending...'
                  : 'Send'}

              </button>

            </form>

          </div>

        </div>

      )}

    </div>

  )

}

export default Tasks