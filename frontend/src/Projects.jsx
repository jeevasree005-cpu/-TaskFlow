
import { useCallback, useEffect, useState } from 'react'
import './Projects.css'

const emptyForm = {
  name: '',
  description: '',
  start_date: '',
  end_date: '',
  status: 'Pending',
  workspace: ''
}

function Projects({ token, onBack }) {
  const [projects, setProjects] = useState([])
  const [workspaces, setWorkspaces] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }

  const getCurrentUserId = () => {
    try {
      const payload = token.split('.')[1]
      const decoded = JSON.parse(
        atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
      )
      return Number(decoded.user_id)
    } catch {
      return null
    }
  }

  const currentUserId = getCurrentUserId()

  const readResponse = async (response) => {
    const text = await response.text()

    try {
      return text ? JSON.parse(text) : {}
    } catch {
      throw new Error('The server returned an invalid response.')
    }
  }

  const loadProjects = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/projects/', { headers })
      const result = await readResponse(response)

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to load projects.')
      }

      setProjects(
        Array.isArray(result)
          ? result
          : Array.isArray(result.results)
            ? result.results
            : []
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  const loadWorkspaces = useCallback(async () => {
    try {
      const response = await fetch('/api/workspaces/', { headers })
      const result = await readResponse(response)

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to load workspaces.')
      }

      setWorkspaces(
        Array.isArray(result)
          ? result
          : Array.isArray(result.results)
            ? result.results
            : []
      )
    } catch (err) {
      setError(err.message)
    }
  }, [token])

  useEffect(() => {
    loadProjects()
    loadWorkspaces()
  }, [loadProjects, loadWorkspaces])

  const getWorkspace = (project) => {
    return workspaces.find(
      item => Number(item.id) === Number(project.workspace)
    )
  }

  const canManageProject = (project) => {
    const workspace = getWorkspace(project)

    return (
      Number(project.created_by) === currentUserId ||
      Number(workspace?.owner) === currentUserId
    )
  }

  const updateField = (e) => {
    const { name, value } = e.target

    setForm(current => ({
      ...current,
      [name]: value
    }))
  }

  const openCreateForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setNotice('')
    setError('')
    setShowForm(true)
  }

  const openEditForm = (project) => {
    setForm({
      name: project.name || '',
      description: project.description || '',
      start_date: project.start_date || '',
      end_date: project.end_date || '',
      status: project.status || 'Pending',
      workspace: project.workspace ? String(project.workspace) : ''
    })

    setEditingId(project.id)
    setNotice('')
    setError('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    if (
      form.end_date &&
      form.start_date &&
      form.end_date < form.start_date
    ) {
      setError('End date cannot be before the start date.')
      setSaving(false)
      return
    }

    if (!form.workspace) {
      setError('Please select a workspace.')
      setSaving(false)
      return
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      start_date: form.start_date,
      end_date: form.end_date || null,
      status: form.status,
      workspace: Number(form.workspace)
    }

    const url = editingId
      ? `/api/projects/${editingId}/`
      : '/api/projects/'

    try {
      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers,
        body: JSON.stringify(payload)
      })

      const result = await readResponse(response)

      if (!response.ok) {
        const fieldErrors = Object.entries(result)
          .filter(([, value]) => Array.isArray(value))
          .map(([key, value]) => `${key}: ${value.join(', ')}`)
          .join(' | ')

        throw new Error(
          fieldErrors ||
          result.detail ||
          'Unable to save project.'
        )
      }

      await loadProjects()
      closeForm()

      setNotice(
        editingId
          ? 'Project updated successfully.'
          : 'Project created successfully.'
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (project) => {
    if (!window.confirm(`Are you sure you want to delete "${project.name}"?`)) {
      return
    }

    setError('')
    setNotice('')

    try {
      const response = await fetch(
        `/api/projects/${project.id}/delete/`,
        {
          method: 'DELETE',
          headers
        }
      )

      if (!response.ok) {
        const result = await readResponse(response)
        throw new Error(result.detail || 'Unable to delete project.')
      }

      setProjects(current =>
        current.filter(item => item.id !== project.id)
      )

      setNotice('Project deleted successfully.')
    } catch (err) {
      setError(err.message)
    }
  }

  const getStatusClass = (status) => {
    if (status === 'Completed') return 'project-status-completed'
    if (status === 'In Progress') return 'project-status-progress'
    return 'project-status-pending'
  }

  const getWorkspaceName = (project) => {
    return project.workspace_name ||
      getWorkspace(project)?.name ||
      'No workspace'
  }

  return (
    <main className="projects-page">
      <header className="projects-header">
        <div className="projects-header-left">
          <button
            type="button"
            className="projects-back"
            onClick={onBack}
          >
            ← Dashboard
          </button>

          <p className="projects-eyebrow">WORKSPACE MANAGEMENT</p>
          <h1>Projects</h1>
          <p className="projects-subtitle">
            Create, organize and manage your team projects.
          </p>
        </div>

        <button
          type="button"
          className="project-create-button"
          onClick={openCreateForm}
          disabled={workspaces.length === 0}
        >
          + Create Project
        </button>
      </header>

      <section className="projects-summary">
        <div className="projects-summary-icon">▦</div>
        <div>
          <span>Total Projects</span>
          <strong>{projects.length}</strong>
        </div>
      </section>

      {notice && (
        <div className="projects-notice" role="status">
          ✓ {notice}
        </div>
      )}

      {error && (
        <div className="projects-error" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <section className="project-form-card">
          <div className="project-form-heading">
            <div>
              <h2>{editingId ? 'Edit Project' : 'Create New Project'}</h2>
              <p>Enter the project information below.</p>
            </div>

            <button
              type="button"
              className="project-close"
              onClick={closeForm}
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="project-form-grid">
              <div className="project-form-field project-full-width">
                <label htmlFor="project-name">Project Name *</label>
                <input
                  id="project-name"
                  name="name"
                  type="text"
                  placeholder="Enter project name"
                  value={form.name}
                  onChange={updateField}
                  maxLength={200}
                  required
                />
              </div>

              <div className="project-form-field project-full-width">
                <label htmlFor="project-workspace">Select Workspace *</label>
                <select
                  id="project-workspace"
                  name="workspace"
                  value={form.workspace}
                  onChange={updateField}
                  required
                >
                  <option value="">Choose a workspace</option>
                  {workspaces.map(workspace => (
                    <option key={workspace.id} value={workspace.id}>
                      {workspace.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="project-form-field project-full-width">
                <label htmlFor="project-description">Description</label>
                <textarea
                  id="project-description"
                  name="description"
                  placeholder="Describe your project..."
                  value={form.description}
                  onChange={updateField}
                  rows={3}
                />
              </div>

              <div className="project-form-field">
                <label htmlFor="project-start">Start Date *</label>
                <input
                  id="project-start"
                  name="start_date"
                  type="date"
                  value={form.start_date}
                  onChange={updateField}
                  required
                />
              </div>

              <div className="project-form-field">
                <label htmlFor="project-end">End Date</label>
                <input
                  id="project-end"
                  name="end_date"
                  type="date"
                  value={form.end_date}
                  min={form.start_date || undefined}
                  onChange={updateField}
                />
              </div>

              <div className="project-form-field project-full-width">
                <label htmlFor="project-status">Project Status</label>
                <select
                  id="project-status"
                  name="status"
                  value={form.status}
                  onChange={updateField}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="project-form-actions">
              <button
                type="button"
                className="project-cancel"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="project-save"
                disabled={saving || workspaces.length === 0}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Project'
                    : 'Create Project'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="projects-list-section">
        <div className="projects-list-heading">
          <div>
            <h2>All Projects</h2>
            <p>Projects in your workspaces</p>
          </div>

          <button
            type="button"
            className="projects-refresh"
            onClick={() => {
              loadProjects()
              loadWorkspaces()
            }}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="projects-loading">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="projects-empty">
            <div className="projects-empty-icon">▦</div>
            <h3>No projects yet</h3>
            <p>Create your first project to get started.</p>

            <button
              type="button"
              onClick={openCreateForm}
              className="project-create-button"
              disabled={workspaces.length === 0}
            >
              + Create Your First Project
            </button>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map(project => (
              <article className="project-item-card" key={project.id}>
                <div className="project-item-top">
                  <div className="project-item-icon">▦</div>

                  <span className={`project-status ${getStatusClass(project.status)}`}>
                    {project.status}
                  </span>
                </div>

                <h3>{project.name}</h3>

                <p className="project-item-description">
                  {project.description || 'No description provided.'}
                </p>

                <div className="project-dates">
                  <div>
                    <span>Workspace</span>
                    <strong>{getWorkspaceName(project)}</strong>
                  </div>

                  <div>
                    <span>Start Date</span>
                    <strong>{project.start_date || 'Not set'}</strong>
                  </div>

                  <div>
                    <span>End Date</span>
                    <strong>{project.end_date || 'Not set'}</strong>
                  </div>
                </div>

                {canManageProject(project) ? (
                  <div className="project-item-actions">
                    <button
                      type="button"
                      onClick={() => openEditForm(project)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="project-delete"
                      onClick={() => handleDelete(project)}
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <div className="project-member-label">
                    Workspace Member · View Only
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Projects
