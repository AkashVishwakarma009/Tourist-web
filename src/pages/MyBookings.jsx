import { useState, useEffect } from 'react'
import { ref, onValue, remove } from 'firebase/database'
import { db } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

const STATUS_BADGE = {
  confirmed: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
}

export default function MyBookings() {
  const { currentUser } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  useEffect(() => {
    if (!currentUser?.uid) return
    setError(null)
    // Real-time listener — updates automatically when data changes
    const bookingsRef = ref(db, `users/${currentUser.uid}/bookings`)
    const unsub = onValue(
      bookingsRef,
      (snap) => {
        if (snap.exists()) {
          const arr = Object.entries(snap.val())
            .map(([id, v]) => ({ ...v, id }))
            .sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt))
          setBookings(arr)
        } else {
          setBookings([])
        }
        setLoading(false)
      },
      (err) => {
        console.error('MyBookings error:', err)
        setError(err.message)
        setLoading(false)
      }
    )
    return () => unsub()
  }, [currentUser?.uid])

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    try {
      await remove(ref(db, `users/${currentUser.uid}/bookings/${id}`))
      // onValue listener will auto-update the list
      toast.success('Booking cancelled')
    } catch (err) {
      toast.error('Failed to cancel: ' + err.message)
    }
  }

  const nights = (checkin, checkout) =>
    Math.max(0, Math.ceil((new Date(checkout) - new Date(checkin)) / 86400000))

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">🏨 My Bookings</h1>
          <p className="section-subtitle">Your hotel reservations</p>
        </div>
        {bookings.length > 0 && (
          <span className="badge-blue text-sm px-4 py-1.5">
            {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading your bookings…" />
      ) : error ? (
        <div className="card p-8 text-center border-2 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10">
          <div className="text-5xl mb-3">⚠️</div>
          <h3 className="text-lg font-bold text-red-600 dark:text-red-400 mb-2">Could not load bookings</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 font-mono bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">{error}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Most likely fix: Go to{' '}
            <a href="https://console.firebase.google.com/project/tourist-b6ca2/database/tourist-b6ca2-default-rtdb/rules" target="_blank" rel="noreferrer" className="text-blue-600 underline">
              Firebase Console → Realtime Database → Rules
            </a>{' '}
            and set:
          </p>
          <pre className="mt-3 text-left text-xs bg-gray-900 text-green-400 rounded-xl p-4 overflow-x-auto">{`{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}`}</pre>
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 card p-10">
          <div className="text-6xl mb-4">🏨</div>
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No bookings yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Find and book a hotel for your next trip.
          </p>
          <a href="/hotels" className="btn-primary">Browse Hotels</a>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const n = nights(b.checkin, b.checkout)
            return (
              <div key={b.id} className="card p-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-2xl flex-shrink-0">
                      🏨
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">{b.hotelName}</h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_BADGE.confirmed}`}>
                          ✓ Confirmed
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">📍 {b.location} · {b.type}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">👤 {b.guestName} · {b.guestEmail}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">👥 {b.guests} guest{b.guests > 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                      ₹{(b.totalPrice ?? 0).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-gray-400">total ({n} night{n !== 1 ? 's' : ''})</p>
                  </div>
                </div>

                {/* Dates */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-800 rounded-xl p-3">
                    <p className="text-xs font-medium text-green-600 dark:text-green-400 mb-0.5">Check-in</p>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">
                      {new Date(b.checkin).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                    </p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800 rounded-xl p-3">
                    <p className="text-xs font-medium text-red-500 dark:text-red-400 mb-0.5">Check-out</p>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">
                      {new Date(b.checkout).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-xs text-gray-400">
                    Booked on {new Date(b.bookedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                  </p>
                  <button
                    onClick={() => handleCancel(b.id)}
                    className="btn-danger text-xs py-1.5 px-4"
                  >
                    Cancel Booking
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
