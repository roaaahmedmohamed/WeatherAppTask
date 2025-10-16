const apiKey = "7d5e74e7b112e34001dc87b79a2fc7c3";
const weatherApi =
  "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";
const forecastApi =
  "https://api.openweathermap.org/data/2.5/forecast?units=metric&q=";

const searchBox = document.querySelector(".search input");
const searchBtn = document.querySelector(".search button");
const container = document.querySelector(".cities");
const loader = document.querySelector(".loader");

const icons = {
  Clouds: "img/clouds.png",
  Clear: "img/clear.png",
  Rain: "img/rain.png",
  Drizzle: "img/drizzle.png",
  Mist: "img/mist.png",
  Snow: "img/snow.png",
  Thunderstorm: "img/thunderstorm.png",
  Haze: "img/mist.png",
  Fog: "img/mist.png",
  Smoke: "img/mist.png",
  Dust: "img/mist.png",
};

async function getWeather(city, isCurrent = false, saveCity = true) {
  try {
    loader.style.display = "block";

    const response = await fetch(weatherApi + city + `&appid=${apiKey}`);
    if (!response.ok) throw new Error("City not found");
    const data = await response.json();

    const forecastRes = await fetch(forecastApi + city + `&appid=${apiKey}`);
    const forecastData = await forecastRes.json();

    renderWeather(data, forecastData, isCurrent);

    if (saveCity && !isCurrent) {
      let savedCities = JSON.parse(localStorage.getItem("cities")) || [];
      const cityName = data.name;
      if (
        !savedCities
          .map((c) => c.toLowerCase())
          .includes(cityName.toLowerCase())
      ) {
        savedCities.push(cityName);
        localStorage.setItem("cities", JSON.stringify(savedCities));
      }
    }
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: err.message,
    });
  } finally {
    loader.style.display = "none";
  }
}

function renderWeather(data, forecastData, isCurrent) {
  const city = data.name;
  const temp = Math.round(data.main.temp) + "°C";
  const wind = data.wind.speed + " km/h";
  const humidity = data.main.humidity + "%";
  const weatherMain = data.weather[0].main;

  console.log("Weather condition:", weatherMain);

  const icon = icons[weatherMain] || "img/clear.png";

  let weatherClass = "sunny";
  switch (weatherMain) {
    case "Clear":
      weatherClass = "clear";
      break;
    case "Clouds":
      weatherClass = "cloudy";
      break;
    case "Rain":
      weatherClass = "rainy";
      break;
    case "Drizzle":
      weatherClass = "drizzle";
      break;
    case "Mist":
      weatherClass = "mist";
      break;
    case "Snow":
      weatherClass = "snow";
      break;
    case "Thunderstorm":
      weatherClass = "thunderstorm";
      break;
    case "Haze":
      weatherClass = "haze";
      break;
    case "Fog":
      weatherClass = "fog";
      break;
    case "Smoke":
      weatherClass = "smoke";
      break;
    case "Dust":
      weatherClass = "dust";
      break;
    default:
      weatherClass = "sunny";
      break;
  }

  const forecastItems = (forecastData.list || [])
    .filter((item) => item.dt_txt && item.dt_txt.includes("12:00:00"))
    .slice(0, 3)
    .map((item) => {
      const day = new Date(item.dt_txt).toLocaleDateString("en-US", {
        weekday: "short",
      });
      const t = Math.round(item.main.temp) + "°C";
      const ic = icons[item.weather[0].main] || "img/clear.png";
      return `
        <div class="forecast-item">
          <p>${day}</p>
          <img src="${ic}" alt="">
          <p>${t}</p>
        </div>`;
    })
    .join("");

  const card = document.createElement("div");
  card.classList.add("city-card", weatherClass);
  if (isCurrent) card.classList.add("current");

  card.innerHTML = `
    ${!isCurrent ? `<button class="remove-btn">×</button>` : ""}
    <img src="${icon}" alt="" class="weather-icon">
    <div class="city-info">
      <h2>${city} ${isCurrent ? "(Your Location)" : ""}</h2>
      <h3>${temp}</h3>
      <p>Condition: ${weatherMain}</p>
      <p><i class="fa-solid fa-droplet"></i> ${humidity}</p>
<p><i class="fa-solid fa-wind"></i> ${wind}</p>

    </div>
    <div class="forecast">${forecastItems}</div>
  `;

  const removeBtn = card.querySelector(".remove-btn");
  if (removeBtn) {
    removeBtn.addEventListener("click", () => {
      card.remove();
      let savedCities = JSON.parse(localStorage.getItem("cities")) || [];
      savedCities = savedCities.filter(
        (c) => c.toLowerCase() !== city.toLowerCase()
      );
      localStorage.setItem("cities", JSON.stringify(savedCities));
    });
  }

  container.appendChild(card);
}

searchBtn.addEventListener("click", () => {
  const city = searchBox.value.trim();
  if (city) {
    getWeather(city);
    searchBox.value = "";
  }
});

window.onload = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`;
      const res = await fetch(url);
      const data = await res.json();
      getWeather(data.name, true, false);

      let savedCities = JSON.parse(localStorage.getItem("cities")) || [];
      savedCities.forEach((city) => getWeather(city, false, false));
    });
  } else {
    getWeather("Cairo", true, false);

    let savedCities = JSON.parse(localStorage.getItem("cities")) || [];
    savedCities.forEach((city) => getWeather(city, false, false));
  }
};
