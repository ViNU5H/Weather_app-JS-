const weatherForm = document.querySelector(".weatherForm");
const cityInput = document.querySelector(".cityInput");
const locationBtn = document.querySelector(".locationBtn");
const card = document.querySelector(".card");

// Add your OpenWeather API key here.
const apiKey = "fb685be2b00cc4516b9b9ff2cb459275";

const FALLBACK_CITY = "Colombo";

// Load weather when the page opens.
window.addEventListener("DOMContentLoaded", () => {
  loadLiveLocationWeather();
});

// Search for a city.
weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    displayError("Please enter a city name.");
    return;
  }

  displayLoading("Searching for your city...");

  try {
    const weatherData = await getWeatherData(city);
    displayWeatherInfo(weatherData);
  } catch (error) {
    console.error(error);
    displayError("Could not load weather for that city. Please try again.");
  }
});

// Load weather for the user's current location.
locationBtn.addEventListener("click", () => {
  cityInput.value = "";
  loadLiveLocationWeather();
});

function loadLiveLocationWeather() {
  displayLoading("Detecting your location...");

  if (!navigator.geolocation) {
    loadDefaultCity();
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;

      try {
        const weatherData = await getWeatherDataByCoords(
          latitude,
          longitude
        );

        displayWeatherInfo(weatherData);
      } catch (error) {
        console.error(error);
        loadDefaultCity();
      }
    },
    (error) => {
      console.warn("Location unavailable:", error.message);
      loadDefaultCity();
    },
    {
      timeout: 7000,
    }
  );
}

// Show Colombo if the current location is unavailable.
async function loadDefaultCity() {
  displayLoading(`Loading weather for ${FALLBACK_CITY}...`);

  try {
    const weatherData = await getWeatherData(FALLBACK_CITY);
    displayWeatherInfo(weatherData);
  } catch (error) {
    console.error(error);
    displayError("Unable to load weather. Please try again.");
  }
}

// Get weather by city name.
async function getWeatherData(city) {
  const apiUrl =
    `https://api.openweathermap.org/data/2.5/weather` +
    `?q=${encodeURIComponent(city)}` +
    `&appid=${encodeURIComponent(apiKey)}` +
    `&units=metric`;

  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error(`City weather request failed: ${response.status}`);
  }

  return await response.json();
}

// Get weather using latitude and longitude.
async function getWeatherDataByCoords(latitude, longitude) {
  const apiUrl =
    `https://api.openweathermap.org/data/2.5/weather` +
    `?lat=${latitude}` +
    `&lon=${longitude}` +
    `&appid=${encodeURIComponent(apiKey)}` +
    `&units=metric`;

  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error(`Location weather request failed: ${response.status}`);
  }

  return await response.json();
}

// Create the weather card.
function displayWeatherInfo(data) {
  const {
    name: city,
    sys,
    main: { temp, feels_like, humidity, pressure },
    weather: [{ description, id }],
    wind,
    visibility,
  } = data;

  card.textContent = "";
  card.style.display = "flex";

  const location = document.createElement("p");
  location.className =
    "text-sm font-semibold uppercase tracking-widest text-sky-300";
  location.textContent = [city, sys?.country].filter(Boolean).join(", ");

  const emoji = document.createElement("p");
  emoji.className = "my-6 text-7xl leading-none sm:text-8xl";
  emoji.textContent = getWeatherEmoji(id);

  const temperature = document.createElement("p");
  temperature.className =
    "text-7xl font-extrabold tracking-tight text-white sm:text-8xl";
  temperature.textContent = `${Math.round(temp)}°`;

  const units = document.createElement("span");
  units.className = "align-top text-2xl font-medium text-slate-400";
  units.textContent = "C";
  temperature.appendChild(units);

  const condition = document.createElement("p");
  condition.className = "mt-3 text-lg capitalize text-slate-300";
  condition.textContent = description;

  const feelsLike = document.createElement("p");
  feelsLike.className = "mt-1 text-sm text-slate-400";
  feelsLike.textContent = `Feels like ${Math.round(feels_like)}°C`;

  const detailsGrid = document.createElement("div");
  detailsGrid.className =
    "mt-8 grid w-full grid-cols-2 gap-3 sm:grid-cols-4";

  const details = [
    { icon: "💧", label: "Humidity", value: `${humidity}%` },
    {
      icon: "💨",
      label: "Wind",
      value: wind?.speed != null
        ? `${wind.speed.toFixed(1)} m/s`
        : "—",
    },
    { icon: "🔵", label: "Pressure", value: `${pressure} hPa` },
    {
      icon: "👁️",
      label: "Visibility",
      value: visibility != null
        ? `${(visibility / 1000).toFixed(1)} km`
        : "—",
    },
  ];

  details.forEach(({ icon, label, value }) => {
    const tile = document.createElement("div");
    tile.className =
      "rounded-2xl border border-white/10 bg-white/5 p-4 text-left";

    const iconDisplay = document.createElement("span");
    iconDisplay.className = "text-xl";
    iconDisplay.textContent = icon;
    iconDisplay.setAttribute("aria-hidden", "true");

    const labelDisplay = document.createElement("p");
    labelDisplay.className = "mt-3 text-xs text-slate-400";
    labelDisplay.textContent = label;

    const valueDisplay = document.createElement("p");
    valueDisplay.className = "mt-1 text-base font-bold text-white";
    valueDisplay.textContent = value;

    tile.append(iconDisplay, labelDisplay, valueDisplay);
    detailsGrid.appendChild(tile);
  });

  card.append(location, emoji, temperature, condition, feelsLike, detailsGrid);
}

function displayLoading(message) {
  card.textContent = "";
  card.style.display = "flex";

  const spinner = document.createElement("div");
  spinner.className =
    "mb-4 h-9 w-9 animate-spin rounded-full border-4 border-white/10 border-t-sky-400";
  spinner.setAttribute("aria-hidden", "true");

  const text = document.createElement("p");
  text.className = "text-sm text-slate-300";
  text.textContent = message;

  card.append(spinner, text);
}

function displayError(message) {
  card.textContent = "";
  card.style.display = "flex";

  const icon = document.createElement("span");
  icon.className = "mb-3 text-3xl";
  icon.textContent = "☁️";
  icon.setAttribute("aria-hidden", "true");

  const text = document.createElement("p");
  text.className = "text-base font-medium text-red-300";
  text.textContent = message;

  const hint = document.createElement("p");
  hint.className = "mt-2 text-sm text-slate-400";
  hint.textContent = "Check the city name or try again in a moment.";

  card.append(icon, text, hint);
}

  details.forEach(({ icon, label, value }) => {
    const detail = document.createElement("div");
    detail.className =
      "rounded-2xl border border-white/10 bg-white/5 p-4 text-left";

    const labelDisplay = document.createElement("p");
    labelDisplay.className = "text-xs font-medium text-slate-400";
    labelDisplay.textContent = `${icon} ${label}`;

    const valueDisplay = document.createElement("p");
    valueDisplay.className = "mt-2 text-lg font-bold text-white";
    valueDisplay.textContent = value;

    detail.append(labelDisplay, valueDisplay);
    detailsGrid.appendChild(detail);
  });

  card.append(
    cityDisplay,
    weatherEmoji,
    tempDisplay,
    descDisplay,
    detailsGrid
  );
}

// Choose an emoji based on the weather condition.
function getWeatherEmoji(weatherId) {
  switch (true) {
    case weatherId >= 200 && weatherId < 300:
      return "⛈️";

    case weatherId >= 300 && weatherId < 600:
      return "🌧️";

    case weatherId >= 600 && weatherId < 700:
      return "❄️";

    case weatherId >= 700 && weatherId < 800:
      return "🌫️";

    case weatherId === 800:
      return "☀️";

    case weatherId >= 801 && weatherId < 810:
      return "☁️";

    default:
      return "🌍";
  }
}

// Show a loading message.
function displayLoading(message) {
  card.textContent = "";
  card.style.display = "flex";

  const loader = document.createElement("p");
  loader.textContent = message;
  loader.className = "text-base text-slate-300";

  card.appendChild(loader);
}

// Show an error message.
function displayError(message) {
  card.textContent = "";
  card.style.display = "flex";

  const errorDisplay = document.createElement("p");
  errorDisplay.textContent = message;
  errorDisplay.className = "text-base leading-6 text-red-300";

  card.appendChild(errorDisplay);
}