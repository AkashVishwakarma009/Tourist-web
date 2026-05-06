import { useState } from 'react'
import { ref, push, set } from 'firebase/database'
import { getAuth } from 'firebase/auth'
import { db } from '../firebase/config'
import toast from 'react-hot-toast'

const TYPE_BADGES = {
  Budget:    'badge-green',
  'Mid-Range':'badge-blue',
  Luxury:    'badge-amber',
}

function BookingModal({ hotel, onClose }) {
  const [name, setName]   = useState('')
  const [email, setEmail] = useState('')
  const [checkin, setCheckin]   = useState('')
  const [checkout, setCheckout] = useState('')
  const [guests, setGuests]     = useState(1)

  const nights = checkin && checkout
    ? Math.max(0, Math.ceil((new Date(checkout) - new Date(checkin)) / 86400000))
    : 0
  const total  = nights * hotel.price

  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (nights <= 0) { toast.error('Check-out must be after check-in'); return }
    setSaving(true)
    try {
      const auth = getAuth()
      const uid  = auth.currentUser?.uid
      if (!uid) { toast.error('Please log in to book a hotel'); setSaving(false); return }
      const newRef = push(ref(db, `users/${uid}/bookings`))
      await set(newRef, {
        hotelName:  hotel.name,
        location:   hotel.location,
        type:       hotel.type,
        pricePerNight: hotel.price,
        totalPrice: total,
        checkin,
        checkout,
        guests,
        guestName:  name,
        guestEmail: email,
        bookedAt:   new Date().toISOString(),
      })
      toast.success(`Booking confirmed at ${hotel.name}! 🎉 Check "My Bookings" to view it.`)
      onClose()
    } catch {
      toast.error('Failed to save booking')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-2xl p-5 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">Book {hotel.name}</h2>
              <p className="text-blue-100 text-sm mt-0.5">📍 {hotel.location} · {hotel.type}</p>
            </div>
            <button onClick={onClose} className="text-blue-200 hover:text-white text-2xl leading-none">×</button>
          </div>
          <div className="mt-3 bg-white/20 rounded-xl px-4 py-2 text-sm font-semibold">
            ₹{hotel.price.toLocaleString('en-IN')} / night
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Check-in</label>
              <input required type="date" value={checkin} min={new Date().toISOString().split('T')[0]} onChange={(e) => setCheckin(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Check-out</label>
              <input required type="date" value={checkout} min={checkin || new Date().toISOString().split('T')[0]} onChange={(e) => setCheckout(e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Guests</label>
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="input-field">
              {[1,2,3,4,5,6].map((n) => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}
            </select>
          </div>

          {nights > 0 && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                <span>₹{hotel.price.toLocaleString('en-IN')} × {nights} night{nights > 1 ? 's' : ''}</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">
              {saving ? '⏳ Saving…' : '✅ Confirm Booking'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary px-4">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function HotelCard({ hotel, compact = false }) {
  const [showModal, setShowModal] = useState(false)
  const { name, location, price, rating, type, amenities = [] } = hotel

  const stars = Array.from({ length: 5 }, (_, i) => (
    <span key={i} className={i < rating ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'}>★</span>
  ))

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-xl flex-shrink-0">
          🏨
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{name}</p>
          <div className="flex items-center gap-2">
            <span className="text-xs">{stars}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">₹{price.toLocaleString('en-IN')}/night</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card p-5">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">
          🏨
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{name}</h3>
            <span className={TYPE_BADGES[type] || 'badge-blue'}>{type}</span>
          </div>

          <div className="flex items-center gap-1 mt-1 mb-3">
            {stars}
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">{rating}/5</span>
          </div>

          <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 mb-3">
            <span>📍</span>
            <span>{location}</span>
          </div>

          {amenities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {amenities.slice(0, 4).map((a) => (
                <span key={a} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                  {a}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700 mt-1">
        <div>
          <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
            ₹{price.toLocaleString('en-IN')}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">/night</span>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary text-xs py-1.5 px-4">
          Book Now
        </button>
      </div>

      {showModal && <BookingModal hotel={hotel} onClose={() => setShowModal(false)} />}
    </div>
  )
}
