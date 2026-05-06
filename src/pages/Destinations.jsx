import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ref, get } from 'firebase/database'
import { db } from '../firebase/config'
import DestinationCard from '../components/DestinationCard'
import LoadingSpinner from '../components/LoadingSpinner'

const CATEGORIES = ['All', 'Heritage', 'Beach', 'Adventure', 'Nature', 'City', 'Spiritual']
const BUDGETS    = ['All', 'low', 'medium', 'high']
const BUDGET_LABELS = { low: 'Budget', medium: 'Mid-Range', high: 'Luxury' }

export default function Destinations() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading]           = useState(true)
  const [search, setSearch]             = useState(searchParams.get('q') || '')
  const [category, setCategory]         = useState('All')
  const [budget, setBudget]             = useState('All')

  useEffect(() => {
    get(ref(db, 'destinations'))
      .then((snap) => {
        if (snap.exists()) {
          const arr = Object.entries(snap.val()).map(([id, v]) => ({ ...v, id }))
          setDestinations(arr)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Sync search param from URL
  useEffect(() => {
    const q = searchParams.get('q')
    if (q) setSearch(q)
  }, [searchParams])

  const filtered = destinations.filter((d) => {
    const matchSearch = !search ||
      d.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.description?.toLowerCase().includes(search.toLowerCase()) ||
      d.tags?.some((t) => t.toLowerCase().includes(search.toLowerCase()))
    const matchCat    = category === 'All' || d.category === category
    const matchBudget = budget   === 'All' || d.budget   === budget
    return matchSearch && matchCat && matchBudget
  })

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setBudget('All')
    setSearchParams({})
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="section-title">🧭 Destination Explorer</h1>
        <p className="section-subtitle">Discover India's most iconic travel destinations</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                if (!e.target.value) setSearchParams({})
              }}
              placeholder="Search by name, tag, or description…"
              className="input-field pl-10"
            />
          </div>

          {/* Category */}
          <div className="flex gap-1.5 flex-wrap">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                  category === c
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Budget */}
          <div className="flex gap-1.5 flex-wrap">
            {BUDGETS.map((b) => (
              <button
                key={b}
                onClick={() => setBudget(b)}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                  budget === b
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {b === 'All' ? '💰 All Budgets' : BUDGET_LABELS[b]}
              </button>
            ))}
          </div>
        </div>

        {(search || category !== 'All' || budget !== 'All') && (
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Showing <strong>{filtered.length}</strong> result{filtered.length !== 1 ? 's' : ''}
            </span>
            <button onClick={clearFilters} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner message="Loading destinations…" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No destinations found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Try different search terms or clear filters.</p>
          <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((d) => <DestinationCard key={d.id} destination={d} />)}
        </div>
      )}
    </div>
  )
}
