"use strict";

/* ==================================================
   CONFIGURACIÓN
================================================== */

// Contacto del desarrollador para la demo.

const clinicWhatsApp = "5491176004462";

const clinicInstagram =
  "https://www.instagram.com/srodriguez.web/";

const hasWhatsApp =
  /^\d{8,15}$/.test(clinicWhatsApp);


/* ==================================================
   NAVEGACIÓN DESPLEGABLE
================================================== */

const siteHeader = document.querySelector(".site-header");

const menuToggle = document.querySelector(".menu-toggle");

const mainNav = document.querySelector("#main-nav");

const menuLabel = document.querySelector(".menu-toggle-label");

function isMenuOpen() {

  return menuToggle.getAttribute("aria-expanded") === "true";

}

function setMenuOpen(isOpen) {

  menuToggle.setAttribute(
    "aria-expanded",
    String(isOpen)
  );

  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Cerrar menú" : "Abrir menú"
  );

  menuLabel.textContent =
    isOpen ? "Cerrar" : "Menú";

  mainNav.hidden = !isOpen;

  if (isOpen) {

    siteHeader.classList.remove("is-hidden");

  }

  updateHeaderAppearance();
  updateFloatingContact();

}

function updateHeaderAppearance() {

  const solid =
    window.scrollY > 30 || isMenuOpen();

  siteHeader.classList.toggle("is-solid", solid);

}

menuToggle.hidden = false;

setMenuOpen(false);

menuToggle.addEventListener("click", () => {

  setMenuOpen(!isMenuOpen());

});

mainNav.querySelectorAll("a").forEach((link) => {

  link.addEventListener("click", () => {

    setMenuOpen(false);

    const destination = document.querySelector(
      link.getAttribute("href")
    );

    if (destination) {

      const heading = destination.querySelector("h1, h2");

      if (heading) {

        heading.setAttribute("tabindex", "-1");

        heading.focus({
          preventScroll: true
        });

        heading.addEventListener(
          "blur",
          () => heading.removeAttribute("tabindex"),
          { once: true }
        );

      }

    }

  });

});

document.addEventListener("click", (event) => {

  if (!isMenuOpen()) return;

  const clickedInside =

    mainNav.contains(event.target) ||

    menuToggle.contains(event.target);

  if (!clickedInside) {

    setMenuOpen(false);

  }

});

document.addEventListener("keydown", (event) => {

  if (event.key === "Escape" && isMenuOpen()) {

    setMenuOpen(false);

    menuToggle.focus();

  }

});


/* ==================================================
   NAVBAR DINÁMICO SEGÚN EL SCROLL
================================================== */

let previousScroll = Math.max(0, window.scrollY);

let accumulatedScroll = 0;

let scrollPending = false;

let anchorNavigation = false;
let anchorTimer;

function beginAnchorNavigation() {
  anchorNavigation = true;
  showHeader();
  clearTimeout(anchorTimer);
  anchorTimer = setTimeout(() => {
    anchorNavigation = false;
    previousScroll = Math.max(0, window.scrollY);
    accumulatedScroll = 0;
  }, 220);
}

function updateFloatingContact() {
  const floating = document.querySelector("#whatsapp-float");
  if (!floating || floating.hidden) return;

  const appointment = document.querySelector("#turnos")?.getBoundingClientRect();
  const panel = document.querySelector(".appointment-panel")?.getBoundingClientRect();
  const footer = document.querySelector(".site-footer")?.getBoundingClientRect();
  const compact = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const height = window.innerHeight;
  const button = floating.getBoundingClientRect();

  const appointmentVisible = compact
    ? appointment && appointment.top < height * 0.92 && appointment.bottom > 0
    : panel && panel.top < button.bottom && panel.bottom > button.top &&
      panel.left < button.right && panel.right > button.left;

  const footerVisible = compact && footer && footer.top < height * 0.8;
  floating.classList.toggle(
    "is-suppressed",
    Boolean(isMenuOpen() || appointmentVisible || footerVisible)
  );
}

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !document.getElementById(link.getAttribute("href").slice(1))) return;

  beginAnchorNavigation();
});

function showHeader() {

  siteHeader.classList.remove("is-hidden");

  accumulatedScroll = 0;

}

function handleHeaderScroll() {

  const maxScroll = Math.max(

    0,

    document.documentElement.scrollHeight -
    window.innerHeight

  );

  const currentScroll = Math.max(

    0,

    Math.min(window.scrollY, maxScroll)

  );

  const difference =
    currentScroll - previousScroll;

  previousScroll = currentScroll;

  updateHeaderAppearance();

  updateFloatingContact();

  if (anchorNavigation) {
    showHeader();
    clearTimeout(anchorTimer);
    anchorTimer = setTimeout(() => {
      anchorNavigation = false;
      previousScroll = Math.max(0, window.scrollY);
      accumulatedScroll = 0;
    }, 160);
  }

  const keyboardNavigation =

    siteHeader.querySelector(":focus-visible") !== null;

  if (
    currentScroll <= 90 ||
    anchorNavigation ||
    isMenuOpen() ||
    keyboardNavigation
  ) {

    showHeader();

    return;

  }

  if (difference === 0) return;

  if (
    Math.sign(difference) !==
    Math.sign(accumulatedScroll)
  ) {

    accumulatedScroll = 0;

  }

  accumulatedScroll += difference;

  // Ocultar después de un desplazamiento descendente.

  if (accumulatedScroll > 28) {

    siteHeader.classList.add("is-hidden");

    accumulatedScroll = 0;

  }

  // Mostrar nuevamente al subir.

  else if (accumulatedScroll < -12) {

    showHeader();

  }

}

window.addEventListener(

  "scroll",

  () => {

    if (scrollPending) return;

    scrollPending = true;

    requestAnimationFrame(() => {

      handleHeaderScroll();

      scrollPending = false;

    });

  },

  { passive: true }

);

siteHeader.addEventListener("focusin", showHeader);

window.addEventListener("resize", () => {

  previousScroll = Math.max(0, window.scrollY);

  showHeader();

  updateHeaderAppearance();
  updateFloatingContact();

});

updateHeaderAppearance();


/* ==================================================
   ANIMACIONES AL RECORRER LA PÁGINA
================================================== */

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

const revealElements =
  document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

  const revealObserver = new IntersectionObserver(

    (entries, observer) => {

      entries.forEach((entry) => {

        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");

        // La animación solo se reproduce una vez.

        observer.unobserve(entry.target);

      });

    },

    {
      threshold: 0.12,
      rootMargin: "0px 0px -10px 0px"
    }

  );

  revealElements.forEach((element) => {

    revealObserver.observe(element);

  });

  if (!reducedMotion.matches) {

    document.documentElement.classList.add(
      "motion-ready"
    );

  }

  reducedMotion.addEventListener("change", (event) => {

    document.documentElement.classList.toggle(

      "motion-ready",

      !event.matches

    );

  });

}


/* ==================================================
   TRATAMIENTOS DESPLEGABLES
================================================== */

const treatmentItems =
  document.querySelectorAll(".treatment");

treatmentItems.forEach((currentItem) => {

  currentItem.addEventListener("toggle", () => {

    if (!currentItem.open) return;

    treatmentItems.forEach((otherItem) => {

      if (
        otherItem !== currentItem &&
        otherItem.open
      ) {

        otherItem.open = false;

      }

    });

  });

});


/* ==================================================
   SOLICITUD DE CONSULTA
================================================== */

const appointmentForm =
  document.querySelector("#appointment-form");

if (appointmentForm) {

  const steps = Array.from(

    appointmentForm.querySelectorAll(
      ".appointment-step"
    )

  );

  const backButton =
    document.querySelector("#appointment-back");

  const nextButton =
    document.querySelector("#appointment-next");

  const progressLabel =
    document.querySelector("#appointment-step-label");

  const progressFill =
    document.querySelector("#appointment-progress-fill");

  const result =
    document.querySelector("#appointment-result");

  const summary =
    document.querySelector("#appointment-summary");

  const resultTitle =
    document.querySelector("#appointment-result-title");

  const status =
    document.querySelector("#appointment-status");

  const whatsappLink =
    document.querySelector("#appointment-whatsapp");

  const editButton =
    document.querySelector("#appointment-edit");

  const treatmentSelect =
    document.querySelector("#appointment-treatment");

  const nameInput =
    document.querySelector("#appointment-name");

  const phoneInput =
    document.querySelector("#appointment-phone");

  const stepNames = [

    "Tu consulta",

    "Tu disponibilidad",

    "Tus datos"

  ];

  let currentStep = 0;


  /* ==================================================
     MOSTRAR UN PASO
  ================================================== */

  function showStep(index, moveFocus = true) {

    if (index < 0 || index >= steps.length) return;

    currentStep = index;

    steps.forEach((step, stepIndex) => {

      step.hidden = stepIndex !== index;

    });

    backButton.hidden = index === 0;

    nextButton.textContent =

      index === steps.length - 1

        ? "Revisar solicitud"

        : "Continuar";

    progressLabel.textContent =

      `Paso ${index + 1} de ${steps.length} · ${stepNames[index]}`;

    progressFill.style.width =

      `${((index + 1) / steps.length) * 100}%`;

    if (moveFocus) {
      const compact = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
      const legend = steps[index].querySelector("legend");
      const firstField = steps[index].querySelector("input, select");

      if (compact && legend) {
        legend.setAttribute("tabindex", "-1");
        legend.focus({ preventScroll: true });
        legend.addEventListener("blur", () => legend.removeAttribute("tabindex"), { once: true });

        const progress = appointmentForm.querySelector(".appointment-progress");
        const rect = progress.getBoundingClientRect();
        if (rect.top < 100 || rect.top > window.innerHeight * 0.65) {
          beginAnchorNavigation();
          progress.scrollIntoView({
            behavior: reducedMotion.matches ? "instant" : "smooth",
            block: "start"
          });
        }
      } else {
        firstField?.focus({ preventScroll: true });
      }
    }

    updateFloatingContact();

  }


  /* ==================================================
     VALIDACIÓN
  ================================================== */

  function validateStep(index) {

    const fields = Array.from(

      steps[index].querySelectorAll(
        "input, select"
      )

    );

    if (fields.includes(nameInput)) {

      nameInput.setCustomValidity(

        nameInput.value.trim()

          ? ""

          : "Ingresá un nombre de ejemplo."

      );

    }

    if (fields.includes(phoneInput)) {

      const phoneValue = phoneInput.value.trim();

      const phoneDigits = phoneValue.replace(/\D/g, "");

      const validPhone =

        /^[+\d\s().-]+$/.test(phoneValue) &&

        phoneDigits.length >= 8 &&

        phoneDigits.length <= 15;

      phoneInput.setCustomValidity(

        validPhone

          ? ""

          : "Ingresá un teléfono de ejemplo válido."

      );

    }

    const invalidField = fields.find(

      (field) => !field.checkValidity()

    );

    if (invalidField) {

      showStep(index, false);

      invalidField.focus();

      invalidField.reportValidity();

      return false;

    }

    return true;

  }

  nameInput.addEventListener("input", () => {

    nameInput.setCustomValidity("");

  });

  phoneInput.addEventListener("input", () => {

    phoneInput.setCustomValidity("");

  });


  /* ==================================================
     RESUMEN DE LA SOLICITUD
  ================================================== */

  function showSummary() {

    const data = new FormData(appointmentForm);

    const values = {

      treatment: String(data.get("treatment") || ""),

      day: String(data.get("day") || ""),

      time: String(data.get("time") || ""),

      name: String(data.get("name") || "").trim(),

      phone: String(data.get("phone") || "").trim()

    };

    const rows = [

      ["Consulta", values.treatment],

      ["Día", values.day],

      ["Horario", values.time],

      ["Nombre", values.name],

      ["Teléfono", values.phone]

    ];

    summary.replaceChildren();

    rows.forEach(([label, value]) => {

      const row = document.createElement("div");

      const term = document.createElement("dt");

      const description = document.createElement("dd");

      term.textContent = label;

      description.textContent = value;

      row.append(term, description);

      summary.append(row);

    });

    const message = [

      "Hola Santiago, estoy probando tu demo de Alma Dental.",

      "",

      "Esta es una solicitud de ejemplo generada por el formulario:",

      "",

      `Motivo de consulta: ${values.treatment}`,

      `Día de preferencia: ${values.day}`,

      `Franja horaria: ${values.time}`,

      `Nombre de ejemplo: ${values.name}`,

      `Teléfono de ejemplo: ${values.phone}`,

      "",

      "Me interesa conocer cómo se podría implementar esta funcionalidad en una web real."

    ].join("\n");

    whatsappLink.hidden = !hasWhatsApp;

    if (hasWhatsApp) {

      whatsappLink.href =

        `https://wa.me/${clinicWhatsApp}?text=${encodeURIComponent(message)}`;

      status.textContent =

        "Todavía no se enviaron datos. Podés abrir WhatsApp, revisar el mensaje de prueba y decidir si enviarlo al desarrollador. No se reservará ningún turno.";

    } else {

      whatsappLink.removeAttribute("href");

      status.textContent =

        "Modo demostración. No se enviaron datos ni se reservó ningún turno.";

    }

    appointmentForm.hidden = true;

    result.hidden = false;

    updateFloatingContact();

    resultTitle.focus({
      preventScroll: true
    });

    const compact = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
    if (compact) beginAnchorNavigation();

    (compact ? result : resultTitle).scrollIntoView({
      behavior: reducedMotion.matches ? "instant" : "smooth",
      block: compact ? "start" : "nearest"
    });

  }


  /* ==================================================
     AVANZAR EN EL FORMULARIO
  ================================================== */

  appointmentForm.addEventListener("submit", (event) => {

    event.preventDefault();

    if (!validateStep(currentStep)) return;

    if (currentStep < steps.length - 1) {

      showStep(currentStep + 1);

      return;

    }

    // Validación completa antes del resumen.

    for (let index = 0; index < steps.length; index++) {

      if (!validateStep(index)) {

        return;

      }

    }

    showSummary();

  });


  /* ==================================================
     VOLVER AL PASO ANTERIOR
  ================================================== */

  backButton.addEventListener("click", () => {

    if (currentStep > 0) {

      showStep(currentStep - 1);

    }

  });


  /* ==================================================
     EDITAR UNA SOLICITUD
  ================================================== */

  editButton.addEventListener("click", () => {

    result.hidden = true;

    appointmentForm.hidden = false;

    showStep(0);

  });


  /* ==================================================
     CONECTAR TRATAMIENTOS CON EL FORMULARIO
  ================================================== */

  document.querySelectorAll("[data-treatment]")

    .forEach((link) => {

      link.addEventListener("click", () => {

        const selectedTreatment =
          link.dataset.treatment;

        const validTreatment = Array.from(

          treatmentSelect.options

        ).some((option) => {

          return option.value === selectedTreatment;

        });

        if (!validTreatment) return;

        treatmentSelect.value = selectedTreatment;

        result.hidden = true;

        appointmentForm.hidden = false;

        showStep(0, false);

        if (window.matchMedia("(pointer: coarse)").matches) {
          const title = document.querySelector("#appointment-title");
          title?.setAttribute("tabindex", "-1");
          title?.focus({ preventScroll: true });
          title?.addEventListener("blur", () => title.removeAttribute("tabindex"), { once: true });
        } else {
          treatmentSelect.focus({ preventScroll: true });
        }

      });

    });


  /* ==================================================
     INICIALIZAR FORMULARIO
  ================================================== */

  appointmentForm.hidden = false;

  showStep(0, false);

}


/* ==================================================
   WHATSAPP FLOTANTE Y FOOTER
================================================== */

if (hasWhatsApp) {

  const contactMessage = encodeURIComponent(

    "Hola Santiago, estuve viendo tu proyecto conceptual de Alma Dental y quisiera consultar sobre el desarrollo de una web similar."

  );

  const contactUrl =

    `https://wa.me/${clinicWhatsApp}?text=${contactMessage}`;

  ["#whatsapp-float", "#footer-whatsapp"]

    .forEach((selector) => {

      const link = document.querySelector(selector);

      if (!link) return;

      link.href = contactUrl;

      link.target = "_blank";

      link.rel = "noopener noreferrer";

      link.hidden = false;

    });


  updateFloatingContact();
}


/* ==================================================
   INSTAGRAM
================================================== */

const instagramLink =
  document.querySelector("#footer-instagram");

if (instagramLink && clinicInstagram) {

  try {

    const url = new URL(clinicInstagram);

    if (url.protocol === "https:") {

      instagramLink.href = url.href;

      instagramLink.hidden = false;

    }

  } catch {

    instagramLink.hidden = true;

  }

}


/* ==================================================
   AÑO DEL FOOTER
================================================== */

const footerYear =
  document.querySelector("#footer-year");

if (footerYear) {

  footerYear.textContent = new Date().getFullYear();

}