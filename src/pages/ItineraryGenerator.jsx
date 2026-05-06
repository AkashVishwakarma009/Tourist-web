import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ref, get, push, set } from 'firebase/database'
import { db } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import { generateItinerary } from '../utils/itineraryEngine'
import { exportItineraryPDF } from '../utils/pdfGenerator'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

const BUDGETS = [
  { value: 'low',    label: 'Budget',    desc: '₹1,500 – ₹2,500 / day', icon: '💚' },
  { value: 'medium', label: 'Mid-Range', desc: '₹4,000 – ₹7,000 / day', icon: '🔵' },
  { value: 'high',   label: 'Luxury',    desc: '₹15,000+ / day',          icon: '⭐' },
]

export default function ItineraryGenerator() {
  const { currentUser } = useAuth()
  const [searchParams]  = useSearchParams()

  const [destinations, setDestinations] = useState([])
  const [hotels, setHotels]             = useState([])
  const [form, setForm]                 = useState({
    destinationId: searchParams.get('destination') || '',
    days:          '3',
    budget:        'medium',
  })
  const [itinerary, setItinerary]     = useState(null)
  const [loading, setLoading]         = useState(false)
  const [saving, setSaving]           = useState(false)
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    Promise.all([get(ref(db, 'destinations')), get(ref(db, 'hotels'))])
      .then(([dSnap, hSnap]) => {
        if (dSnap.exists()) {
          setDestinations(Object.entries(dSnap.val()).map(([id, v]) => ({ ...v, id })))
        }
        if (hSnap.exists()) {
          setHotels(Object.entries(hSnap.val()).map(([id, v]) => ({ ...v, id })))
        }
      })
      .finally(() => setDataLoading(false))
  }, [])

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!form.destinationId) { toast.error('Please select a destination'); return }
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600)) // brief pause for UX
    const dest = destinations.find((d) => d.id === form.destinationId)
    if (!dest) { toast.error('Destination not found'); setLoading(false); return }
    const plan = generateItinerary(dest, parseInt(form.days, 10), form.budget, hotels)
    setItinerary(plan)
    setLoading(false)
    setTimeout(() => document.getElementById('itinerary-result')?.scrollIntoView({ behavior: 'smooth' }), 200)
  }

  const handleSave = async () => {
    if (!currentUser) { toast.error('Please login to save trips'); return }
    setSaving(true)
    try {
      const tripsRef = ref(db, `users/${currentUser.uid}/savedTrips`)
      const newRef   = push(tripsRef)
      await set(newRef, { ...itinerary, savedAt: Date.now() })
      toast.success('Trip saved! 🎉')
    } catch {
      toast.error('Failed to save trip')
    } finally {
      setSaving(false)
    }
  }

  const handleExportPDF = () => {
    try {
      exportItineraryPDF(itinerary)
      toast.success('PDF downloaded!')
    } catch {
      toast.error('Failed to generate PDF')
    }
  }

  if (dataLoading) return <LoadingSpinner message="Loading data…" />

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="section-title">📅 Smart Itinerary Generator</h1>
        <p className="section-subtitle">Fill in your preferences and get a personalized day-by-day travel plan</p>
      </div>

      {/* Form */}
      <form onSubmit={handleGenerate} className="card p-6 md:p-8 mb-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Destination */}
          <div className="md:col-span-3">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              🧭 Select Destination
            </label>
            <select
              value={form.destinationId}
              onChange={(e) => setForm((p) => ({ ...p, destinationId: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">-- Choose a destination --</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.category})</option>
              ))}
            </select>
          </div>

          {/* Days */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              📅 Number of Days
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={form.days}
              onChange={(e) => setForm((p) => ({ ...p, days: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          {/* Budget */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              💰 Budget Level
            </label>
            <div className="grid grid-cols-3 gap-3">
              {BUDGETS.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, budget: b.value }))}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    form.budget === b.value
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                      : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{b.icon}</div>
                  <div className="text-sm font-semibold text-gray-800 dark:text-white">{b.label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{b.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary px-10 py-3 text-base"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating…
              </span>
            ) : '🗺️ Generate Itinerary'}
          </button>
        </div>
      </form>

      {/* Result */}
      {itinerary && (
        <div id="itinerary-result" className="animate-fade-in">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                ✈️ {itinerary.destination} — {itinerary.days}-Day Itinerary
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {itinerary.budgetLabel} · Est. Total: <strong className="text-blue-600 dark:text-blue-400">₹{itinerary.totalEstimatedCost?.toLocaleString('en-IN')}</strong>
              </p>
            </div>
            <div className="flex gap-2">
              {currentUser ? (
                <button onClick={handleSave} disabled={saving} className="btn-secondary text-sm">
                  {saving ? 'Saving…' : '❤️ Save Trip'}
                </button>
              ) : (
                <Link to="/login" className="btn-secondary text-sm">🔒 Login to Save</Link>
              )}
              <button onClick={handleExportPDF} className="btn-primary text-sm">
                📄 Export PDF
              </button>
            </div>
          </div>

          {/* Recommended Hotel */}
          {itinerary.recommendedHotel && (
            <div className="card p-4 mb-6 flex items-center gap-4 border-l-4 border-blue-500">
              <div className="text-3xl">🏨</div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Recommended Hotel</p>
                <p className="font-semibold text-gray-900 dark:text-white">{itinerary.recommendedHotel.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {'★'.repeat(itinerary.recommendedHotel.rating)} · ₹{itinerary.recommendedHotel.price?.toLocaleString('en-IN')}/night
                </p>
              </div>
            </div>
          )}

          {/* Days */}
          <div className="space-y-4 mb-8">
            {itinerary.days_plan?.map((day) => (
              <div key={day.day} className="card overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3">
                  <h3 className="font-bold text-white">{day.title}</h3>
                  <p className="text-xs text-blue-100">Est. ₹{day.estimatedDailyCost?.toLocaleString('en-IN')}</p>
                </div>
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Activities</h4>
                    <div className="space-y-2">
                      {[['☀️', 'Morning',   day.morning],
                        ['🌤', 'Afternoon', day.afternoon],
                        ['🌙', 'Evening',   day.evening]].map(([icon, label, text]) => (
                        <div key={label} className="flex gap-2 text-sm">
                          <span className="w-5 text-center flex-shrink-0">{icon}</span>
                          <div>
                            <span className="text-gray-400 text-xs">{label}: </span>
                            <span className="text-gray-700 dark:text-gray-200">{text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Meals</h4>
                    <div className="space-y-2">
                      {[['🍳', 'Breakfast', day.breakfast],
                        ['🍱', 'Lunch',     day.lunch],
                        ['🍽', 'Dinner',    day.dinner]].map(([icon, label, text]) => (
                        <div key={label} className="flex gap-2 text-sm">
                          <span className="w-5 text-center flex-shrink-0">{icon}</span>
                          <div>
                            <span className="text-gray-400 text-xs">{label}: </span>
                            <span className="text-gray-700 dark:text-gray-200">{text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {day.notes?.length > 0 && (
                      <div className="mt-3 p-2.5 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-100 dark:border-amber-800">
                        {day.notes.map((n, i) => (
                          <p key={i} className="text-xs text-amber-700 dark:text-amber-300">📌 {n}</p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tips */}
          {itinerary.tips?.length > 0 && (
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">💡 Travel Tips</h3>
              <ul className="space-y-2">
                {itinerary.tips.map((tip, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <span className="text-blue-500 font-bold">•</span>{tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
