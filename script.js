// ---------------------------------------------------------------------------
// Prototype settings — everything the team is likely to want to change.
// ---------------------------------------------------------------------------
const CONFIG = {
  brand: "Get Home Warranty Plans",
  phone: "+18005550199",            // dialed by the call buttons (placeholder)
  phoneDisplay: "(800) 555-0199",   // shown on the page
  callHours: "Open today until 9pm ET · No obligation",
  checkingStepMs: 1100,             // time spent on each line of the checking screen
  match: {
    name: "Top-Rated Provider",     // placeholder until real matching exists
    rating: "4.8 / 5 homeowner rating",
    points: [
      "Covers major appliances and home systems",
      "Plans starting around $1 a day",
      "24/7 claims with a local technician network",
    ],
  },
};

// ---------------------------------------------------------------------------

const steps = {
  zip: document.getElementById("step-zip"),
  checking: document.getElementById("step-checking"),
  match: document.getElementById("step-match"),
};
const zipForm = document.getElementById("zip-form");
const zipInput = document.getElementById("zip");
const zipError = document.getElementById("zip-error");
const checklistItems = [...document.querySelectorAll("#checklist li")];
const progress = document.querySelector(".progress");
const progressBar = document.getElementById("progress-bar");

let timers = [];

function applyConfig() {
  document.querySelectorAll("[data-brand]").forEach((el) => (el.textContent = CONFIG.brand));
  document.querySelectorAll("[data-phone-display]").forEach((el) => (el.textContent = CONFIG.phoneDisplay));
  document.querySelectorAll("[data-call-link]").forEach((el) => {
    el.href = `tel:${CONFIG.phone}`;
    el.setAttribute("aria-label", `Call ${CONFIG.phoneDisplay}`);
  });
  document.querySelector("[data-call-hours]").textContent = CONFIG.callHours;
  document.querySelector("[data-match-name]").textContent = CONFIG.match.name;
  document.querySelector("[data-match-rating]").textContent = `★ ${CONFIG.match.rating}`;
  const points = document.querySelector("[data-match-points]");
  points.replaceChildren(
    ...CONFIG.match.points.map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    })
  );
}

function showStep(name) {
  Object.entries(steps).forEach(([key, el]) => {
    const active = key === name;
    el.hidden = !active;
    el.classList.toggle("is-active", active);
  });
  document.body.dataset.step = name;
  window.scrollTo(0, 0);
  // Move focus to the new screen's heading so keyboard and screen-reader users follow along.
  if (name !== "zip") steps[name].querySelector("h1").focus();
}

function setProgress(pct) {
  progressBar.style.width = `${pct}%`;
  progress.setAttribute("aria-valuenow", String(Math.round(pct)));
}

function runChecking(zip) {
  document.querySelectorAll("[data-zip]").forEach((el) => (el.textContent = zip));
  checklistItems.forEach((li) => li.classList.remove("is-current", "is-done"));
  setProgress(0);
  showStep("checking");

  const total = checklistItems.length;
  checklistItems.forEach((li, i) => {
    timers.push(
      setTimeout(() => {
        if (i > 0) {
          checklistItems[i - 1].classList.remove("is-current");
          checklistItems[i - 1].classList.add("is-done");
        }
        li.classList.add("is-current");
        setProgress(((i + 0.6) / total) * 100);
      }, i * CONFIG.checkingStepMs)
    );
  });

  timers.push(
    setTimeout(() => {
      const last = checklistItems[total - 1];
      last.classList.remove("is-current");
      last.classList.add("is-done");
      setProgress(100);
    }, total * CONFIG.checkingStepMs)
  );

  timers.push(setTimeout(() => showStep("match"), total * CONFIG.checkingStepMs + 600));
}

function reset() {
  timers.forEach(clearTimeout);
  timers = [];
  zipInput.value = "";
  showStep("zip");
  zipInput.focus();
}

zipInput.addEventListener("input", () => {
  zipInput.value = zipInput.value.replace(/\D/g, "").slice(0, 5);
  zipError.hidden = true;
  zipInput.removeAttribute("aria-invalid");
});

zipForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const zip = zipInput.value.trim();
  if (!/^\d{5}$/.test(zip)) {
    zipError.hidden = false;
    zipInput.setAttribute("aria-invalid", "true");
    zipInput.focus();
    return;
  }
  runChecking(zip);
});

document.getElementById("restart").addEventListener("click", reset);

applyConfig();
