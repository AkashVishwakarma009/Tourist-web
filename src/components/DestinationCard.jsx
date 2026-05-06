import { Link } from 'react-router-dom'

const BUDGET_COLORS = {
  low:    'badge-green',
  medium: 'badge-blue',
  high:   'badge-amber',
}

const CATEGORY_ICONS = {
  Heritage:  '🏛️',
  Beach:     '🏖️',
  Adventure: '🏔️',
  Nature:    '🌿',
  City:      '🏙️',
  Spiritual: '🕌',
}

export default function DestinationCard({ destination }) {
  const { id, name, description, category, budget, bestTime, image } = destination

  return (
    <div className="card group cursor-pointer hover:-translate-y-1 transition-all duration-300">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={image || `https://source.unsplash.com/800x600/?${name},india`}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = `https://placehold.co/800x480/2563eb/white?text=${encodeURIComponent(name)}`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          <span className={BUDGET_COLORS[budget] || 'badge-blue'}>
            {budget === 'low' ? '💚 Budget' : budget === 'medium' ? '🔵 Mid-Range' : '⭐ Luxury'}
          </span>
        </div>
        <div className="absolute top-3 right-3 bg-white/90 dark:bg-gray-900/80 rounded-full px-2 py-1 text-xs font-semibold text-gray-700 dark:text-gray-200">
          {CATEGORY_ICONS[category] || '📍'} {category}
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{description}</p>

        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mb-4">
          <span>🗓️</span>
          <span>Best time: <strong className="text-gray-700 dark:text-gray-300">{bestTime}</strong></span>
        </div>

        <Link
          to={`/destinations/${id}`}
          className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 rounded-xl transition-colors"
        >
          Explore →
        </Link>
      </div>
    </div>
  )
}
