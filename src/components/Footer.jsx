import { Link } from 'react-router-dom'

const footerLinks = {
  Explore: [
    { label: 'Destinations',      to: '/destinations' },
    { label: 'Hotels & Resorts',  to: '/hotels' },
    { label: 'Itinerary Planner', to: '/itinerary' },
  ],
  Account: [
    { label: 'Login',      to: '/login' },
    { label: 'Register',   to: '/register' },
    { label: 'Saved Trips',to: '/saved-trips' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">✈️</span>
              <span className="font-extrabold text-xl text-white">TravelGuide</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              AI-powered smart tourist guide. Plan your perfect trip with intelligent itinerary generation, interactive maps, and a helpful travel chatbot — all free.
            </p>
            <div className="flex gap-3 mt-5">
              {['🌐', '📘', '🐦', '📸'].map((icon, i) => (
                <span key={i} className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-blue-600 cursor-pointer transition-colors text-base">
                  {icon}
                </span>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-white font-semibold mb-4">{section}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-sm text-gray-400 hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Smart Tourist Guide. Built with Firebase + React.
          </p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>🗺️ OpenStreetMap</span>
            <span>🔥 Firebase</span>
            <span>⚛️ React</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
