import { useState, useEffect } from 'react'

const STATIC_WEATHER = {
  Delhi:    { temp: 24, condition: 'Partly Cloudy',  icon: '⛅', humidity: 48, wind: 12 },
  Goa:      { temp: 29, condition: 'Sunny',           icon: '☀️', humidity: 72, wind: 18 },
  Jaipur:   { temp: 27, condition: 'Clear',           icon: '☀️', humidity: 35, wind: 10 },
  Mumbai:   { temp: 30, condition: 'Humid',           icon: '🌤', humidity: 80, wind: 22 },
  Kerala:   { temp: 27, condition: 'Showers',         icon: '🌦', humidity: 85, wind: 15 },
  Manali:   { temp: 8,  condition: 'Cold & Clear',    icon: '❄️', humidity: 55, wind: 8  },
  Varanasi: { temp: 25, condition: 'Hazy',            icon: '🌫', humidity: 55, wind: 6  },
  Agra:     { temp: 26, condition: 'Clear',           icon: '☀️', humidity: 40, wind: 9  },
}

export default function WeatherWidget({ city = 'Delhi' }) {
  const [weather, setWeather]   = useState(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    setLoading(true)
    const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY

    if (apiKey && apiKey !== 'your_openweather_key_here') {
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},IN&appid=${apiKey}&units=metric`,
      )
        .then((r) => r.json())
        .then((data) => {
          if (data.cod === 200) {
            setWeather({
              temp:      Math.round(data.main.temp),
              condition: data.weather[0]?.description || 'N/A',
              icon:      '🌡️',
              humidity:  data.main.humidity,
              wind:      Math.round(data.wind.speed * 3.6), // m/s → km/h
            })
          } else {
            setWeather(STATIC_WEATHER[city] || STATIC_WEATHER.Delhi)
          }
        })
        .catch(() => setWeather(STATIC_WEATHER[city] || STATIC_WEATHER.Delhi))
        .finally(() => setLoading(false))
    } else {
      setTimeout(() => {
        setWeather(STATIC_WEATHER[city] || {
          temp: 25, condition: 'Clear', icon: '☀️', humidity: 50, wind: 10,
        })
        setLoading(false)
      }, 400)
    }
  }, [city])

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl p-5 animate-pulse">
        <div className="h-5 bg-white/30 rounded w-2/3 mb-3" />
        <div className="h-10 bg-white/30 rounded w-1/2" />
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-5 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-blue-100">📍 {city}</p>
          <div className="flex items-end gap-2 mt-1">
            <span className="text-4xl font-bold">{weather.temp}°C</span>
            <span className="text-3xl">{weather.icon}</span>
          </div>
          <p className="text-sm text-blue-100 capitalize mt-1">{weather.condition}</p>
        </div>
        <div className="text-right space-y-2">
          <div className="bg-white/20 rounded-xl px-3 py-1.5 text-sm">
            💧 {weather.humidity}% humidity
          </div>
          <div className="bg-white/20 rounded-xl px-3 py-1.5 text-sm">
            💨 {weather.wind} km/h
          </div>
        </div>
      </div>
      {!import.meta.env.VITE_OPENWEATHER_API_KEY && (
        <p className="text-xs text-blue-200 mt-3 border-t border-white/20 pt-2">
          ⚡ Demo data — add OpenWeather API key for live weather
        </p>
      )}
    </div>
  )
}
