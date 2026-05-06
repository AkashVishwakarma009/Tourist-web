import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'

// Fix default Leaflet icon paths broken by bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom colored icon factory
function makeIcon(color = 'blue') {
  const colors = {
    blue:   '#2563eb',
    red:    '#ef4444',
    green:  '#10b981',
    orange: '#f59e0b',
  }
  const hex = colors[color] || colors.blue
  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="24" height="36">
      <path fill="${hex}" stroke="white" stroke-width="1.5"
        d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24S24 21 24 12C24 5.4 18.6 0 12 0z"/>
      <circle cx="12" cy="12" r="5" fill="white"/>
    </svg>`)
  return new L.Icon({
    iconUrl: `data:image/svg+xml,${svg}`,
    iconSize: [24, 36],
    iconAnchor: [12, 36],
    popupAnchor: [0, -36],
  })
}

// Component to recenter map when center changes
function RecenterMap({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lng], map.getZoom())
  }, [lat, lng, map])
  return null
}

/**
 * @param {number}  lat
 * @param {number}  lng
 * @param {string}  destinationName
 * @param {Array}   markers  - [{ lat, lng, label, type: 'hotel'|'attraction'|'restaurant' }]
 * @param {number}  zoom
 * @param {string}  height   - CSS height string
 */
export default function MapView({
  lat = 20.5937,
  lng = 78.9629,
  destinationName = 'India',
  markers = [],
  zoom = 13,
  height = '400px',
}) {
  const [ready, setReady] = useState(false)

  // Leaflet needs the DOM — defer render
  useEffect(() => { setReady(true) }, [])

  if (!ready) {
    return (
      <div
        className="flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-2xl"
        style={{ height }}
      >
        <span className="text-gray-400">Loading map…</span>
      </div>
    )
  }

  const iconMap = {
    attraction: makeIcon('blue'),
    hotel:      makeIcon('green'),
    restaurant: makeIcon('orange'),
    default:    makeIcon('red'),
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm" style={{ height }}>
      <MapContainer
        center={[lat, lng]}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <RecenterMap lat={lat} lng={lng} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Main destination marker */}
        <Marker position={[lat, lng]} icon={makeIcon('red')}>
          <Popup>
            <strong>📍 {destinationName}</strong>
          </Popup>
        </Marker>

        {/* Extra markers */}
        {markers.map((m, i) => (
          <Marker
            key={i}
            position={[m.lat, m.lng]}
            icon={iconMap[m.type] || iconMap.default}
          >
            <Popup>
              <div className="text-sm">
                <strong>{m.label}</strong>
                {m.type && <div className="text-gray-500 capitalize">{m.type}</div>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
