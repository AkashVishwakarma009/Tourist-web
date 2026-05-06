import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { ref, get } from 'firebase/database'
import { db } from '../../firebase/config'
import ManageDestinations from './ManageDestinations'
import ManageHotels from './ManageHotels'
import ManageChatbot from './ManageChatbot'
import ManageUsers from './ManageUsers'
import { destinations as seedDests, hotels as seedHotels, chatbotQA as seedQA } from '../../data/seedData'
import { set as dbSet, ref as dbRef } from 'firebase/database'
import toast from 'react-hot-toast'

const NAV = [
  { to: '/admin',              icon: '📊', label: 'Dashboard'     },
  { to: '/admin/destinations', icon: '🧭', label: 'Destinations'  },
  { to: '/admin/hotels',       icon: '🏨', label: 'Hotels'        },
  { to: '/admin/chatbot',      icon: '💬', label: 'Chatbot QA'    },
  { to: '/admin/users',        icon: '👥', label: 'Users'         },
]

function Dashboard({ stats }) {
  const [seeding, setSeeding] = useState(false)

  const handleSeed = async () => {
    if (!window.confirm('This will overwrite ALL destinations, hotels, and chatbot data with demo data. Continue?')) return
    setSeeding(true)
    try {
      // Convert arrays to objects keyed by id
      const destObj = Object.fromEntries(seedDests.map((d) => [d.id, d]))
      const hotObj  = Object.fromEntries(seedHotels.map((h) => [h.id, h]))
      const qaObj   = Object.fromEntries(seedQA.map((q) => [q.id, q]))
      await Promise.all([
        dbSet(dbRef(db, 'destinations'), destObj),
        dbSet(dbRef(db, 'hotels'),       hotObj),
        dbSet(dbRef(db, 'chatbotQA'),    qaObj),
      ])
      toast.success('Demo data seeded successfully! 🎉')
      window.location.reload()
    } catch {
      toast.error('Failed to seed data')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">📊 Dashboard</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Destinations', value: stats.destinations, icon: '🧭', color: 'blue'   },
          { label: 'Hotels',       value: stats.hotels,       icon: '🏨', color: 'green'  },
          { label: 'Chatbot QA',   value: stats.chatbot,      icon: '💬', color: 'purple' },
          { label: 'Users',        value: stats.users,        icon: '👥', color: 'orange' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className="text-3xl font-extrabold text-gray-900 dark:text-white">{s.value}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Seed data section */}
      <div className="card p-6 border-2 border-dashed border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/10">
        <div className="flex items-start gap-4">
          <div className="text-4xl">🌱</div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 dark:text-white mb-1">Seed Demo Data</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              Populate your Firebase Realtime Database with 8 destinations (Delhi, Goa, Jaipur, Mumbai, Kerala, Manali, Varanasi, Agra), 24 hotels, and 13 chatbot QA pairs.
            </p>
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2 rounded-xl transition-colors disabled:opacity-50"
            >
              {seeding ? '⏳ Seeding…' : '🚀 Seed Demo Data'}
            </button>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {NAV.slice(1).map((n) => (
          <Link key={n.to} to={n.to} className="card p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
            <span className="text-3xl">{n.icon}</span>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">Manage {n.label}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Add, edit, or delete entries</p>
            </div>
            <span className="ml-auto text-gray-400">→</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function AdminPanel() {
  const location = useLocation()
  const [stats, setStats] = useState({ destinations: 0, hotels: 0, chatbot: 0, users: 0 })

  useEffect(() => {
    Promise.all([
      get(ref(db, 'destinations')),
      get(ref(db, 'hotels')),
      get(ref(db, 'chatbotQA')),
      get(ref(db, 'users')),
    ]).then(([d, h, c, u]) => {
      setStats({
        destinations: d.exists() ? Object.keys(d.val()).length : 0,
        hotels:       h.exists() ? Object.keys(h.val()).length : 0,
        chatbot:      c.exists() ? Object.keys(c.val()).length : 0,
        users:        u.exists() ? Object.keys(u.val()).length : 0,
      })
    })
  }, [location.pathname])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-xl">⚙️</div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Admin Panel</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage all content and users</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <nav className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            {NAV.map((n) => {
              const active = location.pathname === n.to || (n.to !== '/admin' && location.pathname.startsWith(n.to))
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-4 ${
                    active
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <span>{n.icon}</span>{n.label}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-4">
          <div className="card p-6">
            <Routes>
              <Route index element={<Dashboard stats={stats} />} />
              <Route path="destinations" element={<ManageDestinations />} />
              <Route path="hotels"       element={<ManageHotels />} />
              <Route path="chatbot"      element={<ManageChatbot />} />
              <Route path="users"        element={<ManageUsers />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  )
}
