const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");
const form = document.querySelector(".booking-form");
const glow = document.querySelector(".cursor-glow");
const themeButton = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const openingStatus = document.querySelector("#opening-status");

const openingHours = {
  Mon: [9 * 60, 18 * 60 + 30],
  Tue: [9 * 60, 19 * 60],
  Wed: [9 * 60, 19 * 60],
  Thu: [9 * 60, 19 * 60],
  Fri: [9 * 60, 21 * 60],
  Sat: [8 * 60 + 30, 17 * 60],
  Sun: null,
};

const formatMinutes = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const updateOpeningStatus = () => {
  if (!openingStatus) return;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Zurich",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const value = (type) => parts.find((part) => part.type === type)?.value;
  const today = openingHours[value("weekday")];
  const currentMinutes = Number(value("hour")) * 60 + Number(value("minute"));
  const text = openingStatus.querySelector(".status-text");

  openingStatus.classList.remove("status-open", "status-closing", "status-closed");
  if (!today || currentMinutes < today[0] || currentMinutes >= today[1]) {
    openingStatus.classList.add("status-closed");
    text.textContent = "Closed";
    return;
  }
  if (today[1] - currentMinutes <= 30) {
    openingStatus.classList.add("status-closing");
    text.textContent = `Gleich zu · ${formatMinutes(today[1])}`;
    return;
  }
  openingStatus.classList.add("status-open");
  text.textContent = `Geöffnet · bis ${formatMinutes(today[1])}`;
};

updateOpeningStatus();
window.setInterval(updateOpeningStatus, 60_000);

const updateThemeButton = () => {
  const light = document.documentElement.dataset.theme === "light";
  themeButton?.setAttribute("aria-pressed", String(light));
  themeButton?.setAttribute("aria-label", light ? "Darkmode aktivieren" : "Lightmode aktivieren");
  themeColor?.setAttribute("content", light ? "#f0ede6" : "#090909");
};

updateThemeButton();

themeButton?.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("atelier-theme", nextTheme);
  updateThemeButton();
});

menuButton?.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  menuButton.setAttribute("aria-label", open ? "Menü öffnen" : "Menü schließen");
  navigation.classList.toggle("open", !open);
});

const closeNavigation = () => {
  navigation?.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Menü öffnen");
};

navigation?.addEventListener("click", (event) => {
  if (!event.target.matches("a")) return;
  closeNavigation();
});

document.addEventListener("click", (event) => {
  if (!navigation?.classList.contains("open")) return;
  if (navigation.contains(event.target) || menuButton?.contains(event.target)) return;
  closeNavigation();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeNavigation();
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -30px" });

document.querySelectorAll(".reveal").forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
  observer.observe(item);
});

window.addEventListener("pointermove", (event) => {
  if (!glow) return;
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
}, { passive: true });

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button");
  button.disabled = true;
  button.querySelector("span").textContent = "Anfrage wird gesendet ...";

  window.setTimeout(() => {
    status.textContent = "Danke. Wir melden uns in Kürze mit deiner Bestätigung.";
    button.querySelector("span").textContent = "Anfrage gesendet";
    form.reset();
    window.setTimeout(() => {
      button.disabled = false;
      button.querySelector("span").textContent = "Nachricht senden";
    }, 2800);
  }, 700);
});
