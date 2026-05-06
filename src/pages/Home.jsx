import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ref, get } from 'firebase/database'
import { db } from '../firebase/config'
import DestinationCard from '../components/DestinationCard'
import LoadingSpinner from '../components/LoadingSpinner'

const STATS = [
  { label: 'Destinations',   value: '8+',   icon: '🧭' },
  { label: 'Hotels Listed',  value: '24+',  icon: '🏨' },
  { label: 'Trips Planned',  value: '500+', icon: '✈️' },
  { label: 'Happy Travelers',value: '1K+',  icon: '😊' },
]

const FEATURES = [
  { icon: '📅', title: 'Smart Itinerary',  desc: 'Rule-based day planner tailored to your budget and duration.' },
  { icon: '💬', title: 'Travel Chatbot',   desc: 'Instant answers to all your travel questions, 24/7.' },
  { icon: '🗺️', title: 'Interactive Maps', desc: 'Explore destinations on OpenStreetMap with live markers.' },
  { icon: '🌦️', title: 'Live Weather',     desc: 'Real-time weather data to plan your trip accurately.' },
  { icon: '🔥', title: 'Firebase Powered', desc: 'Real-time data sync — content always up to date.' },
  { icon: '📄', title: 'Export PDF',        desc: 'Download your itinerary as a beautifully formatted PDF.' },
]

export default function Home() {
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading]           = useState(true)
  const [search, setSearch]             = useState('')
  const navigate = useNavigate()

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

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/destinations?q=${encodeURIComponent(search.trim())}`)
  }

  const featured = destinations.slice(0, 6)

  return (
    <div className="min-h-screen">
      {/* ── Hero ── */}
      <section className="hero-gradient text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                width:  `${Math.random() * 200 + 50}px`,
                height: `${Math.random() * 200 + 50}px`,
                top:    `${Math.random() * 100}%`,
                left:   `${Math.random() * 100}%`,
                opacity: Math.random() * 0.3,
                transform: 'translate(-50%,-50%)',
              }}
            />
          ))}
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-24 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6 border border-white/20">
            🌟 AI-Powered Smart Tourist Guide
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Explore India's Most <br />
            <span className="text-amber-300">Beautiful Destinations</span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Plan your perfect trip with smart itineraries, interactive maps, real-time weather, and an intelligent travel chatbot — all completely free.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-2 max-w-xl mx-auto">
            <div className="flex-1 relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">🔍</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destinations... (e.g. Goa, Jaipur)"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
              />
            </div>
            <button type="submit" className="bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold px-6 py-3.5 rounded-xl transition-colors text-sm flex-shrink-0">
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-5 text-sm text-blue-200">
            <span>Popular:</span>
            {['Goa', 'Jaipur', 'Kerala', 'Manali'].map((d) => (
              <Link key={d} to={`/destinations?q=${d}`} className="underline hover:text-white transition-colors">
                {d}
              </Link>
            ))}
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 60L1440 0C1200 50 900 70 720 40C540 10 240 60 0 20L0 60Z" className="fill-gray-50 dark:fill-gray-900" />
          </svg>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl mb-1">{s.icon}</div>
                <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{s.value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Destinations ── */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">Featured Destinations</h2>
            <p className="section-subtitle">Hand-picked places for every type of traveler</p>
          </div>
          <Link to="/destinations" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            View all →
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading destinations…" />
        ) : featured.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🌍</div>
            <p className="text-gray-500 dark:text-gray-400 mb-4">No destinations yet. Seed demo data from the Admin panel.</p>
            <Link to="/admin" className="btn-primary">Go to Admin →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((d) => <DestinationCard key={d.id} destination={d} />)}
          </div>
        )}
      </section>

      {/* ── Features ── */}
      <section className="bg-gradient-to-b from-blue-50 to-white dark:from-gray-800/50 dark:to-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="section-title">Everything You Need to Travel Smart</h2>
            <p className="section-subtitle">Powerful features — all free, no paid APIs</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-6 hover:-translate-y-1 transition-transform duration-300">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="hero-gradient py-16 text-center text-white">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Ready to Start Your Adventure?</h2>
          <p className="text-blue-100 mb-8">Generate a complete day-by-day itinerary in seconds with our smart planner.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/itinerary" className="bg-amber-400 hover:bg-amber-500 text-gray-900 font-bold px-8 py-3.5 rounded-xl transition-colors">
              🗺️ Plan Your Trip
            </Link>
            <Link to="/register" className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors">
              👤 Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
