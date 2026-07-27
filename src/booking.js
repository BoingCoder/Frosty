import gsap from "gsap";
import "./booking.css";
import { bookingConfig, bookingSteps } from "./data/booking.js";

const state = {
  currentStep: 0,
  values: {
    date: "",
    time: "",
    name: "",
    email: "",
    phone: "",
    eventType: "",
    guestCount: "",
    notes: "",
  },
  submitting: false,
};

let calendarCursor = new Date();
calendarCursor.setDate(1);
calendarCursor.setHours(12, 0, 0, 0);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mount = document.querySelector("#booking-app");

mount.innerHTML = `
  <section class="booking-page">
    <header class="booking-header">
      <a class="wordmark" href="./index.html" aria-label="Frost & Flavors NJ, home">
        <span>Frost <i>&</i></span>
        <span>Flavors <small>NJ</small></span>
      </a>
      <a class="home-link" href="./index.html">
        <span aria-hidden="true">←</span><span>Back home</span>
      </a>
    </header>
    <div class="booking-shell">
      <aside class="booking-aside">
        <span class="booking-aside__label">Book the live bar</span>
        <blockquote>One thoughtful detail at a time.</blockquote>
        <div>
          <div class="progress-meta">
            <span class="progress-copy">Step 1 of ${bookingSteps.length}</span>
            <span class="progress-percent">11%</span>
          </div>
          <div
            class="progress-track"
            role="progressbar"
            aria-valuemin="1"
            aria-valuemax="${bookingSteps.length}"
            aria-valuenow="1"
            aria-label="Booking progress"
          >
            <div class="progress-fill"></div>
          </div>
        </div>
      </aside>
      <form class="booking-form" novalidate>
        <div class="step-stage"></div>
        <p class="sr-only status-live" aria-live="polite"></p>
      </form>
    </div>
  </section>
`;

const form = mount.querySelector(".booking-form");
const stage = mount.querySelector(".step-stage");
const progressFill = mount.querySelector(".progress-fill");
const progressTrack = mount.querySelector(".progress-track");
const progressCopy = mount.querySelector(".progress-copy");
const progressPercent = mount.querySelector(".progress-percent");
const statusLive = mount.querySelector(".status-live");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatSelectedDate(value) {
  if (!value) return "No date selected";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function calendarMarkup() {
  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayMonth = new Date();
  todayMonth.setDate(1);
  todayMonth.setHours(12, 0, 0, 0);
  const previousDisabled = calendarCursor <= todayMonth;
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(calendarCursor);
  const days = [];

  for (let index = 0; index < firstWeekday; index += 1) {
    days.push('<span class="calendar-blank" aria-hidden="true"></span>');
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day, 12);
    const value = toIsoDate(date);
    const disabled = value < tomorrow();
    const selected = state.values.date === value;
    const label = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(date);
    days.push(`
      <button
        class="calendar-day ${selected ? "is-selected" : ""}"
        type="button"
        data-date="${value}"
        aria-label="${label}"
        aria-pressed="${selected}"
        ${disabled ? "disabled" : ""}
      >
        <span>${day}</span>
      </button>
    `);
  }

  return `
    <div class="calendar-card">
      <div class="calendar-header">
        <button class="calendar-nav" type="button" data-direction="-1"
          aria-label="Previous month" ${previousDisabled ? "disabled" : ""}>←</button>
        <strong class="calendar-month" aria-live="polite">${monthLabel}</strong>
        <button class="calendar-nav" type="button" data-direction="1" aria-label="Next month">→</button>
      </div>
      <div class="calendar-weekdays" aria-hidden="true">
        ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => `<span>${day}</span>`).join("")}
      </div>
      <div class="calendar-grid">${days.join("")}</div>
      <div class="calendar-selection">
        <span>Selected date</span>
        <strong>${formatSelectedDate(state.values.date)}</strong>
      </div>
    </div>
  `;
}

function fieldMarkup(step) {
  const value = state.values[step.id];

  if (step.id === "date") {
    if (value) {
      calendarCursor = new Date(`${value}T12:00:00`);
      calendarCursor.setDate(1);
    }
    return `
      <div class="calendar-wrap">${calendarMarkup()}</div>
    `;
  }

  if (step.id === "time") {
    return `
      <div class="time-grid" role="radiogroup" aria-label="Event start time">
        ${bookingConfig.timeSlots
          .map(
            (time) => `
              <button class="choice ${value === time ? "is-selected" : ""}" type="button" role="radio"
                aria-checked="${value === time}" data-value="${time}">${time}</button>
            `,
          )
          .join("")}
      </div>
    `;
  }

  if (step.id === "eventType") {
    return `
      <div class="choice-grid" role="radiogroup" aria-label="Event type">
        ${bookingConfig.eventTypes
          .map(
            (type) => `
              <button class="choice ${value === type ? "is-selected" : ""}" type="button" role="radio"
                aria-checked="${value === type}" data-value="${type}">${type}</button>
            `,
          )
          .join("")}
      </div>
    `;
  }

  if (step.id === "notes") {
    return `
      <label class="field-label" for="notes">Extra notes</label>
      <textarea class="booking-textarea" id="notes" name="notes"
        placeholder="Venue, dietary needs, setup details…">${escapeHtml(value)}</textarea>
    `;
  }

  const types = {
    name: ["text", "Your full name", "name"],
    email: ["email", "you@example.com", "email"],
    phone: ["tel", "(555) 123-4567", "tel"],
    guestCount: ["number", "Estimated guest count", "off"],
  };
  const [type, placeholder, autocomplete] = types[step.id];
  const minimum = step.id === "guestCount" ? ' min="1" inputmode="numeric"' : "";
  return `
    <label class="field-label" for="${step.id}">${step.title}</label>
    <input class="booking-input" id="${step.id}" name="${step.id}" type="${type}"
      value="${escapeHtml(value)}" placeholder="${placeholder}" autocomplete="${autocomplete}"${minimum}
      ${step.required ? "required" : ""} />
  `;
}

function reviewMarkup() {
  const labels = {
    date: "Date",
    time: "Time",
    name: "Name",
    email: "Email",
    phone: "Phone",
    eventType: "Event",
    guestCount: "Guests",
    notes: "Notes",
  };
  return `
    <dl class="review-list">
      ${Object.entries(labels)
        .map(
          ([key, label]) => `
            <div class="review-item">
              <dt>${label}</dt>
              <dd>${escapeHtml(state.values[key] || "Not provided")}</dd>
            </div>
          `,
        )
        .join("")}
    </dl>
  `;
}

function renderStep(direction = 1) {
  const step = bookingSteps[state.currentStep];
  const previous = stage.querySelector(".booking-step");
  const next = document.createElement("section");
  next.className = "booking-step";
  next.dataset.step = step.id;
  next.innerHTML = `
    <span class="step-eyebrow">${step.eyebrow}</span>
    <h1>${step.title}</h1>
    <p class="step-hint">${step.hint}</p>
    ${step.id === "review" ? reviewMarkup() : fieldMarkup(step)}
    <p class="field-error" role="alert"></p>
    <div class="step-actions">
      ${state.currentStep > 0 ? '<button class="step-button step-button--back" type="button">Back</button>' : ""}
      <button class="step-button ${step.id === "review" ? "step-button--submit" : "step-button--next"}"
        type="${step.id === "review" ? "submit" : "button"}">
        ${step.id === "review" ? "Submit request" : step.required ? "Continue" : "Continue or skip"}
      </button>
    </div>
  `;
  stage.append(next);
  requestAnimationFrame(() => {
    gsap.to(stage, {
      height: next.scrollHeight,
      duration: reducedMotion ? 0.1 : 0.42,
      ease: "power2.out",
    });
  });
  bindStep(next, step);
  updateProgress();

  const distance = reducedMotion ? 0 : 34 * direction;
  gsap.fromTo(
    next,
    { x: distance, opacity: 0, filter: reducedMotion ? "none" : "blur(5px)" },
    { x: 0, opacity: 1, filter: "blur(0px)", duration: reducedMotion ? 0.18 : 0.72, ease: "power3.out" },
  );
  if (previous) {
    gsap.to(previous, {
      x: -distance,
      opacity: 0,
      duration: reducedMotion ? 0.12 : 0.38,
      ease: "power2.in",
      onComplete: () => previous.remove(),
    });
  }

  requestAnimationFrame(() => {
    const focusTarget = next.querySelector(
      ".calendar-day.is-selected, .calendar-day:not(:disabled), input, textarea, .choice, .step-button--submit",
    );
    focusTarget?.focus({ preventScroll: true });
  });
  statusLive.textContent = `${step.title}. Step ${state.currentStep + 1} of ${bookingSteps.length}.`;
}

function bindStep(element, step) {
  if (step.id === "date") bindCalendar(element);
  element.querySelectorAll(".choice").forEach((choice) => {
    choice.addEventListener("click", () => {
      state.values[step.id] = choice.dataset.value;
      element.querySelectorAll(".choice").forEach((item) => {
        const selected = item === choice;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-checked", String(selected));
      });
      element.querySelector(".field-error").textContent = "";
    });
  });
  element.querySelector(".step-button--next")?.addEventListener("click", nextStep);
  element.querySelector(".step-button--back")?.addEventListener("click", previousStep);
}

function bindCalendar(element) {
  element.querySelectorAll(".calendar-nav").forEach((button) => {
    button.addEventListener("click", () => {
      calendarCursor.setMonth(calendarCursor.getMonth() + Number(button.dataset.direction));
      const wrap = element.querySelector(".calendar-wrap");
      wrap.innerHTML = calendarMarkup();
      bindCalendar(element);
      wrap.querySelector(".calendar-day.is-selected, .calendar-day:not(:disabled)")?.focus();
    });
  });

  element.querySelectorAll(".calendar-day:not(:disabled)").forEach((button) => {
    button.addEventListener("click", () => {
      state.values.date = button.dataset.date;
      element.querySelectorAll(".calendar-day").forEach((day) => {
        const selected = day === button;
        day.classList.toggle("is-selected", selected);
        day.setAttribute("aria-pressed", String(selected));
      });
      element.querySelector(".calendar-selection strong").textContent = formatSelectedDate(state.values.date);
      element.querySelector(".field-error").textContent = "";
    });

    button.addEventListener("keydown", (event) => {
      const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (!(event.key in offsets)) return;
      event.preventDefault();
      const available = [...element.querySelectorAll(".calendar-day:not(:disabled)")];
      const current = available.indexOf(button);
      available[Math.max(0, Math.min(available.length - 1, current + offsets[event.key]))]?.focus();
    });
  });
}

function readCurrentValue() {
  const step = bookingSteps[state.currentStep];
  const field = stage.querySelector(`[name="${step.id}"]`);
  if (field) state.values[step.id] = field.value.trim();
  return step;
}

function validate(step) {
  const value = state.values[step.id];
  if (step.required && !value) return "Please answer this before continuing.";
  if (step.id === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter a valid email address.";
  }
  if (step.id === "date" && value && value < tomorrow()) {
    return "Choose a future date.";
  }
  if (step.id === "guestCount" && value && Number(value) < 1) {
    return "Guest count must be at least 1.";
  }
  return "";
}

function nextStep() {
  const step = readCurrentValue();
  const error = validate(step);
  if (error) {
    stage.querySelector(".field-error").textContent = error;
    stage.querySelector("input, textarea, .choice")?.focus();
    return;
  }
  state.currentStep += 1;
  renderStep(1);
}

function previousStep() {
  readCurrentValue();
  state.currentStep -= 1;
  renderStep(-1);
}

function updateProgress() {
  const current = state.currentStep + 1;
  const percent = Math.round((current / bookingSteps.length) * 100);
  progressCopy.textContent = `Step ${current} of ${bookingSteps.length}`;
  progressPercent.textContent = `${percent}%`;
  progressTrack.setAttribute("aria-valuenow", String(current));
  gsap.to(progressFill, {
    width: `${percent}%`,
    duration: reducedMotion ? 0.15 : 0.6,
    ease: "power3.out",
  });
}

async function submitBooking(payload) {
  if (bookingConfig.endpoint) {
    const response = await fetch(bookingConfig.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("The booking service could not accept the request.");
    return response.json();
  }

  const confirmationId = `FF-${Date.now().toString(36).toUpperCase()}`;
  const saved = JSON.parse(localStorage.getItem("frost-booking-requests") || "[]");
  saved.push({ ...payload, confirmationId });
  localStorage.setItem("frost-booking-requests", JSON.stringify(saved));
  await new Promise((resolve) => setTimeout(resolve, 450));
  return { confirmationId, previewMode: true };
}

function renderSuccess(result) {
  const previous = stage.querySelector(".booking-step");
  const success = document.createElement("section");
  success.className = "booking-step";
  success.innerHTML = `
    <span class="success-mark" aria-hidden="true">✓</span>
    <span class="step-eyebrow">Request received</span>
    <h1>We’ll be in touch.</h1>
    <p class="step-hint">
      Thanks, ${escapeHtml(state.values.name)}. Your request number is
      <span class="success-id">${result.confirmationId}</span>.
    </p>
    <div class="step-actions">
      <a class="step-button step-button--next" href="./index.html">Return home</a>
    </div>
  `;
  stage.append(success);
  gsap.fromTo(
    success,
    { y: reducedMotion ? 0 : 24, opacity: 0 },
    { y: 0, opacity: 1, duration: reducedMotion ? 0.18 : 0.75, ease: "power3.out" },
  );
  previous?.remove();
  progressCopy.textContent = "Complete";
  progressPercent.textContent = "100%";
  gsap.to(progressFill, { width: "100%", duration: 0.4 });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.submitting) return;
  state.submitting = true;
  const button = stage.querySelector(".step-button--submit");
  const errorNode = stage.querySelector(".field-error");
  button.disabled = true;
  button.textContent = "Sending…";
  try {
    const result = await submitBooking({
      ...state.values,
      submittedAt: new Date().toISOString(),
      source: "Frost & Flavors booking page",
    });
    renderSuccess(result);
  } catch (error) {
    errorNode.textContent = error.message || "Something went wrong. Please try again.";
    button.disabled = false;
    button.textContent = "Submit request";
    state.submitting = false;
  }
});

form.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey || event.target.tagName === "TEXTAREA") return;
  if (bookingSteps[state.currentStep].id === "review") return;
  event.preventDefault();
  nextStep();
});

renderStep();
