import { useState, useEffect } from 'react'
import { ref, get, set, push, remove } from 'firebase/database'
import { db } from '../../firebase/config'
import toast from 'react-hot-toast'

const EMPTY = {
  name: '', description: '', category: 'Heritage', budget: 'medium',
  bestTime: '', image: '', lat: '', lng: '',
  attractions: '', tags: '',
}

const CATEGORIES = ['Heritage', 'Beach', 'Adventure', 'Nature', 'City', 'Spiritual']
const BUDGETS    = ['low', 'medium', 'high']

export default function ManageDestinations() {
  const [destinations, setDestinations] = useState([])
  const [form, setForm]   = useState(EMPTY)
  const [editKey, setEditKey] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const snap = await get(ref(db, 'destinations'))
    setDestinations(snap.exists() ? Object.entries(snap.val()).map(([id, v]) => ({ ...v, id })) : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleEdit = (dest) => {
    setForm({
      ...dest,
      attractions: Array.isArray(dest.attractions) ? dest.attractions.join(', ') : dest.attractions || '',
      tags:        Array.isArray(dest.tags)        ? dest.tags.join(', ')        : dest.tags || '',
    })
    setEditKey(dest.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this destination?')) return
    await remove(ref(db, `destinations/${id}`))
    toast.success('Destination deleted')
    load()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = {
      ...form,
      lat:         parseFloat(form.lat) || 0,
      lng:         parseFloat(form.lng) || 0,
      attractions: form.attractions.split(',').map((s) => s.trim()).filter(Boolean),
      tags:        form.tags.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
    }
    try {
      if (editKey) {
        await set(ref(db, `destinations/${editKey}`), data)
        toast.success('Destination updated')
      } else {
        const newRef = push(ref(db, 'destinations'))
        await set(newRef, data)
        toast.success('Destination added')
      }
      setForm(EMPTY); setEditKey(null); setShowForm(false)
      load()
    } catch {
      toast.error('Failed to save')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">🧭 Manage Destinations</h2>
        <button onClick={() => { setForm(EMPTY); setEditKey(null); setShowForm(true) }} className="btn-primary text-sm">
          + Add Destination
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-2xl p-5 mb-6 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">{editKey ? '✏️ Edit' : '➕ Add'} Destination</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="name"        value={form.name}        onChange={handleChange} required placeholder="Name"                      className="input-field" />
            <input name="image"       value={form.image}       onChange={handleChange}         placeholder="Image URL"                   className="input-field" />
            <select name="category"   value={form.category}    onChange={handleChange} required className="input-field">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select name="budget"     value={form.budget}      onChange={handleChange} required className="input-field">
              {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <input name="bestTime"    value={form.bestTime}    onChange={handleChange} required placeholder="Best Time (e.g. Oct–Mar)"   className="input-field" />
            <div className="grid grid-cols-2 gap-2">
              <input name="lat" type="number" step="any" value={form.lat} onChange={handleChange} placeholder="Latitude"  className="input-field" />
              <input name="lng" type="number" step="any" value={form.lng} onChange={handleChange} placeholder="Longitude" className="input-field" />
            </div>
            <textarea name="description" value={form.description} onChange={handleChange} required placeholder="Description" rows={2} className="input-field md:col-span-2" />
            <input name="attractions" value={form.attractions} onChange={handleChange} placeholder="Attractions (comma-separated)" className="input-field md:col-span-2" />
            <input name="tags"        value={form.tags}        onChange={handleChange} placeholder="Tags (comma-separated)"       className="input-field md:col-span-2" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary text-sm">💾 Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </form>
      )}

      {/* Table */}
      {loading ? (
        <p className="text-center text-gray-500 py-8">Loading…</p>
      ) : destinations.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">No destinations yet. Add one or seed demo data.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                {['Name', 'Category', 'Budget', 'Best Time', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {destinations.map((d) => (
                <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{d.name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.category}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300 capitalize">{d.budget}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.bestTime}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(d)} className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors">Edit</button>
                      <button onClick={() => handleDelete(d.id)} className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
