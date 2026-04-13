import { createSlice } from '@reduxjs/toolkit';

const weatherSlice = createSlice({
  name: 'weather',
  initialState: {
    cities: [],
    favorites: JSON.parse(localStorage.getItem('favorites') || '[]'),
    selectedCity: null,
    unit: localStorage.getItem('unit') || 'C',
    currentWeatherData: {},
    forecastData: {},
    hourlyData: {},
    lastUpdated: {},
    loading: false,
    error: null
  },
  reducers: {
    addCity: (state, action) => {
      if (!state.cities.includes(action.payload)) {
        state.cities.push(action.payload);
      }
    },
    toggleFavorite: (state, action) => {
      const city = action.payload;
      const index = state.favorites.indexOf(city);
      if (index > -1) {
        state.favorites.splice(index, 1);
      } else {
        state.favorites.push(city);
      }
      localStorage.setItem('favorites', JSON.stringify(state.favorites));
    },
    setUnit: (state, action) => {
      state.unit = action.payload;
      localStorage.setItem('unit', action.payload);
    },
    setCurrentWeather: (state, action) => {
      state.currentWeatherData[action.payload.city] = action.payload.data;
      state.lastUpdated[action.payload.city] = Date.now();
    },
    setForecast: (state, action) => {
      state.forecastData[action.payload.city] = action.payload.data;
    },
    setHourly: (state, action) => {
      state.hourlyData[action.payload.city] = action.payload.data;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    }
  }
});

export const {
  addCity,
  toggleFavorite,
  setUnit,
  setCurrentWeather,
  setForecast,
  setHourly,
  setLoading,
  setError
} = weatherSlice.actions;

export default weatherSlice.reducer;