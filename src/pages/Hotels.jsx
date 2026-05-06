import { useState, useEffect } from 'react'
import { ref, get } from 'firebase/database'
import { db } from '../firebase/config'
import HotelCard from '../components/HotelCard'
import LoadingSpinner from '../components/LoadingSpinner'

const LOCATIONS = ['All Locations']
const TYPES     = ['All Types', 'Budget', 'Mid-Range', 'Luxury']
const SORT_OPTIONS = [
  { value: 'rating-desc',  label: 'Rating: High to Low' },
  { value: 'price-asc',    label: 'Price: Low to High' },
  { value: 'price-desc',   label: 'Price: High to Low' },
]

export default function Hotels() {
  const [hotels, setHotels]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [location, setLocation]   = useState('All Locations')
  const [type, setType]           = useState('All Types')
  const [sort, setSort]           = useState('rating-desc')
  const [maxPrice, setMaxPrice]   = useState(30000)
  const [locations, setLocations] = useState(['All Locations'])

  useEffect(() => {
    get(ref(db, 'hotels'))
      .then((snap) => {
        if (snap.exists()) {
          const arr = Object.entries(snap.val()).map(([id, v]) => ({ ...v, id }))
          setHotels(arr)
          const locs = ['All Locations', ...new Set(arr.map((h) => h.location).filter(Boolean))]
          setLocations(locs)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = hotels
    .filter((h) => {
      const matchSearch   = !search || h.name?.toLowerCase().includes(search.toLowerCase()) || h.location?.toLowerCase().includes(search.toLowerCase())
      const matchLocation = location === 'All Locations' || h.location === location
      const matchType     = type === 'All Types' || h.type === type
      const matchPrice    = h.price <= maxPrice
      return matchSearch && matchLocation && matchType && matchPrice
    })
    .sort((a, b) => {
      if (sort === 'price-asc')    return a.price - b.price
      if (sort === 'price-desc')   return b.price - a.price
      if (sort === 'rating-desc')  return b.rating - a.rating
      return 0
    })

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="section-title">🏨 Hotels & Resorts</h1>
        <p className="section-subtitle">Find the perfect accommodation for your trip</p>
      </div>

      {/* Filters */}
      <div className="card p-5 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hotels…"
              className="input-field pl-10"
            />
          </div>

          {/* Location */}
          <select value={location} onChange={(e) => setLocation(e.target.value)} className="input-field">
            {locations.map((l) => <option key={l}>{l}</option>)}
          </select>

          {/* Type */}
          <select value={type} onChange={(e) => setType(e.target.value)} className="input-field">
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>

          {/* Sort */}
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field">
            {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {/* Price Range */}
        <div className="mt-4">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center justify-between mb-2">
            <span>Max Price per Night</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">₹{maxPrice.toLocaleString('en-IN')}</span>
          </label>
          <input
            type="range"
            min="500"
            max="30000"
            step="500"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>₹500</span>
            <span>₹30,000</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            <strong>{filtered.length}</strong> hotel{filtered.length !== 1 ? 's' : ''} found
          </span>
          <button
            onClick={() => { setSearch(''); setLocation('All Locations'); setType('All Types'); setSort('rating-desc'); setMaxPrice(30000) }}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Reset filters
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading hotels…" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🏨</div>
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No hotels found</h3>
          <p className="text-gray-500 dark:text-gray-400">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((h) => <HotelCard key={h.id} hotel={h} />)}
        </div>
      )}
    </div>
  )
}
