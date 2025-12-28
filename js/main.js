var navLinks = document.querySelectorAll(".nav-link");
var sections = document.querySelectorAll(".app-section");
var sidebar = document.querySelector("#sidebar");
var toggleBtn = document.querySelector("#sidebar-toggle");

toggleBtn.addEventListener("click", (e) => {
  sidebar.style.transform =
    sidebar.style.transform === "translateX(0)"
      ? "translateX(-100%)"
      : "translateX(0)";
  e.stopPropagation();
});

document.addEventListener("click", () => {
  if (window.innerWidth < 1024) sidebar.style.transform = "translateX(-100%)";
});

window.addEventListener("resize", () => {
  if (window.innerWidth >= 1024) {
    sidebar.style.transform = "translateX(0)";
  } else {
    sidebar.style.transform = "translateX(-100%)";
  }
});

///////////////

for (var i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener("click", function (e) {
    aside(e);
  });
}

toggleBtn.addEventListener("click", function () {
  sidebar.classList.toggle("active");
});

function aside(e) {
  var section = e.currentTarget.getAttribute("data-section");

  for (var j = 0; j < sections.length; j++) {
    sections[j].classList.add("hidden");
  }

  document.getElementById(section).classList.remove("hidden");

  for (var k = 0; k < navLinks.length; k++) {
    navLinks[k].classList.remove("bg-blue-500/10", "text-blue-400");
    navLinks[k].classList.add("text-slate-300");
  }

  e.currentTarget.classList.add("bg-blue-500/10", "text-blue-400");
  e.currentTarget.classList.remove("text-slate-300");
}

////////////////////////////// section one ///////////////////////////////////////////////////////////////////////////////////////////

const apodImage = document.getElementById("apod-image");
const apodImageContainer = document.getElementById("apod-image-container");
const apodTitle = document.getElementById("apod-title");
const apodExplanation = document.getElementById("apod-explanation");
const apodDateInput = document.getElementById("apod-date-input");
const loadingSpinner = document.getElementById("apod-loading");

const apiKey = "dIgIE54opd8MqLlpnBuINoabRvOHB7hJfYEMVwQ0";
const baseUrl = "https://api.nasa.gov/planetary/apod";

async function getApodData(date = "") {
  const loadingSpinner = document.getElementById("apod-loading");
  const container = document.getElementById("apod-image-container");

  loadingSpinner.className =
    "absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 z-20";
  loadingSpinner.classList.remove("hidden");

  const oldMedia = container.querySelectorAll("img, iframe");
  oldMedia.forEach((el) => el.remove());

  try {
    const url = date
      ? `${baseUrl}?api_key=${apiKey}&date=${date}`
      : `${baseUrl}?api_key=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    if (response.ok) {
      spaceToday(data);
    }
  } catch (err) {
    console.error(err);
  } finally {
    loadingSpinner.classList.add("hidden");
  }
}

function spaceToday(data) {
  const optionsFull = { year: "numeric", month: "long", day: "numeric" };
  const optionsShort = { year: "numeric", month: "short", day: "numeric" };

  const dateObj = new Date(data.date);
  const formattedDateFull = dateObj.toLocaleDateString("en-US", optionsFull);
  const formattedDateShort = dateObj.toLocaleDateString("en-US", optionsShort);

  document.getElementById(
    "apod-date"
  ).innerText = `Astronomy Picture of the Day - ${formattedDateFull}`;
  document.getElementById(
    "apod-date-detail"
  ).innerHTML = `<i class="far fa-calendar mr-2"></i>${formattedDateFull}`;
  document.getElementById("apod-date-info").innerText = formattedDateFull;
  document.getElementById("apod-title").innerText = data.title;
  document.getElementById("apod-explanation").innerText = data.explanation;
  document.getElementById("apod-media-type").innerText = data.media_type;
  document.getElementById("apod-copyright").innerText = data.copyright
    ? `© ${data.copyright}`
    : "Public Domain";

  const dateInput = document.getElementById("apod-date-input");
  const dateLabelSpan = document.querySelector(".date-input-wrapper span");

  if (dateInput) dateInput.value = data.date;

  if (dateLabelSpan) dateLabelSpan.innerText = formattedDateShort;

  const container = document.getElementById("apod-image-container");
  const oldMedia = container.querySelectorAll("img, iframe");
  oldMedia.forEach((el) => el.remove());

  if (data.media_type === "image") {
    const img = document.createElement("img");
    img.id = "apod-image";
    img.src = data.url;
    img.className =
      "w-full h-full object-cover transition-opacity duration-500";
    container.prepend(img);

    const fullResBtn = container.querySelector("button");
    if (fullResBtn) {
      fullResBtn.onclick = () => window.open(data.hdurl || data.url, "_blank");
    }
  } else if (data.media_type === "video") {
    const iframe = document.createElement("iframe");
    iframe.src = data.url;
    iframe.className = "w-full h-full rounded-2xl";
    iframe.allowFullscreen = true;
    container.prepend(iframe);
  }
}

apodDateInput.addEventListener("input", (e) => {
  const selectedDate = e.target.value;
  if (selectedDate) {
    const options = { year: "numeric", month: "short", day: "numeric" };
    const formatted = new Date(selectedDate).toLocaleDateString(
      "en-US",
      options
    );
    const dateLabelSpan = document.querySelector(".date-input-wrapper span");
    if (dateLabelSpan) dateLabelSpan.innerText = formatted;
  }
});

document.getElementById("load-date-btn").addEventListener("click", () => {
  getApodData(apodDateInput.value);
});

document.getElementById("today-apod-btn").addEventListener("click", () => {
  getApodData();
});

window.onload = () => {
  const today = new Date().toISOString().split("T")[0];
  apodDateInput.max = today;
  getApodData();
};

/////////////////////////////// section two ////////////////////////////////////////////////////////////////////////////////////////////

const API_URL = "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

async function getLaunches() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    const launches = data.results;

    if (launches && launches.length > 0) {
      updateFeatured(launches[0]);
      updateInfo(launches.slice(1));
    }
  } catch (error) {
    console.error("Error fetching launches:", error);
  }
}

function updateFeatured(launch) {
  const featuredSection = document.querySelector("#featured-launch");
  if (!featuredSection) return;

  const launchDate = new Date(launch.net);
  const today = new Date();
  const isToday = launchDate.toDateString() === today.toDateString();
  const diffTime = launchDate - today;
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const countdownBox = featuredSection.querySelector(
    ".inline-flex.items-center.gap-3.px-6.py-3"
  );

  if (isToday || daysLeft <= 0) {
    countdownBox.style.display = "none";
  } else {
    countdownBox.style.display = "inline-flex";
    countdownBox.querySelector(".text-2xl.font-bold").textContent = daysLeft;
  }

  let countryFull = launch.pad?.location?.country?.name || "Unknown";

  const padName = launch.pad?.name || "";
  const locationName = launch.pad?.location?.name || "";
  const fullLocation = padName.includes(locationName)
    ? padName
    : `${padName}, ${locationName}`;

  const dateOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const formattedLaunchDate = launchDate.toLocaleDateString(
    "en-US",
    dateOptions
  );
  const launchTime =
    new Date(launch.net).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    }) + " UTC";

  featuredSection.querySelector("h3").textContent = launch.name;

  featuredSection.querySelector(".text-slate-300").textContent =
    launch.mission?.description ||
    "Mission details are currently being finalized.";

  const infoDivs = featuredSection.querySelectorAll(".text-slate-400 span");
  infoDivs[0].textContent =
    launch.launch_service_provider?.name || "Unknown Provider";
  infoDivs[1].textContent =
    launch.rocket?.configuration?.full_name ||
    launch.rocket?.configuration?.name ||
    "N/A";

  const details = featuredSection.querySelectorAll(
    ".bg-slate-900\\/50 p.font-semibold"
  );
  details[0].textContent = formattedLaunchDate;
  details[1].textContent = launchTime;
  details[2].textContent = fullLocation;
  details[3].textContent = countryFull;

  const imageContainer = featuredSection.querySelector(
    ".relative.h-full.min-h-\\[400px\\]"
  );
  const imageUrl = launch.image?.url || launch.image?.thumbnail_url;

  if (imageUrl) {
    imageContainer.innerHTML = `<img src="${imageUrl}" class="w-full h-full object-cover">`;
  } else {
    imageContainer.innerHTML = `<div class="flex items-center justify-center h-full bg-slate-800"><i class="fas fa-rocket text-9xl text-slate-700/50"></i></div>`;
  }
  imageContainer.innerHTML += `<div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>`;
}

function updateInfo(launches) {
  const grid = document.querySelector("#launches-grid");
  if (!grid) return;

  grid.innerHTML = launches
    .map((launch) => {
      const imageUrl = launch.image?.url || launch.image?.thumbnail_url;
      const mediaContent = imageUrl
        ? `<img src="${imageUrl}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">`
        : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`;

      const launchDate = new Date(launch.net).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
      const launchTime =
        new Date(launch.net).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          timeZone: "UTC",
        }) + " UTC";

      return `
            <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
              <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
                ${mediaContent}
                <div class="absolute top-3 right-3">
                  <span class="px-3 py-1 bg-blue-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                    ${launch.status?.abbrev || "TBD"}
                  </span>
                </div>
              </div>
              <div class="p-5">
                <div class="mb-3">
                  <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${
                    launch.name
                  }</h4>
                  <p class="text-sm text-slate-400 flex items-center gap-2">
                    <i class="fas fa-building text-xs"></i> ${
                      launch.launch_service_provider?.name || "N/A"
                    }
                  </p>
                </div>
                <div class="space-y-2 mb-4">
                  <div class="flex items-center gap-2 text-sm text-slate-300">
                    <i class="fas fa-calendar text-slate-500 w-4"></i>
                    <span>${launchDate}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm text-slate-300">
                    <i class="fas fa-clock text-slate-500 w-4"></i>
                    <span>${launchTime}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm text-slate-300">
                    <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                    <span class="line-clamp-1">${
                      launch.pad?.location?.name || "TBD"
                    }</span>
                  </div>
                </div>
                <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
                  <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
                  <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>
                </div>
              </div>
            </div>`;
    })
    .join("");
}

getLaunches();

/////////////////////////////// section three ////////////////////////////////////////////////////////////////////////////////////////////

const planetIdMap = {
  mercury: "mercure",
  venus: "venus",
  earth: "terre",
  mars: "mars",
  jupiter: "jupiter",
  saturn: "saturne",
  uranus: "uranus",
  neptune: "neptune",
};

let planets = [];

const $ = (id) => document.getElementById(id);
const text = (id, value) => ($(id).textContent = value ?? "N/A");
const sci = (v, e, unit) => (v ? `${v} × 10^${e} ${unit}` : "N/A");

async function getPlanets() {
  if (planets.length) return planets;
  try {
    const res = await fetch(
      "https://solar-system-opendata-proxy.vercel.app/api/planets"
    );
    const data = await res.json();
    planets = data.bodies.filter((b) => b.isPlanet);
    return planets;
  } catch (err) {
    console.error("Error fetching planets:", err);
    return [];
  }
}

function selectedPlanet(p) {
  text("planet-detail-name", p.englishName);
  text("planet-detail-description", p.description);

  const img = $("planet-detail-image");
  img.src = p.image;
  img.alt = p.englishName;

  text("planet-distance", `${(p.semimajorAxis / 1e6).toFixed(1)} M km`);
  text("planet-radius", `${p.meanRadius.toLocaleString()} km`);
  text("planet-mass", sci(p.mass?.massValue, p.mass?.massExponent, "kg"));
  text("planet-density", `${p.density} g/cm³`);
  text("planet-orbital-period", `${p.sideralOrbit.toFixed(1)} days`);
  text("planet-rotation", `${p.sideralRotation.toFixed(1)} hours`);
  text("planet-moons", p.moons?.length || 0);
  text("planet-gravity", `${p.gravity} m/s²`);
  text("planet-discoverer", p.discoveredBy || "Known since antiquity");
  text("planet-discovery-date", p.discoveryDate || "Ancient");
  text("planet-volume", sci(p.vol?.volValue, p.vol?.volExponent, "km³"));
  text("planet-perihelion", `${(p.perihelion / 1e6).toFixed(1)} M km`);
  text("planet-aphelion", `${(p.aphelion / 1e6).toFixed(1)} M km`);
  text("planet-eccentricity", p.eccentricity.toFixed(4));
  text("planet-inclination", `${p.inclination.toFixed(1)}°`);
  text("planet-axial-tilt", `${p.axialTilt.toFixed(1)}°`);
  text("planet-temp", `${p.avgTemp}°C`);
  text("planet-escape", `${p.escape.toFixed(0)} km/s`);
  text("planet-body-type", p.bodyType);

  $("planet-facts").innerHTML = `
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Mass: ${sci(
        p.mass?.massValue,
        p.mass?.massExponent,
        "kg"
      )}</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Surface gravity: ${p.gravity} m/s²</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Density: ${p.density} g/cm³</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Axial tilt: ${p.axialTilt.toFixed(1)}°</span>
    </li>
  `;
}

async function planetClick(e) {
  const key = e.currentTarget.dataset.planetId;
  const id = planetIdMap[key];
  if (!id) return;

  await getPlanets();
  const planet = planets.find((p) => p.id === id);
  if (!planet) return;

  selectedPlanet(planet);

  document
    .querySelectorAll(".planet-card")
    .forEach((c) => c.classList.remove("ring-2", "ring-blue-400"));
  e.currentTarget.classList.add("ring-2", "ring-blue-400");
}

(async () => {
  await getPlanets();

  document
    .querySelectorAll(".planet-card")
    .forEach((c) => c.addEventListener("click", planetClick));

  const earth = planets.find((p) => p.id === "terre");
  if (earth) selectedPlanet(earth);

  const earthCard = document.querySelector('[data-planet-id="earth"]');
  if (earthCard) earthCard.classList.add("ring-2", "ring-blue-400");
})();