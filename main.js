const weatherForm = document.querySelector(".weatherForm");
const cityInput = document.querySelector(".cityInput");
const locationBtn = document.querySelector(".locationBtn");
const card = document.querySelector(".card");

// Add your OpenWeather API key here.
const apiKey = "YOUR_API_KEY";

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
    throw new Error("Could not retrieve city weather.");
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
    main: { temp, humidity },
    weather: [{ description, id }],
  } = data;

  card.textContent = "";
  card.style.display = "flex";

  const cityDisplay = document.createElement("h2");
  const weatherEmoji = document.createElement("p");
  const tempDisplay = document.createElement("p");
  const descDisplay = document.createElement("p");
  const humidityDisplay = document.createElement("p");

  cityDisplay.textContent = city;
  weatherEmoji.textContent = getWeatherEmoji(id);

  // OpenWeather returns Kelvin by default.
  // Convert Kelvin to Fahrenheit.
  const fahrenheit = (temp - 273.15) * (9 / 5) + 32;
  tempDisplay.textContent = `${fahrenheit.toFixed(1)}°F`;

  descDisplay.textContent = description;
  humidityDisplay.textContent = `Humidity: ${humidity}%`;

  cityDisplay.className = "text-2xl font-bold tracking-tight text-blue-50";

  weatherEmoji.className = "my-5 text-7xl leading-none drop-shadow-lg";

  tempDisplay.className = "text-6xl font-extrabold tracking-tight sm:text-7xl";

  descDisplay.className = "mt-3 text-base capitalize text-slate-300";

  humidityDisplay.className =
    "mt-6 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-blue-100";

  card.append(
    cityDisplay,
    weatherEmoji,
    tempDisplay,
    descDisplay,
    humidityDisplay,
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
