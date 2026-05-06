import { useState, useEffect } from 'react'
import { ref, get, set } from 'firebase/database'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const ROLE_BADGE = {
  admin: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
  user:  'bg-blue-100   dark:bg-blue-900/30   text-blue-600   dark:text-blue-400',
}

export default function ManageUsers() {
  const { currentUser } = useAuth()
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(null)

  const load = async () => {
    const snap = await get(ref(db, 'users'))
    setUsers(snap.exists() ? Object.entries(snap.val()).map(([uid, v]) => ({ ...v, uid })) : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleRoleChange = async (uid, newRole) => {
    setSaving(uid)
    try {
      await set(ref(db, `users/${uid}/role`), newRole)
      setUsers((prev) => prev.map((u) => u.uid === uid ? { ...u, role: newRole } : u))
      toast.success(`Role updated to ${newRole}`)
    } catch {
      toast.error('Failed to update role')
    } finally {
      setSaving(null)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">👥 Manage Users</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">View all registered users and manage their roles</p>
        </div>
        <span className="badge-blue text-sm px-3 py-1">{users.length} total</span>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-8">Loading…</p>
      ) : users.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">No users found.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                {['User', 'Email', 'Role', 'Change Role'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {users.map((u) => {
                const isSelf = currentUser?.uid === u.uid
                const role   = u.role || 'user'
                return (
                  <tr key={u.uid} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold text-sm flex-shrink-0">
                          {(u.name || u.email || '?')[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{u.name || '—'}</p>
                          {isSelf && <p className="text-xs text-gray-400">(you)</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ROLE_BADGE[role] || ROLE_BADGE.user}`}>
                        {role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isSelf ? (
                        <span className="text-xs text-gray-400 italic">Cannot change own role</span>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRoleChange(u.uid, 'admin')}
                            disabled={role === 'admin' || saving === u.uid}
                            className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 px-3 py-1 rounded-lg hover:bg-orange-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {saving === u.uid ? '⏳' : '⬆️'} Admin
                          </button>
                          <button
                            onClick={() => handleRoleChange(u.uid, 'user')}
                            disabled={role === 'user' || saving === u.uid}
                            className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {saving === u.uid ? '⏳' : '⬇️'} User
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
