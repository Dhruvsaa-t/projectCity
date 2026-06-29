async function getDwarkaWeather() {
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=22.24" +
    "&longitude=68.97" +
    "&current_weather=true" +
    "&timezone=Asia%2FKolkata";

  try {
    const res = await fetch(url);
    const data = await res.json();

    const weather = data?.current_weather;
    if (!weather) return;

    const tempC = weather.temperature;
    const condition = getWeatherText(weather.weathercode);

    const el = document.querySelector('#temp');

    if (el) {
      el.innerHTML = `
        <i class="fas fa-thermometer-half"></i>
        ${tempC}°C · ${condition}
      `;
    }

  } catch (error) {
    console.error("Weather fetch failed:", error);
  }
}

function getWeatherText(code) {
  if (code === 0) return "Clear Sky ☀️";
  if (code === 1 || code === 2) return "Mostly Clear 🌤️";
  if (code === 3) return "Cloudy ☁️";

  if (code >= 45 && code <= 48) return "Fog 🌫️";

  if (code >= 51 && code <= 55) return "Drizzle 🌦️";
  if (code >= 61 && code <= 65) return "Rainy 🌧️";

  if (code >= 66 && code <= 67) return "Freezing Rain ❄️";

  if (code >= 71 && code <= 77) return "Snow ❄️";

  if (code >= 80 && code <= 82) return "Rain Showers 🌧️";
  if (code >= 95) return "Thunderstorm ⛈️";

  return "Pleasant 🌈";
}




// Global variables
let apiData = {};


// API URL
const API_URL = "https://dhruvsaa-t.github.io/data/";

// Fetch API
async function getData() {
    try {
        const response = await fetch(API_URL, {
            cache: "no-store" // Always fetch latest data
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        // Store complete API response
        apiData = await response.json();

        getDataFromFetch(apiData);
        getDwarkaWeather();

    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

// Load data when page opens
getData();


function getDataFromFetch(data){
  let action = data.dwarka.actions;
  let cityName = data.dwarka.basic.city;
  let darshanTime = {morning: data.dwarka.darshan.morning, evening: data.dwarka.darshan.evening}
  console.log(cityName)

  basic(action);
  hero(cityName, darshanTime);
  cardGrid(data.dwarka.stay, data.dwarka.parking, data.dwarka.food, data.dwarka.transport);
  templeInfo(data.dwarka.darshan);
  buttons(data.dwarka.darshan.vip.bookingUrl);
  renderNearbyPlaces(data.dwarka.nearbyPlaces);
  renderTransport(data.dwarka.transport);
  renderFood(data.dwarka.food);
  renderPackages(data.dwarka.packages);
}


function basic(action){
   document.querySelector('#roomBookButton')
  .setAttribute("href", action.bookStay);

  document.querySelector('#roomBookButton1')
  .setAttribute("href", action.bookStay);
}

function hero(Name, darshanTime) {
  //city name add
  document.querySelector('#cityName').textContent = Name;

  //darshan time
  document.querySelector('#darshanTime').textContent = `Morning: ${darshanTime.morning} | Evening: ${darshanTime.evening}`;
}

function cardGrid(stay, parking, food, transport) {

  //temple distance 
  document.querySelector('#templeDistance').textContent = stay.averageTempleDistance;

  //check in check out aevrage time
  document.querySelector('#checkIn').textContent = stay.averageCheckIn; 
  document.querySelector('#checkOut').textContent = stay.averageCheckOut; 

  //parking
  document.querySelector('#parking').innerHTML =
  parking.available
    ? `<span class="badge-green">Available</span> <br> ${parking.distanceFromTemple}`
    : `<span class="badge-red">Not Available</span>`;

  //food
  const el = document.querySelector('#food');

  let parts = [];

  if (food.gujaratiAvailable) {
    parts.push("Gujarati");
  }

  if (food.jainAvailable) {
    parts.push("Jain");
  }

  // Always add Local food
  parts.push("Local food");

  el.textContent = parts.join(" · ");


  document.querySelector('#transport').textContent = `shared Auto : ${transport.sharedAutoFare}`;
}

function templeInfo(darshan) {
  const table = document.querySelector('.temple-table');
  if (!table) return;

  let html = "";

  // Morning + Evening
  html += createRow("Morning Darshan", darshan.morning, "fas fa-sun");
  html += createRow("Evening Darshan", darshan.evening, "fas fa-moon");

  // Aarti (DYNAMIC)
  if (darshan.aarti) {
    for (let key in darshan.aarti) {
      html += createRow(
        `${capitalize(key)} Aarti`,
        darshan.aarti[key], 'fas fa-bell'
      );
    }
  }

  // VIP
  html += createRow(
    "VIP Darshan",
    darshan.vip?.available
      ? `<span class="badge-green">Available</span> ${darshan.vip.name}`
      : `<span class="badge-red">Not Available</span>`, 'fas fa-crown'
  );

  // Prasad
  html += createRow(
    "Prasad",
    darshan.prasad?.available
      ? `<span class="badge-orange">Available</span> ${darshan.prasad.details}`
      : `<span class="badge-red">Not Available</span>`, 'fas fa-seedling'
  );

  table.innerHTML = html;

  function createRow(key, value, icon) {
    return `
      <tr>
        <td class="icon-cell"><i class="${icon}"></i></td>
        <td><strong>${key} :</strong> ${value}</td>
      </tr>
    `;
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}

function buttons(pujaUrl) {
    document.querySelector('#pujaButton')
   .setAttribute("href", pujaUrl);

   document.querySelector('#pujaButton1')
   .setAttribute("href", pujaUrl);

   
}


function renderNearbyPlaces(places) {
  const grid = document.querySelector('.early-grid');
  if (!grid) return;

  let html = "";

  places.forEach(place => {
    html += `
      <div class="early-card">
        <i class="fas fa-map-marker-alt"></i>
        <h4>${place.name}</h4>
        <p>${place.description}</p>
        <span class="badge-orange">${place.distance}</span>
      </div>
    `;
  });

  grid.innerHTML = html;
}


function renderTransport(transport) {
  const container = document.querySelector('.two-col');
  const title = document.querySelector('#transport');

  if (!container) return;

  let html = "";

  // 1. Taxi
  html += `
    <div class="info-card">
      <i class="fas fa-car"></i>
      <strong>Local Taxi</strong> ${transport.taxiFare}
    </div>
  `;

  // 2. Shared Auto / Jeep
  html += `
    <div class="info-card">
      <i class="fas fa-people-arrows"></i>
      <strong>Shared Auto</strong> ${transport.sharedAutoFare}
    </div>
  `;

  // 3. Bike Rental
  html += `
    <div class="info-card">
      <i class="fas fa-motorcycle"></i>
      <strong>Bike Rental</strong> ${transport.bikeRental}
    </div>
  `;

  // 4. Online services (dynamic check)
  const services = transport.onlineServices;
  const isAvailable = Object.values(services).some(v => v === true);

  html += `
    <div class="info-card">
      ${
        isAvailable
          ? `<span class="badge-green"><i class="fas fa-check"></i> Ola / Uber / Rapido Available</span>`
          : `<span class="badge-red"><i class="fas fa-ban"></i> Ola / Uber / Rapido</span>`
      }
    </div>
  `;

  container.innerHTML = html;
}

function renderFood(food) {
  const container = document.querySelector('.card-grid-food');

  let html = "";

  // 1. Gujarati Food
  html += `
    <div class="info-card">
      <i class="fas fa-utensil-spoon"></i>
      <span class="label">Gujarati Food</span>
      <div class="value">
        ${
          food.gujaratiAvailable
            ? `<span class="badge-green">Available</span>`
            : `<span class="badge-red">Not Available</span>`
        }
      </div>
      <div style="font-size:0.85rem; margin-top:4px; color:#334155;">
        <span class="price-chip">${food.pricing.gujaratiThali}</span> per person
      </div>
    </div>
  `;

  // 2. Jain Food
  html += `
    <div class="info-card">
      <i class="fas fa-leaf"></i>
      <span class="label">Jain Food</span>
      <div class="value">
        ${
          food.jainAvailable
            ? `<span class="badge-green">Available</span>`
            : `<span class="badge-red">Not Available</span>`
        }
      </div>
      <div style="font-size:0.85rem; margin-top:4px; color:#334155;">
        <span class="price-chip">${food.pricing.restaurant}</span> per person
      </div>
    </div>
  `;

  // 3. Restaurants
  html += `
    <div class="info-card">
      <i class="fas fa-utensils"></i>
      <span class="label">Restaurants / Bhojanalay</span>
      <div class="value"><span class="badge-green">Multiple</span></div>
      <div style="font-size:0.85rem; margin-top:4px; color:#334155;">
        <span class="price-chip">${food.pricing.budgetBhojnalaya}</span> per person
      </div>
      <div style="font-size:0.8rem; color:#5f6c7a;">
        thali, a-la-carte, breakfast
      </div>
    </div>
  `;

  // 4. Delivery Apps
  const deliveryAvailable = Object.values(food.deliveryApps).some(v => v === true);

  html += `
    <div class="info-card">
      <i class="fas fa-times-circle" style="color: #b91c1c;"></i>
      <span class="label">Swiggy / Zomato</span>
      <div class="value">
        ${
          deliveryAvailable
            ? `<span class="badge-green">Available</span>`
            : `<span class="badge-red">Not Available</span>`
        }
      </div>
      <div style="font-size:0.8rem; color:#5f6c7a;">
        delivery status
      </div>
    </div>
  `;

  container.innerHTML = html;

  document.querySelector('#freeFood').textContent = food.freePrasad;
}

function renderPackages(packages) {
  const container = document.querySelector('#packages-container');
  if (!container) return;

  let html = "";

  // Package cards
  packages.forEach(pkg => {
    html += `
      <div class="package-highlight">
        <h3 style="display: flex; align-items: center; gap: 8px;">
          <i class="fas fa-route" style="color: var(--primary);"></i>
          ${pkg.name}
        </h3>

        <p style="margin: 6px 0 4px;">
          Complete cab + tour package. Contact <strong>${pkg.contact}</strong>
        </p>

        <p style="font-size:0.9rem;">
          <i class="fas fa-car"></i>
          YatraDham cab service also available at same number.
        </p>

        <a href="${pkg.bookingUrl}" target="_blank" style="color: var(--primary); font-size: 0.85rem;">
          Book Now
        </a>
      </div>
    `;
  });

  // Final "Call for more"
  html += `
    <div class="package-highlight" style="background:#fff3e0;">
      <h3 style="display:flex;align-items:center;gap:8px;">
        <i class="fas fa-phone" style="color:green;"></i>
        Need more packages?
      </h3>

      <p style="margin:6px 0;">
        Call us for custom tours, cab booking & pilgrimage packages.
      </p>

      <p>
        📞 <strong>+91 ${packages[0]?.contact || "0000000000"}</strong>
      </p>
    </div>
  `;

  container.innerHTML = html;
}