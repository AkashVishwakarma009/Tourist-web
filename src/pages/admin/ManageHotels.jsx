import { useState, useEffect } from 'react'
import { ref, get, set, push, remove } from 'firebase/database'
import { db } from '../../firebase/config'
import toast from 'react-hot-toast'

const EMPTY = { name: '', location: '', price: '', rating: '3', type: 'Mid-Range', amenities: '' }
const TYPES  = ['Budget', 'Mid-Range', 'Luxury']

export default function ManageHotels() {
  const [hotels, setHotels]     = useState([])
  const [form, setForm]         = useState(EMPTY)
  const [editKey, setEditKey]   = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading]   = useState(true)

  const load = async () => {
    const snap = await get(ref(db, 'hotels'))
    setHotels(snap.exists() ? Object.entries(snap.val()).map(([id, v]) => ({ ...v, id })) : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleEdit = (hotel) => {
    setForm({
      ...hotel,
      amenities: Array.isArray(hotel.amenities) ? hotel.amenities.join(', ') : hotel.amenities || '',
    })
    setEditKey(hotel.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this hotel?')) return
    await remove(ref(db, `hotels/${id}`))
    toast.success('Hotel deleted')
    load()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = {
      ...form,
      price:     parseInt(form.price, 10) || 0,
      rating:    parseInt(form.rating, 10) || 3,
      amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
    }
    try {
      if (editKey) {
        await set(ref(db, `hotels/${editKey}`), data)
        toast.success('Hotel updated')
      } else {
        const newRef = push(ref(db, 'hotels'))
        await set(newRef, data)
        toast.success('Hotel added')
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
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">🏨 Manage Hotels</h2>
        <button onClick={() => { setForm(EMPTY); setEditKey(null); setShowForm(true) }} className="btn-primary text-sm">
          + Add Hotel
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-2xl p-5 mb-6 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">{editKey ? '✏️ Edit' : '➕ Add'} Hotel</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="name"     value={form.name}     onChange={handleChange} required placeholder="Hotel Name"          className="input-field" />
            <input name="location" value={form.location} onChange={handleChange} required placeholder="Location (city name)" className="input-field" />
            <input name="price"    type="number" min="0" value={form.price}    onChange={handleChange} required placeholder="Price per night (₹)" className="input-field" />
            <select name="rating"  value={form.rating}   onChange={handleChange} required className="input-field">
              {[1,2,3,4,5].map((r) => <option key={r} value={r}>{r} ★</option>)}
            </select>
            <select name="type"    value={form.type}     onChange={handleChange} required className="input-field">
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <input name="amenities" value={form.amenities} onChange={handleChange} placeholder="Amenities (comma-separated)" className="input-field" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary text-sm">💾 Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-center text-gray-500 py-8">Loading…</p>
      ) : hotels.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">No hotels yet.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                {['Name', 'Location', 'Price/Night', 'Rating', 'Type', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {hotels.map((h) => (
                <tr key={h.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{h.name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{h.location}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">₹{Number(h.price).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-amber-500">{'★'.repeat(h.rating)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{h.type}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(h)} className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors">Edit</button>
                      <button onClick={() => handleDelete(h.id)} className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors">Delete</button>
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
