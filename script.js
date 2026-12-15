// ---------------------------------------------------------------------------
// Prototype settings — everything the team is likely to want to change.
// ---------------------------------------------------------------------------
const CONFIG = {
  brand: "Get Home Warranty Plans",
  phone: "+18335361239",            // dialed by the call buttons
  phoneDisplay: "(833) 536-1239",   // shown on the page
  callNote: "Free quote · No obligation",
  checkingStepMs: 1100,             // time spent on each line of the checking screen
  match: {
    name: "Cinch Home Services",
    logo: "images/cinch-logo.svg",
    // Shown under "What to expect when you call" — keep these to things we can stand behind.
    points: [
      "A free, no-obligation quote for your home",
      "Plan options explained by a specialist",
      "Answers to your coverage questions before you decide",
    ],
  },
  disclosure:
    "Get Home Warranty Plans is an independent service, not a warranty provider. We may be compensated when you call a provider we feature.",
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
  document.querySelector("[data-call-note]").textContent = CONFIG.callNote;
  document.querySelector("[data-disclosure]").textContent = CONFIG.disclosure;
  document.querySelector("[data-match-name]").textContent = CONFIG.match.name;
  const logo = document.querySelector("[data-match-logo]");
  logo.src = CONFIG.match.logo;
  logo.alt = `${CONFIG.match.name} logo`;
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
