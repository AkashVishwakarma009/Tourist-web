import { useState, useEffect } from 'react'
import { ref, get, set, push, remove } from 'firebase/database'
import { db } from '../../firebase/config'
import toast from 'react-hot-toast'

const EMPTY = { question: '', keywords: '', answer: '' }

export default function ManageChatbot() {
  const [qaList, setQaList]     = useState([])
  const [form, setForm]         = useState(EMPTY)
  const [editKey, setEditKey]   = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading]   = useState(true)
  const [preview, setPreview]   = useState(null)

  const load = async () => {
    const snap = await get(ref(db, 'chatbotQA'))
    setQaList(snap.exists() ? Object.entries(snap.val()).map(([id, v]) => ({ ...v, id })) : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleEdit = (qa) => {
    setForm({
      question: qa.question,
      keywords: Array.isArray(qa.keywords) ? qa.keywords.join(', ') : qa.keywords || '',
      answer:   qa.answer,
    })
    setEditKey(qa.id)
    setShowForm(true)
    setPreview(null)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this QA entry?')) return
    await remove(ref(db, `chatbotQA/${id}`))
    toast.success('QA deleted')
    load()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = {
      question: form.question,
      keywords: form.keywords.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
      answer:   form.answer,
    }
    try {
      if (editKey) {
        await set(ref(db, `chatbotQA/${editKey}`), data)
        toast.success('QA updated')
      } else {
        const newRef = push(ref(db, 'chatbotQA'))
        await set(newRef, data)
        toast.success('QA added')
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
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">💬 Manage Chatbot QA</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Add keyword-triggered responses for the travel chatbot
          </p>
        </div>
        <button onClick={() => { setForm(EMPTY); setEditKey(null); setShowForm(true) }} className="btn-primary text-sm">
          + Add QA
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-2xl p-5 mb-6 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">{editKey ? '✏️ Edit' : '➕ Add'} QA Entry</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Question / Topic</label>
              <input name="question" value={form.question} onChange={handleChange} required placeholder="e.g. Best time to visit Delhi" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Keywords <span className="text-gray-400 font-normal">(comma-separated — chatbot matches these in user messages)</span>
              </label>
              <input name="keywords" value={form.keywords} onChange={handleChange} required placeholder="best time, delhi, when visit delhi" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Answer</label>
              <textarea name="answer" value={form.answer} onChange={handleChange} required rows={4} placeholder="Detailed answer to show users…" className="input-field" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary text-sm">💾 Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-center text-gray-500 py-8">Loading…</p>
      ) : qaList.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">No QA entries yet.</div>
      ) : (
        <div className="space-y-3">
          {qaList.map((qa) => (
            <div key={qa.id} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              <div
                className="flex items-center justify-between gap-4 px-4 py-3 bg-white dark:bg-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                onClick={() => setPreview(preview === qa.id ? null : qa.id)}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{qa.question}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Keywords: {Array.isArray(qa.keywords) ? qa.keywords.slice(0, 4).join(', ') : qa.keywords}
                    {Array.isArray(qa.keywords) && qa.keywords.length > 4 ? ` +${qa.keywords.length - 4} more` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); handleEdit(qa) }} className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors">Edit</button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(qa.id) }} className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors">Delete</button>
                  <span className="text-gray-400 text-sm">{preview === qa.id ? '▲' : '▼'}</span>
                </div>
              </div>
              {preview === qa.id && (
                <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900/30 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{qa.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
