import { useState } from "react"

// --- API helpers ---
async function geocodeCity(city) {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city
    )}&count=1`
  )
  const data = await res.json()
  if (!data.results || data.results.length === 0) return null
  return data.results[0]
}

async function fetchWeather(lat, lon) {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius&windspeed_unit=kmh&timezone=auto`
  )
  const data = await res.json()
  return data.current_weather
}

// --- Main App ---
function App() {
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [weather, setWeather] = useState(null)
  const [location, setLocation] = useState(null)

  // Search by city
  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    setError("")
    setWeather(null)
    setLoading(true)
    try {
      const geo = await geocodeCity(query)
      if (!geo) throw new Error("City not found")
      setLocation({ name: geo.name, country: geo.country })
      const w = await fetchWeather(geo.latitude, geo.longitude)
      setWeather(w)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Use browser location
  function handleUseLocation() {
    setError("")
    setWeather(null)
    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords
          const w = await fetchWeather(latitude, longitude)
          setWeather(w)
          setLocation({ name: "Current location" })
        } catch (err) {
          setError("Could not fetch weather for location")
        } finally {
          setLoading(false)
        }
      },
      () => {
        setLoading(false)
        setError("Location permission denied")
      }
    )
  }

  return (
    <div className="min-h-screen bg-sky-50 flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-4">🌤️ Weather Now</h1>

      {/* Search form */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter city (e.g., Mumbai)"
          className="p-2 rounded border border-gray-300"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Search
        </button>
      </form>

      {/* Use my location button */}
      <button
        onClick={handleUseLocation}
        className="mb-4 px-4 py-2 bg-green-600 text-white rounded"
      >
        Use My Location
      </button>

      {/* States */}
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {/* Weather card */}
      {weather && location && (
        <div className="bg-white rounded-lg shadow p-4 w-72 text-center">
          <h2 className="text-xl font-semibold">
            {location.name}
            {location.country ? `, ${location.country}` : ""}
          </h2>
          <p className="text-4xl font-bold my-2">
            {Math.round(weather.temperature)}°C
          </p>
          <p>💨 {Math.round(weather.windspeed)} km/h</p>
          <p className="text-gray-500 text-sm">
            {new Date(weather.time).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  )
}

export default App

