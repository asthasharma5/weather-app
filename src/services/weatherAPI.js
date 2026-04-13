const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

// Get current weather for a city
export const getCurrentWeather = async (city, unit = 'metric') => {
  try {
    const unitParam = unit === 'C' ? 'metric' : 'imperial';
    const response = await fetch(
      `${BASE_URL}/weather?q=${city}&units=${unitParam}&appid=${API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`City not found: ${city}`);
    }

    const data = await response.json();

    return {
      city: data.name,
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      condition: data.weather[0].main,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed),
      pressure: data.main.pressure,
      dewPoint: Math.round(data.main.temp - ((100 - data.main.humidity) / 5)),
      uvIndex: data.clouds.all,
      visibility: Math.round(data.visibility / 1000),
      unit: unit === 'C' ? 'C' : 'F',
      timestamp: new Date()
    };
  } catch (error) {
    console.error('Error fetching current weather:', error);
    throw error;
  }
};

// Get 7-day forecast
export const getForecast = async (city, unit = 'metric') => {
  try {
    const unitParam = unit === 'C' ? 'metric' : 'imperial';
    const response = await fetch(
      `${BASE_URL}/forecast?q=${city}&units=${unitParam}&appid=${API_KEY}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch forecast');
    }

    const data = await response.json();

    // Group by day
    const dailyForecasts = {};

    data.list.forEach(forecast => {
      const date = new Date(forecast.dt * 1000);
      const dateStr = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });

      if (!dailyForecasts[dateStr]) {
        dailyForecasts[dateStr] = {
          date: dateStr,
          temps: [],
          conditions: [],
          precipitations: []
        };
      }

      dailyForecasts[dateStr].temps.push(forecast.main.temp);
      dailyForecasts[dateStr].conditions.push(forecast.weather[0].main);
      dailyForecasts[dateStr].precipitations.push(forecast.pop * 100);
    });

    // Convert to daily summary
    return Object.values(dailyForecasts).slice(0, 7).map(day => ({
      date: day.date,
      high: Math.round(Math.max(...day.temps)),
      low: Math.round(Math.min(...day.temps)),
      condition: day.conditions[0],
      precipitation: Math.round(Math.max(...day.precipitations))
    }));
  } catch (error) {
    console.error('Error fetching forecast:', error);
    throw error;
  }
};

// Get hourly forecast (24 hours)
export const getHourlyForecast = async (city, unit = 'metric') => {
  try {
    const unitParam = unit === 'C' ? 'metric' : 'imperial';
    const response = await fetch(
      `${BASE_URL}/forecast?q=${city}&units=${unitParam}&appid=${API_KEY}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch hourly forecast');
    }

    const data = await response.json();

    return data.list.slice(0, 24).map(hour => ({
      time: new Date(hour.dt * 1000).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      temp: Math.round(hour.main.temp),
      humidity: hour.main.humidity,
      windSpeed: Math.round(hour.wind.speed),
      condition: hour.weather[0].main,
      precipitation: Math.round(hour.pop * 100)
    }));
  } catch (error) {
    console.error('Error fetching hourly forecast:', error);
    throw error;
  }
};

// Search cities (for autocomplete)
export const searchCities = async (query) => {
  try {
    if (query.length < 2) {
      return [];
    }

    const response = await fetch(
      `${GEO_URL}/direct?q=${query}&limit=5&appid=${API_KEY}`
    );

    if (!response.ok) {
      throw new Error('Search failed');
    }

    const data = await response.json();

    return data.map(city => ({
      name: city.name,
      country: city.country || 'Unknown',
      state: city.state || '',
      lat: city.lat,
      lon: city.lon
    }));
  } catch (error) {
    console.error('Error searching cities:', error);
    throw error;
  }
};