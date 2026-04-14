import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Area, AreaChart, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Cloud, CloudRain, Sun, Wind, Droplets, Search, Heart, Settings } from 'lucide-react';
import * as weatherAPI from '../services/weatherAPI';
import {
  toggleFavorite,
  setUnit,
  setCurrentWeather,
  setForecast,
  setHourly,
  setLoading,
  setError
} from '../store/weatherSlice';

// Weather Icon Component
const WeatherIcon = ({ condition, size = 24 }) => {
  const iconProps = { size, className: 'weather-icon' };
  switch (condition?.toLowerCase()) {
    case 'sunny':
    case 'clear':
      return <Sun {...iconProps} className="weather-icon sunny" />;
    case 'rainy':
    case 'rain':
      return <CloudRain {...iconProps} className="weather-icon rainy" />;
    case 'cloudy':
    case 'cloud':
    case 'partly cloudy':
      return <Cloud {...iconProps} className="weather-icon cloudy" />;
    default:
      return <Sun {...iconProps} className="weather-icon default" />;
  }
};

// Weather Card Component
const WeatherCard = ({ city, data, onClick, isFavorite, onFavoriteToggle, unit }) => {
  return (
    <div className="weather-card" onClick={onClick}>
      <div className="card-header">
        <div>
          <h3 className="card-title">{city}</h3>
          <p className="card-date">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
        </div>
        <button
          className="favorite-btn"
          onClick={(e) => { e.stopPropagation(); onFavoriteToggle(); }}
        >
          <Heart size={20} fill={isFavorite ? '#ef4444' : 'none'} className={isFavorite ? 'favorite-active' : 'favorite-inactive'} />
        </button>
      </div>

      <div className="card-main-weather">
        <WeatherIcon condition={data.condition} size={50} />
        <div>
          <div className="card-temp">{data.temp}°{unit}</div>
          <p className="card-condition">{data.condition}</p>
        </div>
      </div>

      <div className="card-stats-grid">
        <div className="card-stat">
          <Droplets size={16} className="stat-icon text-blue" />
          <span>{data.humidity}% humidity</span>
        </div>
        <div className="card-stat">
          <Wind size={16} className="stat-icon text-slate" />
          <span>{data.windSpeed} km/h</span>
        </div>
      </div>

      <div className="card-footer">
        <p>Feels like {data.feelsLike}°{unit}</p>
      </div>
    </div>
  );
};

// Detailed View Component
const DetailedView = ({ city, weather, forecast, hourly, unit, onClose }) => {
  const [activeTab, setActiveTab] = useState('forecast');

  return (
    <div className="modal-overlay">
      <div className="modal-content detailed-modal-content">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{city}</h2>
            <p className="modal-subtitle">Current: {weather.temp}°{unit} • {weather.condition}</p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Current Weather Stats */}
          <div className="detailed-stats">
            <div className="detailed-stat-box">
              <p className="stat-label">Humidity</p>
              <p className="stat-value">{weather.humidity}%</p>
            </div>
            <div className="detailed-stat-box">
              <p className="stat-label">Wind Speed</p>
              <p className="stat-value">{weather.windSpeed} km/h</p>
            </div>
            <div className="detailed-stat-box">
              <p className="stat-label">Pressure</p>
              <p className="stat-value">{weather.pressure} mb</p>
            </div>
            <div className="detailed-stat-box">
              <p className="stat-label">UV Index</p>
              <p className="stat-value">{weather.uvIndex}</p>
            </div>
            <div className="detailed-stat-box">
              <p className="stat-label">Dew Point</p>
              <p className="stat-value">{weather.dewPoint}°{unit}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs-container">
            <button
              onClick={() => setActiveTab('forecast')}
              className={`tab-btn ${activeTab === 'forecast' ? 'active' : ''}`}
            >
              7-Day Forecast
            </button>
            <button
              onClick={() => setActiveTab('hourly')}
              className={`tab-btn ${activeTab === 'hourly' ? 'active' : ''}`}
            >
              Hourly Forecast
            </button>
          </div>

          {/* 7-Day Forecast */}
          {activeTab === 'forecast' && (
            <div className="tab-content">
              <div className="chart-container">
                <ResponsiveContainer width='100%' height={300}>
                  <AreaChart data={forecast}>
                    <defs>
                      <linearGradient id='colorTemp' x1='0' y1='0' x2='0' y2='1'>
                        <stop offset='5%' stopColor='#3b82f6' stopOpacity={0.8} />
                        <stop offset='95%' stopColor='#3b82f6' stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray='3 3' stroke='var(--color-border)' />
                    <XAxis dataKey='date' stroke='var(--color-text-secondary)' />
                    <YAxis stroke='var(--color-text-secondary)' />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--color-background-primary)', borderColor: 'var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)' }}
                    />
                    <Area type='monotone' dataKey='high' stroke='#3b82f6' fillOpacity={1} fill='url(#colorTemp)' />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="forecast-grid">
                {forecast.map((day, idx) => (
                  <div key={idx} className="forecast-card">
                    <div className="forecast-header">
                      <div>
                        <p className="forecast-date">{day.date}</p>
                        <p className="forecast-condition">{day.condition}</p>
                      </div>
                      <WeatherIcon condition={day.condition} size={28} />
                    </div>
                    <div className="forecast-stats">
                      <div>
                        <p className="stat-label">High</p>
                        <p className="stat-value-small">{day.high}°</p>
                      </div>
                      <div>
                        <p className="stat-label">Low</p>
                        <p className="stat-value-small">{day.low}°</p>
                      </div>
                      <div>
                        <p className="stat-label">Rain</p>
                        <p className="stat-value-small">{day.precipitation}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hourly Forecast */}
          {activeTab === 'hourly' && (
            <div className="tab-content">
              <div className="chart-container">
                <ResponsiveContainer width='100%' height={300}>
                  <LineChart data={hourly}>
                    <CartesianGrid strokeDasharray='3 3' stroke='var(--color-border)' />
                    <XAxis dataKey='time' stroke='var(--color-text-secondary)' />
                    <YAxis stroke='var(--color-text-secondary)' />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--color-background-primary)', borderColor: 'var(--color-border)', borderRadius: '8px', color: 'var(--color-text-primary)' }}
                    />
                    <Legend />
                    <Line type='monotone' dataKey='temp' stroke='#3b82f6' dot={false} strokeWidth={3} />
                    <Line type='monotone' dataKey='humidity' stroke='#8b5cf6' dot={false} strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Search Component
const SearchBar = ({ onSelectCity }) => {
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  const handleSearch = async (value) => {
    setQuery(value);
    if (value.length > 0) {
      try {
        const results = await weatherAPI.searchCities(value);
        setSearchResults(results);
        setShowResults(true);
      } catch (error) {
        console.error('Search error:', error);
      }
    } else {
      setShowResults(false);
    }
  };

  return (
    <div className="search-container">
      <div className="search-input-wrapper">
        <Search className="search-icon" size={20} />
        <input
          type="text"
          placeholder="Search cities..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => query && setShowResults(true)}
          className="search-input"
        />
      </div>

      {showResults && searchResults.length > 0 && (
        <div className="search-dropdown">
          {searchResults.map((city, idx) => (
            <button
              key={idx}
              onClick={() => {
                onSelectCity(city.name);
                setQuery('');
                setShowResults(false);
              }}
              className="search-item"
            >
              <p className="search-item-name">{city.name}</p>
              <p className="search-item-country">{city.country}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// Settings Component
const SettingsModal = ({ unit, onUnitChange, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content settings-modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Settings</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="settings-section">
            <label className="settings-label">Temperature Unit</label>
            <div className="settings-options">
              {['C', 'F'].map(u => (
                <button
                  key={u}
                  onClick={() => onUnitChange(u)}
                  className={`settings-btn ${unit === u ? 'active' : ''}`}
                >
                  °{u}
                </button>
              ))}
            </div>
          </div>

          <div className="settings-footer">
            <p>Weather data is cached for 60 seconds to reduce API calls. Favorites are saved locally.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Component
export default function Dashboard() {
  const dispatch = useDispatch();
  const { currentWeatherData, forecastData, hourlyData, favorites, unit, lastUpdated, error } = useSelector((state) => state.weather);

  const [showDetailedView, setShowDetailedView] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [detailedData, setDetailedData] = useState(null);

  const fetchWeatherData = async (city) => {
    dispatch(setLoading(true));
    try {
      const weather = await weatherAPI.getCurrentWeather(city, unit);
      const forecast = await weatherAPI.getForecast(city, unit);
      const hourly = await weatherAPI.getHourlyForecast(city, unit);

      dispatch(setCurrentWeather({ city, data: weather }));
      dispatch(setForecast({ city, data: forecast }));
      dispatch(setHourly({ city, data: hourly }));
      dispatch(setError(null));
    } catch (err) {
      dispatch(setError(err.message));
      console.error('Fetch error:', err);
    } finally {
      dispatch(setLoading(false));
    }
  };

  // Initialize with default cities
  useEffect(() => {
    const defaultCities = ['London', 'New York', 'Tokyo'];
    defaultCities.forEach(city => {
      // If we already have it in Redux, skip fetching on mount unless old
      if (!currentWeatherData[city]) {
        fetchWeatherData(city);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-refresh weather data every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      Object.keys(currentWeatherData).forEach(city => {
        const lastUpdate = lastUpdated[city];
        if (!lastUpdate || Date.now() - lastUpdate > 60000) {
          fetchWeatherData(city);
        }
      });
    }, 60000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentWeatherData, lastUpdated, unit]);

  const handleAddCity = async (cityName) => {
    if (!currentWeatherData[cityName]) {
      await fetchWeatherData(cityName);
    }
  };

  const handleViewDetails = async (city) => {
    if (!forecastData[city]) {
      await fetchWeatherData(city);
    }
    setDetailedData({
      city,
      weather: currentWeatherData[city],
      forecast: forecastData[city] || [],
      hourly: hourlyData[city] || []
    });
    setShowDetailedView(true);
  };

  const handleToggleFavorite = (city) => {
    dispatch(toggleFavorite(city));
  };

  const handleUnitChange = (newUnit) => {
    dispatch(setUnit(newUnit));
    // Refresh all current data with the new unit
    Object.keys(currentWeatherData).forEach(city => {
      fetchWeatherData(city);
    });
  };

  // Compute displayed cities
  const displayedCities = [
    ...favorites,
    ...Object.keys(currentWeatherData).filter(c => !favorites.includes(c))
  ];

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="dashboard-header-inner">
          <div className="header-title-section">
            <div>
              <h1 className="dashboard-title">Weather Analytics</h1>
              <p className="dashboard-subtitle">Track weather patterns across multiple locations</p>
            </div>
            <button className="settings-trigger" onClick={() => setShowSettings(true)}>
              <Settings size={28} />
            </button>
          </div>

          <SearchBar onSelectCity={handleAddCity} />

          {error && (
            <div className="error-banner">
              <p>{error}</p>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {displayedCities.length === 0 ? (
          <div className="empty-state">
            <Cloud size={64} className="empty-icon" />
            <h2 className="empty-title">No cities added yet</h2>
            <p className="empty-subtitle">Search and add cities to get started</p>
          </div>
        ) : (
          <div className="weather-grid">
            {displayedCities.map(city => (
              currentWeatherData[city] && (
                <WeatherCard
                  key={city}
                  city={city}
                  data={currentWeatherData[city]}
                  unit={unit}
                  isFavorite={favorites.includes(city)}
                  onFavoriteToggle={() => handleToggleFavorite(city)}
                  onClick={() => handleViewDetails(city)}
                />
              )
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {showDetailedView && detailedData && (
        <DetailedView
          city={detailedData.city}
          weather={detailedData.weather}
          forecast={detailedData.forecast}
          hourly={detailedData.hourly}
          unit={unit}
          onClose={() => setShowDetailedView(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          unit={unit}
          onUnitChange={handleUnitChange}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}