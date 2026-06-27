const apiUrl = "/articles";
let deferredInstallPrompt = null;

function goToAddPage() {
  window.location.href = "artikel.html";
}

async function loadArticlesHome() {
  const list = document.getElementById("article-list");
  if (!list) return;

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error("Gagal memuat artikel.");

    const articles = await response.json();
    list.innerHTML = "";

    articles.forEach((article) => {
      list.innerHTML += `
      <div class="article-card">
        <h2 class="judul-artikel">${article.title}</h2>
        <div class="article-body">
          ${
            article.image
              ? `<img src="${article.image}" class="article-image">`
              : ""
          }
          <div class="article-desc">
            <p class="tanggal">
              <strong>Tanggal :</strong>
              ${new Date(article.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <hr>
            <p class="isi-artikel">${article.content}</p>
          </div>
        </div>
      </div>
    `;
    });
  } catch (error) {
    console.error(error);
    list.innerHTML =
      '<p class="error-message">Gagal memuat artikel. Periksa koneksi Anda.</p>';
  }
}

function setupInstallPrompt() {
  const installButton = document.getElementById("install-btn");

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;

    if (installButton) {
      installButton.style.display = "inline-block";
    }
  });

  if (installButton) {
    installButton.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const choiceResult = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installButton.style.display = "none";
      console.log("PWA install result:", choiceResult.outcome);
    });
  }
}

async function requestNotificationPermission() {
  if (!("Notification" in window)) return;

  try {
    const permission = await Notification.requestPermission();
    console.log("Notification permission:", permission);
  } catch (error) {
    console.warn(error);
  }
}

window.addEventListener("load", async () => {
  await loadArticlesHome();
  setupInstallPrompt();
  requestNotificationPermission();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(
      () => console.log("Service Worker registered."),
      (error) => console.error("Service Worker registration failed:", error),
    );
  }
});

if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    function (position) {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      document.getElementById("status").innerHTML =
        `Latitude: ${lat}<br>Longitude: ${lng}`;

      const map = L.map("map").setView([lat, lng], 15);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);

      L.marker([lat, lng]).addTo(map).bindPopup("Lokasi Anda").openPopup();
    },
    function (error) {
      document.getElementById("status").innerHTML =
        "Lokasi tidak dapat diakses.";
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    },
  );
} else {
  document.getElementById("status").innerHTML =
    "Browser tidak mendukung Geolocation.";
}
