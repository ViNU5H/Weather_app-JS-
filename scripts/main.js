const weatherForm = document.querySelector(".weatherForm");
const cityInput = document.querySelector(".cityInput");
const locationBtn = document.querySelector(".locationBtn");
const card = document.querySelector(".card");

// Add your OpenWeather API key here.
const apiKey = "fb685be2b00cc4516b9b9ff2cb459275";

const FALLBACK_CITY = "Colombo";

// Load local weather when the page opens.
window.addEventListener("DOMContentLoaded", () => {
  loadLiveLocationWeather();
});

// Search for weather when the form is submitted.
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
    displayError("Could not find that city. Please try again.");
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
        const weatherData = await getWeatherDataByCoords(latitude, longitude);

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
    },
  );
}

// Show Colombo if the user's location is unavailable.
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
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}`;

  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error(`Weather request failed: ${response.status}`);
  }

  return await response.json();
}

// Get weather using latitude and longitude.
async function getWeatherDataByCoords(latitude, longitude) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}`;

  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error("Could not retrieve location weather.");
  }

  return await response.json();
}

// Create the weather card.
function displayWeatherInfo(data) {
  const {
    name: city,
    main: { temp, feels_like, humidity, pressure },
    weather: [{ description, id }],
    wind,
    visibility,
  } = data;

  card.textContent = "";
  card.style.display = "flex";

  const cityDisplay = document.createElement("h2");
  const weatherEmoji = document.createElement("p");
  const tempDisplay = document.createElement("p");
  const descDisplay = document.createElement("p");
  const detailsGrid = document.createElement("div");

  const toFahrenheit = (kelvin) =>
    ((kelvin - 273.15) * 9) / 5 + 32;

  cityDisplay.textContent = city;
  cityDisplay.className =
    "text-2xl font-bold tracking-tight text-blue-50";

  weatherEmoji.textContent = getWeatherEmoji(id);
  weatherEmoji.className =
    "my-5 text-7xl leading-none drop-shadow-lg";

  tempDisplay.textContent = `${toFahrenheit(temp).toFixed(1)}°F`;
  tempDisplay.className =
    "text-6xl font-extrabold tracking-tight sm:text-7xl";

  descDisplay.textContent = description;
  descDisplay.className =
    "mt-3 text-base capitalize text-slate-300";

  detailsGrid.className =
    "mt-8 grid w-full grid-cols-2 gap-3 sm:grid-cols-3";

  const details = [
    {
      icon: "🌡️",
      label: "Feels like",
      value: `${toFahrenheit(feels_like).toFixed(1)}°F`,
    },
    {
      icon: "💧",
      label: "Humidity",
      value: `${humidity}%`,
    },
    {
      icon: "💨",
      label: "Wind speed",
      value: wind?.speed != null
        ? `${wind.speed.toFixed(1)} m/s`
        : "Unavailable",
    },
    {
      icon: "🔵",
      label: "Pressure",
      value: `${pressure} hPa`,
    },
    {
      icon: "👁️",
      label: "Visibility",
      value: visibility != null
        ? `${(visibility / 1000).toFixed(1)} km`
        : "Unavailable",
    },
  ];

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
    detailsGrid,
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

// Show a message while weather is loading.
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
