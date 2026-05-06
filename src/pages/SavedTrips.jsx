import { useState, useEffect } from 'react'
import { ref, get, remove } from 'firebase/database'
import { db } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import { exportItineraryPDF } from '../utils/pdfGenerator'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

function TripCard({ trip, tripKey, onDelete }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="card overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">✈️ {trip.destination}</h3>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="badge-blue">{trip.days} Day{trip.days > 1 ? 's' : ''}</span>
              <span className="badge-amber">{trip.budgetLabel || trip.budget}</span>
              {trip.recommendedHotel && (
                <span className="badge text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                  🏨 {trip.recommendedHotel.name}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Saved {trip.savedAt ? new Date(trip.savedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'recently'}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
              ₹{(trip.totalEstimatedCost || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-400">estimated total</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => setExpanded(!expanded)}
            className="btn-secondary text-sm py-2 px-4"
          >
            {expanded ? '▲ Hide' : '▼ View'} Itinerary
          </button>
          <button
            onClick={() => { exportItineraryPDF(trip); toast.success('PDF downloaded!') }}
            className="btn-secondary text-sm py-2 px-4"
          >
            📄 Export PDF
          </button>
          <button
            onClick={() => onDelete(tripKey)}
            className="btn-danger text-sm py-2 px-4"
          >
            🗑️ Delete
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 p-5">
          <div className="space-y-3">
            {trip.days_plan?.map((day) => (
              <div key={day.day} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                <h4 className="font-semibold text-blue-600 dark:text-blue-400 mb-2 text-sm">{day.title}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-600 dark:text-gray-300">
                  <div className="space-y-1">
                    <p>☀️ {day.morning}</p>
                    <p>🌤 {day.afternoon}</p>
                    <p>🌙 {day.evening}</p>
                  </div>
                  <div className="space-y-1">
                    <p>🍳 {day.breakfast}</p>
                    <p>🍱 {day.lunch}</p>
                    <p>🍽 {day.dinner}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function SavedTrips() {
  const { currentUser } = useAuth()
  const [trips, setTrips]   = useState({})
  const [loading, setLoading] = useState(true)

  const loadTrips = async () => {
    try {
      const snap = await get(ref(db, `users/${currentUser.uid}/savedTrips`))
      setTrips(snap.exists() ? snap.val() : {})
    } catch {
      toast.error('Failed to load trips')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadTrips() }, [])

  const handleDelete = async (key) => {
    if (!window.confirm('Delete this trip?')) return
    try {
      await remove(ref(db, `users/${currentUser.uid}/savedTrips/${key}`))
      setTrips((p) => { const n = { ...p }; delete n[key]; return n })
      toast.success('Trip deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const tripEntries = Object.entries(trips)

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">❤️ Saved Trips</h1>
          <p className="section-subtitle">Your saved travel itineraries</p>
        </div>
        {tripEntries.length > 0 && (
          <span className="badge-blue text-sm px-4 py-1.5">
            {tripEntries.length} trip{tripEntries.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading your trips…" />
      ) : tripEntries.length === 0 ? (
        <div className="text-center py-20 card p-10">
          <div className="text-6xl mb-4">✈️</div>
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No saved trips yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Generate an itinerary and save it to see it here.
          </p>
          <a href="/itinerary" className="btn-primary">
            📅 Plan a Trip
          </a>
        </div>
      ) : (
        <div className="space-y-5">
          {tripEntries.map(([key, trip]) => (
            <TripCard key={key} trip={trip} tripKey={key} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  )
}
