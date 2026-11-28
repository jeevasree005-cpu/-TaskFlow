
import { useCallback, useEffect, useState } from 'react'
import './Workspaces.css'

const API = '/api/workspaces/'

function getCurrentUserId(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return Number(payload.user_id || payload.user_id)
  } catch {
    return null
  }
}

function Workspaces({ token, onBack }) {
  const [workspaces, setWorkspaces] = useState([])
  const [users, setUsers] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [membersLoading, setMembersLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [showMembersModal, setShowMembersModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedWorkspace, setSelectedWorkspace] = useState(null)
  const [selectedUser, setSelectedUser] = useState('')
  const [selectedRole, setSelectedRole] = useState('Member')

  const currentUserId = getCurrentUserId(token)

  const [form, setForm] = useState({
    name: '',
    description: '',
  })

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

  const loadWorkspaces = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(API, { headers })
      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load workspaces.')
      }

      setWorkspaces(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadWorkspaces()
  }, [loadWorkspaces])

  const isOwner = (workspace) => {
    return Number(workspace?.owner) === currentUserId
  }

  const openCreateModal = () => {
    setEditingId(null)
    setForm({ name: '', description: '' })
    setError('')
    setShowModal(true)
  }

  const openEditModal = (workspace) => {
    if (!isOwner(workspace)) return

    setEditingId(workspace.id)
    setForm({
      name: workspace.name,
      description: workspace.description || '',
    })
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.name.trim()) {
      setError('Please enter workspace name.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const response = await fetch(
        editingId ? `${API}${editingId}/` : API,
        {
          method: editingId ? 'PATCH' : 'POST',
          headers,
          body: JSON.stringify({
            name: form.name.trim(),
            description: form.description,
          }),
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save workspace.')
      }

      setShowModal(false)
      setForm({ name: '', description: '' })
      await loadWorkspaces()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteWorkspace = async (id) => {
    const workspace = workspaces.find(item => item.id === id)

    if (!isOwner(workspace)) return

    if (!window.confirm('Are you sure you want to delete this workspace?')) {
      return
    }

    setError('')

    try {
      const response = await fetch(`${API}${id}/delete/`, {
        method: 'DELETE',
        headers,
      })

      if (!response.ok) {
        const data = await readResponse(response)
        throw new Error(data.detail || 'Unable to delete workspace.')
      }

      await loadWorkspaces()
    } catch (err) {
      setError(err.message)
    }
  }

  const openMembers = async (workspace) => {
    setSelectedWorkspace(workspace)
    setShowMembersModal(true)
    setMembersLoading(true)
    setError('')
    setMembers([])
    setUsers([])
    setSelectedUser('')

    try {
      if (isOwner(workspace)) {
        const [memberResponse, userResponse] = await Promise.all([
          fetch(`${API}${workspace.id}/members/`, { headers }),
          fetch('/api/accounts/users/', { headers }),
        ])

        const memberData = await readResponse(memberResponse)
        const userData = await readResponse(userResponse)

        if (!memberResponse.ok) {
          throw new Error(memberData.detail || 'Unable to load members.')
        }

        if (!userResponse.ok) {
          throw new Error(userData.detail || 'Unable to load users.')
        }

        setMembers(
          Array.isArray(memberData) ? memberData : memberData.results || []
        )

        setUsers(
          Array.isArray(userData) ? userData : userData.results || []
        )
      } else {
        // Members can view the member list from workspace details.
        setMembers(workspace.members || [])
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setMembersLoading(false)
    }
  }

  const addMember = async (e) => {
    e.preventDefault()

    if (!selectedUser || !selectedWorkspace || !isOwner(selectedWorkspace)) {
      return
    }

    setSaving(true)
    setError('')

    try {
      const response = await fetch(
        `${API}${selectedWorkspace.id}/members/`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            workspace: selectedWorkspace.id,
            user: Number(selectedUser),
            role: selectedRole,
          }),
        }
      )

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(
          data.user?.[0] || data.detail || 'Unable to add member.'
        )
      }

      setSelectedUser('')
      setSelectedRole('Member')
      await openMembers(selectedWorkspace)
      await loadWorkspaces()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const changeRole = async (memberId, role) => {
    if (!isOwner(selectedWorkspace)) return

    setError('')

    try {
      const response = await fetch(`${API}members/${memberId}/`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ role }),
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to change role.')
      }

      await openMembers(selectedWorkspace)
    } catch (err) {
      setError(err.message)
    }
  }

  const removeMember = async (member) => {
    if (!isOwner(selectedWorkspace)) return

    if (Number(member.user) === Number(selectedWorkspace?.owner)) {
      setError('Workspace owner cannot be removed.')
      return
    }

    if (!window.confirm(`Remove ${member.username} from this workspace?`)) {
      return
    }

    setError('')

    try {
      const response = await fetch(`${API}members/${member.id}/delete/`, {
        method: 'DELETE',
        headers,
      })

      if (!response.ok) {
        const data = await readResponse(response)
        throw new Error(data.detail || 'Unable to remove member.')
      }

      await openMembers(selectedWorkspace)
      await loadWorkspaces()
    } catch (err) {
      setError(err.message)
    }
  }

  const existingUserIds = members.map(member => Number(member.user))

  const availableUsers = users.filter(
    user => !existingUserIds.includes(Number(user.id))
  )

  return (
    <div className="workspaces-page">
      <div className="workspaces-topbar">
        <div>
          <button className="workspace-back-btn" onClick={onBack}>
            ← Back to Dashboard
          </button>

          <p className="workspace-eyebrow">WORKSPACE MANAGEMENT</p>
          <h1>My Workspaces</h1>

          <p className="workspace-subtitle">
            Organize your projects and collaborate with your team.
          </p>
        </div>

        <button className="workspace-create-btn" onClick={openCreateModal}>
          + Create Workspace
        </button>
      </div>

      <div className="workspace-summary">
        <div className="workspace-summary-icon">▦</div>
        <div>
          <span>Total Workspaces</span>
          <h2>{workspaces.length}</h2>
        </div>
      </div>

      {error && !showMembersModal && (
        <div className="workspace-error">
          {error}
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      {loading ? (
        <div className="workspace-loading">Loading workspaces...</div>
      ) : workspaces.length === 0 ? (
        <div className="workspace-empty">
          <div className="workspace-empty-icon">▦</div>
          <h2>No workspaces yet</h2>
          <p>Create your first workspace to organize your team projects.</p>
          <button onClick={openCreateModal}>
            Create Your First Workspace
          </button>
        </div>
      ) : (
        <div className="workspace-grid">
          {workspaces.map(workspace => {
            const owner = isOwner(workspace)

            return (
              <div className="workspace-card" key={workspace.id}>
                <div className="workspace-card-top">
                  <div className="workspace-card-icon">W</div>

                  <span className="workspace-status">
                    {owner ? 'Owner' : 'Member'}
                  </span>
                </div>

                <h3>{workspace.name}</h3>

                <p className="workspace-description">
                  {workspace.description || 'No description added yet.'}
                </p>

                <div className="workspace-card-info">
                  <span>Owner</span>
                  <strong>{workspace.owner_name || 'Workspace Owner'}</strong>
                </div>

                <div className="workspace-card-info">
                  <span>Members</span>
                  <strong>{workspace.member_count ?? 0}</strong>
                </div>

                <div className="workspace-card-actions">
                  <button onClick={() => openMembers(workspace)}>
                    Members
                  </button>

                  {owner && (
                    <>
                      <button onClick={() => openEditModal(workspace)}>
                        Edit
                      </button>

                      <button
                        className="workspace-delete-btn"
                        onClick={() => deleteWorkspace(workspace.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <div
          className="workspace-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <form
            className="workspace-modal"
            onSubmit={handleSubmit}
            onClick={e => e.stopPropagation()}
          >
            <div className="workspace-modal-header">
              <div>
                <span>WORKSPACE DETAILS</span>
                <h2>{editingId ? 'Edit Workspace' : 'Create Workspace'}</h2>
              </div>

              <button type="button" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            {error && <div className="workspace-error">{error}</div>}

            <label>Workspace Name</label>
            <input
              type="text"
              placeholder="Enter workspace name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
            />

            <label>Description</label>
            <textarea
              rows="4"
              placeholder="Describe your workspace..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />

            <div className="workspace-modal-actions">
              <button
                type="button"
                className="workspace-cancel-btn"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="workspace-save-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Workspace'
                    : 'Create Workspace'}
              </button>
            </div>
          </form>
        </div>
      )}

      {showMembersModal && (
        <div
          className="workspace-modal-overlay"
          onClick={() => setShowMembersModal(false)}
        >
          <div
            className="workspace-modal workspace-members-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="workspace-modal-header">
              <div>
                <span>TEAM MANAGEMENT</span>
                <h2>{selectedWorkspace?.name} Members</h2>
              </div>

              <button
                type="button"
                onClick={() => setShowMembersModal(false)}
              >
                ×
              </button>
            </div>

            {error && (
              <div className="workspace-error">
                {error}
                <button onClick={() => setError('')}>×</button>
              </div>
            )}

            {membersLoading ? (
              <div className="workspace-loading">Loading members...</div>
            ) : (
              <>
                <div className="workspace-member-count">
                  <span>Total Members</span>
                  <strong>{members.length}</strong>
                </div>

                {isOwner(selectedWorkspace) && (
                  <form
                    className="workspace-add-member-form"
                    onSubmit={addMember}
                  >
                    <h3>Add New Member</h3>

                    <div className="workspace-add-member-fields">
                      <div>
                        <label>Select a user</label>

                        <select
                          value={selectedUser}
                          onChange={e => setSelectedUser(e.target.value)}
                          required
                        >
                          <option value="">Choose a user</option>

                          {availableUsers.map(user => (
                            <option key={user.id} value={user.id}>
                              {user.username}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label>Role</label>

                        <select
                          value={selectedRole}
                          onChange={e => setSelectedRole(e.target.value)}
                        >
                          <option value="Member">Member</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </div>
                    </div>

                    <button type="submit" disabled={saving || !selectedUser}>
                      {saving ? 'Adding...' : '+ Add Member'}
                    </button>

                    {availableUsers.length === 0 && (
                      <p className="workspace-no-users">
                        No other users available to add.
                      </p>
                    )}
                  </form>
                )}

                <div className="workspace-members-list">
                  <h3>Workspace Members</h3>

                  {members.length === 0 ? (
                    <p>No members found.</p>
                  ) : (
                    members.map(member => {
                      const memberUserId = Number(member.user)
                      const owner =
                        memberUserId === Number(selectedWorkspace?.owner)

                      const currentUser =
                        memberUserId === currentUserId

                      return (
                        <div className="workspace-member-item" key={member.id}>
                          <div className="workspace-member-avatar">
                            {(member.username || 'U')
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="workspace-member-details">
                            <strong>
                              {member.username || 'Unknown user'}
                              {currentUser ? ' (You)' : ''}
                              {owner ? ' · Owner' : ''}
                            </strong>

                            <span>{member.email || 'No email'}</span>
                          </div>

                          <div className="workspace-member-controls">
                            {isOwner(selectedWorkspace) ? (
                              <>
                                <select
                                  value={member.role}
                                  disabled={owner}
                                  onChange={e =>
                                    changeRole(member.id, e.target.value)
                                  }
                                >
                                  <option value="Admin">Admin</option>
                                  <option value="Member">Member</option>
                                </select>

                                <button
                                  type="button"
                                  className="workspace-remove-member-btn"
                                  disabled={owner}
                                  onClick={() => removeMember(member)}
                                >
                                  Remove
                                </button>
                              </>
                            ) : (
                              <span>{owner ? 'Owner' : member.role}</span>
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </>
            )}

            <div className="workspace-modal-actions">
              <button
                type="button"
                className="workspace-cancel-btn"
                onClick={() => setShowMembersModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Workspaces
