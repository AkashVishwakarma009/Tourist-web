import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ref, get } from 'firebase/database'
import { db } from '../firebase/config'
import MapView from '../components/MapView'
import WeatherWidget from '../components/WeatherWidget'
import HotelCard from '../components/HotelCard'
import LoadingSpinner from '../components/LoadingSpinner'

const TABS = ['Overview', 'Map', 'Hotels', 'Weather']

export default function DestinationDetail() {
  const { id }   = useParams()
  const navigate = useNavigate()

  const [destination, setDestination] = useState(null)
  const [hotels, setHotels]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [activeTab, setActiveTab]     = useState('Overview')

  useEffect(() => {
    const loadData = async () => {
      try {
        const [destSnap, hotelSnap] = await Promise.all([
          get(ref(db, `destinations/${id}`)),
          get(ref(db, 'hotels')),
        ])
        if (!destSnap.exists()) { navigate('/destinations'); return }
        setDestination({ ...destSnap.val(), id })
        if (hotelSnap.exists()) {
          const arr = Object.entries(hotelSnap.val()).map(([hid, v]) => ({ ...v, id: hid }))
          setHotels(arr)
        }
      } catch {
        navigate('/destinations')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id, navigate])

  if (loading) return <LoadingSpinner message="Loading destination…" />
  if (!destination) return null

  const nearbyHotels = hotels.filter(
    (h) => h.location?.toLowerCase() === destination.name?.toLowerCase(),
  )

  const mapMarkers = nearbyHotels.slice(0, 5).map((h) => ({
    lat:   destination.lat + (Math.random() - 0.5) * 0.02,
    lng:   destination.lng + (Math.random() - 0.5) * 0.02,
    label: h.name,
    type:  'hotel',
  }))

  return (
    <div>
      {/* Hero Image */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = `https://placehold.co/1200x500/2563eb/white?text=${encodeURIComponent(destination.name)}`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <div className="max-w-7xl mx-auto">
            <Link to="/destinations" className="text-sm text-white/70 hover:text-white mb-2 inline-block transition-colors">
              ← Back to Destinations
            </Link>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-2">{destination.name}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-white/20 text-white text-sm px-3 py-1 rounded-full backdrop-blur-sm">
                📍 {destination.category}
              </span>
              <span className="bg-white/20 text-white text-sm px-3 py-1 rounded-full backdrop-blur-sm">
                🗓️ {destination.bestTime}
              </span>
              <span className="bg-white/20 text-white text-sm px-3 py-1 rounded-full backdrop-blur-sm">
                💰 {destination.budget === 'low' ? 'Budget Friendly' : destination.budget === 'medium' ? 'Mid-Range' : 'Luxury'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-8 w-fit overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {activeTab === 'Overview' && (
              <div className="space-y-6">
                <div className="card p-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">About {destination.name}</h2>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{destination.description}</p>

                  {destination.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {destination.tags.map((tag) => (
                        <span key={tag} className="badge-blue">#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>

                {destination.attractions?.length > 0 && (
                  <div className="card p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Top Attractions</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {destination.attractions.map((attr, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                          <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold flex-shrink-0">
                            {i + 1}
                          </span>
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{attr}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Map' && (
              <div className="card p-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  📍 {destination.name} on Map
                </h2>
                <MapView
                  lat={destination.lat}
                  lng={destination.lng}
                  destinationName={destination.name}
                  markers={mapMarkers}
                  zoom={13}
                  height="450px"
                />
                <div className="flex flex-wrap gap-3 mt-4 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">🔴 Destination</span>
                  <span className="flex items-center gap-1">🟢 Hotels</span>
                </div>
              </div>
            )}

            {activeTab === 'Hotels' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  🏨 Hotels in {destination.name}
                </h2>
                {nearbyHotels.length === 0 ? (
                  <div className="card p-10 text-center">
                    <div className="text-4xl mb-3">🏨</div>
                    <p className="text-gray-500 dark:text-gray-400">No hotels listed yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {nearbyHotels.map((h) => <HotelCard key={h.id} hotel={h} />)}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Weather' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">🌦️ Weather in {destination.name}</h2>
                <WeatherWidget city={destination.name} />
                <div className="card p-5">
                  <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Best Time to Visit</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    🗓️ <strong>{destination.bestTime}</strong>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Quick Info */}
            <div className="card p-5">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Quick Info</h3>
              <div className="space-y-3 text-sm">
                {[
                  ['📍', 'Category', destination.category],
                  ['💰', 'Budget', destination.budget === 'low' ? 'Budget Friendly' : destination.budget === 'medium' ? 'Mid-Range' : 'Luxury'],
                  ['🗓️', 'Best Time', destination.bestTime],
                  ['🏨', 'Hotels Available', nearbyHotels.length],
                ].map(([icon, label, value]) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                    <span className="text-gray-500 dark:text-gray-400">{icon} {label}</span>
                    <span className="font-medium text-gray-800 dark:text-gray-200">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="card p-5 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-blue-100 dark:border-blue-800">
              <div className="text-3xl mb-3">📅</div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">Plan Your Trip</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Generate a complete day-by-day itinerary for {destination.name} in seconds.
              </p>
              <Link
                to={`/itinerary?destination=${destination.id}`}
                className="block w-full text-center btn-primary justify-center"
              >
                Generate Itinerary
              </Link>
            </div>

            {/* Nearby Hotels Preview */}
            {nearbyHotels.length > 0 && (
              <div className="card p-5">
                <h3 className="font-bold text-gray-900 dark:text-white mb-3">Top Hotels</h3>
                <div className="space-y-2">
                  {nearbyHotels.slice(0, 3).map((h) => (
                    <HotelCard key={h.id} hotel={h} compact />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
