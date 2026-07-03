// ---------- Config ----------
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

// ---------- Elements ----------
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const locateBtn = document.getElementById('locate-btn');
const statusEl = document.getElementById('status');
const card = document.getElementById('weather-card');
const sky = document.getElementById('sky');
const sunMoon = document.getElementById('sun-moon');
const cloudsContainer = document.getElementById('clouds');

const locationNameEl = document.getElementById('location-name');
const currentDateEl = document.getElementById('current-date');
const heroIconEl = document.getElementById('hero-icon');
const temperatureEl = document.getElementById('temperature');
const conditionTextEl = document.getElementById('condition-text');
const feelsLikeEl = document.getElementById('feels-like');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const uvEl = document.getElementById('uv');
const forecastEl = document.getElementById('forecast');

// ---------- Weather code map (WMO) ----------
const WEATHER_MAP = {
  0:  { label: 'Clear sky',          icon: 'sun' },
  1:  { label: 'Mostly clear',       icon: 'sun-cloud' },
  2:  { label: 'Partly cloudy',      icon: 'sun-cloud' },
  3:  { label: 'Overcast',           icon: 'cloud' },
  45: { label: 'Fog',                icon: 'fog' },
  48: { label: 'Rime fog',           icon: 'fog' },
  51: { label: 'Light drizzle',      icon: 'rain' },
  53: { label: 'Drizzle',            icon: 'rain' },
  55: { label: 'Dense drizzle',      icon: 'rain' },
  61: { label: 'Light rain',         icon: 'rain' },
  63: { label: 'Rain',               icon: 'rain' },
  65: { label: 'Heavy rain',         icon: 'rain' },
  71: { label: 'Light snow',         icon: 'snow' },
  73: { label: 'Snow',               icon: 'snow' },
  75: { label: 'Heavy snow',         icon: 'snow' },
  80: { label: 'Rain showers',       icon: 'rain' },
  81: { label: 'Rain showers',       icon: 'rain' },
  82: { label: 'Violent showers',    icon: 'rain' },
  95: { label: 'Thunderstorm',       icon: 'storm' },
  96: { label: 'Thunderstorm, hail', icon: 'storm' },
  99: { label: 'Thunderstorm, hail', icon: 'storm' }
};

function getWeatherInfo(code) {
  return WEATHER_MAP[code] || { label: 'Unknown', icon: 'cloud' };
}

// ---------- Icons (inline SVG strings) ----------
const ICONS = {
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffb648" stroke-width="2"><circle cx="12" cy="12" r="5" fill="#ffd76a"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>`,
  'sun-cloud': `<svg viewBox="0 0 24 24" fill="none"><circle cx="9" cy="9" r="4" fill="#ffd76a" stroke="#ffb648" stroke-width="1.5"/><path d="M6 18a4 4 0 0 1 .3-8 5 5 0 0 1 9.6 1.7A3.5 3.5 0 0 1 15.5 18H6z" fill="#eaf2fb" stroke="#9fb7cf" stroke-width="1.5"/></svg>`,
  cloud: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 18a4 4 0 0 1 .3-8 5 5 0 0 1 9.6 1.7A3.5 3.5 0 0 1 15.5 18H6z" fill="#dbe6f0" stroke="#9fb7cf" stroke-width="1.5"/></svg>`,
  fog: `<svg viewBox="0 0 24 24" fill="none" stroke="#9fb7cf" stroke-width="2" stroke-linecap="round"><path d="M4 8h16M2 12h20M4 16h16M6 20h12"/></svg>`,
  rain: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 14a4 4 0 0 1 .3-8 5 5 0 0 1 9.6 1.7A3.5 3.5 0 0 1 15.5 14H6z" fill="#dbe6f0" stroke="#9fb7cf" stroke-width="1.5"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3" stroke="#5b8fc9" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  snow: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 13a4 4 0 0 1 .3-8 5 5 0 0 1 9.6 1.7A3.5 3.5 0 0 1 15.5 13H6z" fill="#e9eff5" stroke="#b9c9d8" stroke-width="1.5"/><g stroke="#8fb1cf" stroke-width="1.4" stroke-linecap="round"><path d="M8 17v4M6 19h4"/><path d="M16 17v4M14 19h4"/></g></svg>`,
  storm: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 12a4 4 0 0 1 .3-8 5 5 0 0 1 9.6 1.7A3.5 3.5 0 0 1 15.5 12H6z" fill="#c9d4de" stroke="#8797a8" stroke-width="1.5"/><path d="M12 13l-2.5 4h2L11 21l3.5-5H12l1-3z" fill="#ffb648"/></svg>`
};

function iconMarkup(name) {
  return ICONS[name] || ICONS.cloud;
}

// ---------- Sky theming ----------
function updateSky(isDay, iconName) {
  const dayGradients = {
    sun: ['#5fa8e0', '#cdeaf9'],
    'sun-cloud': ['#7bacd6', '#d9e8f2'],
    cloud: ['#8ea3b5', '#cfd9e2'],
    fog: ['#a6b3bd', '#d8dee3'],
    rain: ['#5c7185', '#9fb0bd'],
    snow: ['#8fa3b8', '#e4ecf2'],
    storm: ['#3d4a58', '#7c8b9a']
  };
  const nightGradients = {
    sun: ['#0b1626', '#1f3350'],
    'sun-cloud': ['#101d30', '#25384f'],
    cloud: ['#141f2e', '#2a3a4c'],
    fog: ['#182430', '#33424f'],
    rain: ['#0d1620', '#233140'],
    snow: ['#141f2e', '#2c3c4d'],
    storm: ['#080e16', '#1c2733']
  };

  const palette = isDay ? dayGradients[iconName] : nightGradients[iconName];
  sky.style.background = `linear-gradient(180deg, ${palette[0]} 0%, ${palette[1]} 100%)`;

  if (isDay) {
    sunMoon.style.background = 'radial-gradient(circle at 35% 35%, #fff6d8, #ffd76a 60%, #ffb648)';
    sunMoon.style.boxShadow = '0 0 60px 20px rgba(255, 214, 110, 0.45)';
    sunMoon.style.top = '8%';
  } else {
    sunMoon.style.background = 'radial-gradient(circle at 35% 35%, #f4f6fa, #d8dfe8 60%, #b7c2cf)';
    sunMoon.style.boxShadow = '0 0 40px 14px rgba(216, 223, 232, 0.35)';
    sunMoon.style.top = '10%';
  }
}

function buildClouds(count) {
  cloudsContainer.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const cloud = document.createElement('div');
    cloud.className = 'cloud';
    const size = 60 + Math.random() * 90;
    const top = 5 + Math.random() * 55;
    const duration = 40 + Math.random() * 40;
    const delay = -Math.random() * duration;

    cloud.style.width = `${size}px`;
    cloud.style.height = `${size * 0.4}px`;
    cloud.style.top = `${top}%`;
    cloud.style.animationDuration = `${duration}s`;
    cloud.style.animationDelay = `${delay}s`;
    cloud.style.opacity = 0.4 + Math.random() * 0.4;

    cloudsContainer.appendChild(cloud);
  }
}

// ---------- Status helper ----------
function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('error', isError);
}

// ---------- Rendering ----------
function renderWeather(place, data) {
  const current = data.current;
  const info = getWeatherInfo(current.weather_code);
  const isDay = current.is_day === 1;

  locationNameEl.textContent = place;
  currentDateEl.textContent = new Date().toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric'
  });

  heroIconEl.innerHTML = iconMarkup(info.icon);
  temperatureEl.textContent = Math.round(current.temperature_2m);
  conditionTextEl.textContent = info.label;

  feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}°`;
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  windEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  uvEl.textContent = data.daily.uv_index_max[0] != null ? Math.round(data.daily.uv_index_max[0]) : '--';

  // 5-day forecast (skip today, show next 5)
  forecastEl.innerHTML = '';
  const days = data.daily.time;
  for (let i = 1; i <= 5 && i < days.length; i++) {
    const dayInfo = getWeatherInfo(data.daily.weather_code[i]);
    const label = new Date(days[i]).toLocaleDateString(undefined, { weekday: 'short' });
    const max = Math.round(data.daily.temperature_2m_max[i]);

    const dayEl = document.createElement('div');
    dayEl.className = 'forecast-day';
    dayEl.innerHTML = `
      <span class="day-label">${label}</span>
      ${iconMarkup(dayInfo.icon)}
      <span class="day-temp">${max}°</span>
    `;
    forecastEl.appendChild(dayEl);
  }

  updateSky(isDay, info.icon);
  buildClouds(info.icon === 'storm' || info.icon === 'rain' || info.icon === 'snow' ? 8 : 5);

  card.classList.remove('hidden');
}

// ---------- Data fetching ----------
async function fetchForecast(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max',
    timezone: 'auto'
  });
  const res = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!res.ok) throw new Error('Forecast request failed');
  return res.json();
}

async function geocodeCity(name) {
  const params = new URLSearchParams({ name, count: 1, language: 'en', format: 'json' });
  const res = await fetch(`${GEOCODE_URL}?${params.toString()}`);
  if (!res.ok) throw new Error('Geocoding request failed');
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error('City not found');
  const result = data.results[0];
  const parts = [result.name, result.admin1, result.country].filter(Boolean);
  return { lat: result.latitude, lon: result.longitude, label: parts.slice(0, 2).join(', ') };
}

async function reverseGeocode(lat, lon) {
  try {
    const params = new URLSearchParams({ latitude: lat, longitude: lon, localityLanguage: 'en' });
    const res = await fetch(`${REVERSE_GEOCODE_URL}?${params.toString()}`);
    const data = await res.json();
    const parts = [data.city || data.locality, data.principalSubdivision].filter(Boolean);
    return parts.length ? parts.join(', ') : 'Your location';
  } catch {
    return 'Your location';
  }
}

// ---------- Handlers ----------
async function loadCity(name) {
  setStatus(`Searching for "${name}"...`);
  card.classList.add('hidden');
  try {
    const { lat, lon, label } = await geocodeCity(name);
    const data = await fetchForecast(lat, lon);
    renderWeather(label, data);
    setStatus('');
  } catch (err) {
    setStatus(err.message || 'Something went wrong', true);
  }
}

async function loadCurrentLocation() {
  if (!navigator.geolocation) {
    setStatus('Geolocation is not supported in this browser', true);
    return;
  }
  setStatus('Locating you...');
  card.classList.add('hidden');

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const [label, data] = await Promise.all([
          reverseGeocode(latitude, longitude),
          fetchForecast(latitude, longitude)
        ]);
        renderWeather(label, data);
        setStatus('');
      } catch (err) {
        setStatus(err.message || 'Could not load weather for your location', true);
      }
    },
    () => {
      setStatus('Location access denied. Try searching a city instead.', true);
    }
  );
}

// ---------- Events ----------
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const value = searchInput.value.trim();
  if (value) loadCity(value);
});

locateBtn.addEventListener('click', loadCurrentLocation);

// ---------- Init ----------
buildClouds(5);
loadCity('London');