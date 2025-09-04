import React, { useState, useEffect, useCallback } from "react";
import { Search, MapPin, Wind, Droplets, Thermometer, Eye, Calendar } from "lucide-react";

// Define the expected argument shape
interface SearchWeatherParams {
  city: string;
}

// Mock API functions for demo
const searchWeatherAPI = async ({ city }: SearchWeatherParams) => {
  // Use it (even just for logging) so TS doesn’t warn
  console.log("Searching weather for:", city);

  await new Promise(resolve => setTimeout(resolve, 1000));
  return { success: true };
};
// Define the type for params
interface ListWeatherSnapshotsParams {
  page: number;
  limit: number;
}

// Mock API functions for demo
const listWeatherSnapshotsAPI = async ({ page, limit }: ListWeatherSnapshotsParams) => {
  console.log("Fetching snapshots - page:", page, "limit:", limit);

  await new Promise(resolve => setTimeout(resolve, 500));
  return {
    items: [
      {
        id: 1,
        city: "London, GB",
        temperature: 7,
        description: "Light Drizzle",
        windSpeed: 4.12,
        humidity: 81,
        high: 9,
        low: 7,
        visibility: 10,
        createdAt: "2024-09-04T10:30:00Z"
      },
      {
        id: 2,
        city: "New York, US",
        temperature: 22,
        description: "Partly Cloudy",
        windSpeed: 8.5,
        humidity: 65,
        high: 25,
        low: 18,
        visibility: 15,
        createdAt: "2024-09-04T09:15:00Z"
      },
      {
        id: 3,
        city: "Tokyo, JP",
        temperature: 28,
        description: "Sunny",
        windSpeed: 3.2,
        humidity: 55,
        high: 30,
        low: 24,
        visibility: 20,
        createdAt: "2024-09-04T08:45:00Z"
      },
      {
        id: 4,
        city: "Paris, FR",
        temperature: 15,
        description: "Overcast",
        windSpeed: 6.8,
        humidity: 70,
        high: 18,
        low: 12,
        visibility: 12,
        createdAt: "2024-09-04T07:20:00Z"
      }
    ]
  };
};

interface WeatherSnapshot {
  id: number;
  city: string;
  temperature: number;
  description: string;
  windSpeed: number;
  humidity: number;
  high?: number;
  low?: number;
  visibility?: number;
  createdAt: string;
}

const WeatherDashboard: React.FC = () => {
  const [city, setCity] = useState("");
  const [snapshots, setSnapshots] = useState<WeatherSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  // Fetch stored snapshots
  const fetchSnapshots = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listWeatherSnapshotsAPI({ page: 1, limit: 5 });
      setSnapshots(data.items || []);
    } catch (error) {
      console.error("Failed to fetch snapshots", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSnapshots();
  }, [fetchSnapshots]);

  // Handle search
  const handleSearch = async () => {
    if (!city.trim()) return;
    setSearchLoading(true);
    try {
      await searchWeatherAPI({ city });
      await fetchSnapshots(); // refresh list
      setCity(""); // clear input
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setSearchLoading(false);
    }
  };

  // Handle enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Get weather icon
  const getWeatherIcon = (description: string, temp: number) => {
    const desc = description.toLowerCase();
    if (desc.includes('rain') || desc.includes('drizzle')) {
      return (
        <div className="relative">
          <div className="w-16 h-12 bg-gray-400 rounded-full opacity-80"></div>
          <div className="absolute top-8 left-2 w-1 h-3 bg-blue-400 rounded-full"></div>
          <div className="absolute top-8 left-5 w-1 h-4 bg-blue-400 rounded-full"></div>
          <div className="absolute top-8 left-8 w-1 h-3 bg-blue-400 rounded-full"></div>
        </div>
      );
    }
    if (desc.includes('sunny') || desc.includes('clear')) {
      return <div className="w-16 h-16 bg-yellow-400 rounded-full shadow-lg"></div>;
    }
    if (desc.includes('cloud') || desc.includes('overcast')) {
      return <div className="w-16 h-12 bg-gray-400 rounded-full opacity-80"></div>;
    }
    if (desc.includes('partly')) {
      return (
        <div className="relative">
          <div className="w-12 h-12 bg-yellow-400 rounded-full absolute top-0 right-0"></div>
          <div className="w-14 h-10 bg-gray-300 rounded-full absolute bottom-0 left-0"></div>
        </div>
      );
    }
    return <div className="w-16 h-12 bg-gray-300 rounded-full"></div>;
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-light text-gray-800 mb-2">Weather Dashboard</h1>
          <p className="text-gray-600">Current weather conditions and forecasts</p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search for a city..."
                className="w-full pl-12 pr-4 py-3 text-lg border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                disabled={searchLoading}
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={searchLoading || !city.trim()}
              className="px-8 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {searchLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                "Search"
              )}
            </button>
          </div>
        </div>

        {/* Weather Cards Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : snapshots.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
              <MapPin className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-medium mb-2">No weather data found</h3>
            <p>Search for a city to view weather information</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {snapshots.map((snap, index) => (
              <div
                key={snap.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-300"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: 'fadeInUp 0.6s ease-out forwards'
                }}
              >
                {/* City and Temperature */}
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-light text-gray-800 mb-2">{snap.city}</h2>
                  <div className="flex items-center justify-center gap-6 mb-4">
                    <div className="text-6xl font-light text-gray-800">
                      {snap.temperature}°
                    </div>
                    <div className="flex-shrink-0">
                      {getWeatherIcon(snap.description, snap.temperature)}
                    </div>
                  </div>
                  <p className="text-lg text-gray-600 font-medium">{snap.description}</p>
                </div>

                {/* Weather Details */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                      <Wind className="w-4 h-4" />
                      <span className="text-xs font-medium">WIND</span>
                    </div>
                    <div className="text-sm font-medium text-gray-800">
                      {snap.windSpeed} m/s
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                      <Droplets className="w-4 h-4" />
                      <span className="text-xs font-medium">HUMIDITY</span>
                    </div>
                    <div className="text-sm font-medium text-gray-800">
                      {snap.humidity}%
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                      <Thermometer className="w-4 h-4" />
                      <span className="text-xs font-medium">HIGH/LOW</span>
                    </div>
                    <div className="text-sm font-medium text-gray-800">
                      {snap.high || snap.temperature + 3}°/{snap.low || snap.temperature - 2}°
                    </div>
                  </div>
                </div>

                {/* Additional Info */}
                {snap.visibility && (
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      <span>Visibility: {snap.visibility} km</span>
                    </div>
                  </div>
                )}

                {/* Timestamp */}
                <div className="flex items-center gap-1 text-xs text-gray-400 pt-4 border-t border-gray-100">
                  <Calendar className="w-3 h-3" />
                  <span>Updated {formatDate(snap.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    <style>{`
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`}</style>

    </div>
  );
};

export default WeatherDashboard;