/* ============================================================
   HEMA LAKSHMI — PERSONAL PORTFOLIO
   script.js
   Features:
   1. Dark / light theme toggle
   2. Animated mobile menu
   3. Scroll progress, sticky header & active navigation
   4. Reveal-on-scroll animations
   5. Contact form validation
   6. Sorting visualizer demo inside a dialog
   7. Back to top & footer year
   ============================================================ */

const root = document.documentElement;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Dark / light theme ---------- */

const themeToggle = document.getElementById("themeToggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function updateThemeButton(theme) {
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.title = isDark ? "Switch to light mode" : "Switch to dark mode";

  if (themeMeta) {
    themeMeta.setAttribute("content", isDark ? "#111411" : "#f2eee3");
  }
}

function setTheme(theme) {
  root.setAttribute("data-theme", theme);
  updateThemeButton(theme);

  try {
    localStorage.setItem("hema-theme", theme);
  } catch (error) {
    // The site still works if the browser blocks localStorage.
  }
}

if (themeToggle) {
  updateThemeButton(root.getAttribute("data-theme") || "light");

  themeToggle.addEventListener("click", () => {
    const currentTheme = root.getAttribute("data-theme") || "light";
    setTheme(currentTheme === "dark" ? "light" : "dark");
  });
}

/* ---------- 2. Animated mobile menu ---------- */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
const siteHeader = document.getElementById("siteHeader");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));

function setMenu(open) {
  if (!menuToggle || !navMenu) return;

  navMenu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");

  if (siteHeader) {
    siteHeader.classList.toggle("menu-open", open);
  }
}

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenu(!isOpen);
  });

  // Close the menu after choosing a link
  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenu(false);
    }
  });

  // Close with the Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  // Close when clicking outside the header
  document.addEventListener("click", (event) => {
    if (
      navMenu.classList.contains("is-open") &&
      !event.target.closest(".site-header")
    ) {
      setMenu(false);
    }
  });

  // Reset the menu when switching to the desktop layout
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) {
      setMenu(false);
    }
  });
}

/* ---------- 3. Scroll progress, header state & active nav ---------- */

const progressBar = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");
const pageSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function setActiveNav(sectionId) {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === "#" + sectionId;
    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function updateScrollEffects() {
  const scrollTop = window.scrollY;
  const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = pageHeight > 0 ? (scrollTop / pageHeight) * 100 : 0;

  if (progressBar) {
    progressBar.style.width = progress + "%";
  }

  if (siteHeader) {
    siteHeader.classList.toggle("is-scrolled", scrollTop > 24);
  }

  if (backToTop) {
    backToTop.classList.toggle("is-visible", scrollTop > 500);
  }

  // Highlight the navigation link for the section in view
  const marker = scrollTop + 150;
  let currentSectionId = pageSections.length ? pageSections[0].id : "home";

  pageSections.forEach((section) => {
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    if (marker >= sectionTop) {
      currentSectionId = section.id;
    }
  });

  // Ensure Contact is highlighted when the user reaches the very bottom
  if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 4) {
    currentSectionId = "contact";
  }

  setActiveNav(currentSectionId);
}

let scrollTicking = false;

window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        updateScrollEffects();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  },
  { passive: true }
);

updateScrollEffects();

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
}

/* ---------- 4. Reveal-on-scroll animations ---------- */

const revealItems = document.querySelectorAll(".reveal");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  // Show everything immediately when motion is reduced or the API is missing.
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -50px 0px",
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

/* ---------- 5. Contact form validation ---------- */

const contactForm = document.getElementById("contactForm");

if (contactForm) {
  const submitBtn = document.getElementById("submitBtn");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const formSuccess = document.getElementById("formSuccess");
  const formSuccessText = document.getElementById("formSuccessText");
  const messageCount = document.getElementById("messageCount");
  let isSending = false;

  const fields = {
    name: {
      input: document.getElementById("name"),
      error: document.getElementById("nameError"),
      validate(value) {
        const name = value.trim();
        if (!name) return "Please enter your name.";
        if (name.length < 2) return "Your name needs at least 2 characters.";
        return "";
      },
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("emailError"),
      validate(value) {
        const email = value.trim();
        if (!email) return "Please enter your email address.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          return "Please enter a valid email, like you@example.com.";
        }
        return "";
      },
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("messageError"),
      validate(value) {
        const message = value.trim();
        if (!message) return "Please write a short message.";
        if (message.length < 10) return "Your message needs at least 10 characters.";
        return "";
      },
    },
  };

  function updateCharacterCount() {
    if (messageCount) {
      messageCount.textContent = fields.message.input.value.length + " / 600";
    }
  }

  function setFieldError(key, message) {
    const field = fields[key];
    const group = field.input.closest(".form-group");

    field.error.textContent = message;
    field.input.setAttribute("aria-invalid", message ? "true" : "false");
    group.classList.toggle("has-error", Boolean(message));
  }

  function validateField(key) {
    const message = fields[key].validate(fields[key].input.value);
    setFieldError(key, message);
    return !message;
  }

  // Validate a field when the visitor leaves it, and fix errors while typing.
  Object.keys(fields).forEach((key) => {
    const input = fields[key].input;

    input.addEventListener("blur", () => validateField(key));

    input.addEventListener("input", () => {
      updateCharacterCount();

      if (input.closest(".form-group").classList.contains("has-error")) {
        validateField(key);
      }

      if (formSuccess && !formSuccess.hidden) {
        formSuccess.hidden = true;
      }
    });
  });

  updateCharacterCount();

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (isSending) return;

    if (formSuccess) {
      formSuccess.hidden = true;
    }

    let firstInvalidInput = null;

    Object.keys(fields).forEach((key) => {
      const isValid = validateField(key);
      if (!isValid && !firstInvalidInput) {
        firstInvalidInput = fields[key].input;
      }
    });

    if (firstInvalidInput) {
      firstInvalidInput.focus();
      return;
    }

    const firstName = fields.name.input.value.trim().split(/\s+/)[0];

    // Simulate sending. Replace this timeout with a real form service/API later.
    isSending = true;
    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    submitBtn.setAttribute("aria-busy", "true");
    submitLabel.textContent = "Sending...";

    window.setTimeout(() => {
      isSending = false;
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
      submitBtn.removeAttribute("aria-busy");
      submitLabel.textContent = "Send message";

      contactForm.reset();
      updateCharacterCount();
      Object.keys(fields).forEach((key) => setFieldError(key, ""));

      if (formSuccess && formSuccessText) {
        formSuccessText.textContent =
          "Thanks, " + firstName + "! Your message passed validation. " +
          "This demo doesn't send email yet, but the form is ready to connect to a service.";
        formSuccess.hidden = false;
      }
    }, 800);
  });
}

/* ---------- 6. Sorting visualizer demo ---------- */

const projectModal = document.getElementById("projectModal");
const openProjectBtn = document.getElementById("openProjectBtn");
const closeProjectBtn = document.getElementById("modalClose");
const sortBtn = document.getElementById("sortBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const barsContainer = document.getElementById("visualizerBars");
const sortStatusText = document.getElementById("sortStatusText");

const BAR_COUNT = 16;
const SORT_DELAY = 85;
let barValues = [];
let isSorting = false;
let sortRunId = 0;
let isSorted = false;

function wait(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function createRandomValues() {
  return Array.from({ length: BAR_COUNT }, () => Math.floor(Math.random() * 70) + 25);
}

function renderBars() {
  if (!barsContainer) return;

  barsContainer.innerHTML = "";
  barValues.forEach((value) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = value + "%";
    barsContainer.appendChild(bar);
  });
}

function setSortStatus(message) {
  if (sortStatusText) {
    sortStatusText.textContent = message;
  }
}

function resetBars() {
  sortRunId += 1;
  isSorting = false;
  isSorted = false;
  barValues = createRandomValues();
  renderBars();
  setSortStatus("Ready to sort");

  if (sortBtn) {
    sortBtn.textContent = "Start sort";
    sortBtn.disabled = false;
  }
  if (shuffleBtn) {
    shuffleBtn.disabled = false;
  }
}

function cleanupProjectModal() {
  document.body.classList.remove("modal-open");

  // Stop any sort that is still running.
  sortRunId += 1;
  isSorting = false;
  setSortStatus("Ready to sort");

  if (sortBtn) {
    sortBtn.disabled = false;
    sortBtn.textContent = "Start sort";
  }
  if (shuffleBtn) {
    shuffleBtn.disabled = false;
  }
}

async function startBubbleSort() {
  if (isSorting) return;

  isSorting = true;
  const currentRun = ++sortRunId;
  const bars = Array.from(barsContainer.children);
  const delay = prefersReducedMotion ? 15 : SORT_DELAY;

  sortBtn.disabled = true;
  shuffleBtn.disabled = true;
  sortBtn.textContent = "Sorting...";
  setSortStatus("Sorting in progress...");

  try {
    for (let end = barValues.length - 1; end > 0; end -= 1) {
      for (let index = 0; index < end; index += 1) {
        if (currentRun !== sortRunId) return;

        bars[index].classList.add("comparing");
        bars[index + 1].classList.add("comparing");
        await wait(delay);

        if (currentRun !== sortRunId) return;

        if (barValues[index] > barValues[index + 1]) {
          // Swap the two values and update the two bar heights.
          const temp = barValues[index];
          barValues[index] = barValues[index + 1];
          barValues[index + 1] = temp;

          bars[index].style.height = barValues[index] + "%";
          bars[index + 1].style.height = barValues[index + 1] + "%";

          bars[index].classList.remove("comparing");
          bars[index + 1].classList.remove("comparing");
          bars[index].classList.add("swapping");
          bars[index + 1].classList.add("swapping");
          await wait(delay);

          if (currentRun !== sortRunId) return;

          bars[index].classList.remove("swapping");
          bars[index + 1].classList.remove("swapping");
        } else {
          bars[index].classList.remove("comparing");
          bars[index + 1].classList.remove("comparing");
        }
      }

      bars[end].classList.add("sorted");
    }

    bars[0].classList.add("sorted");
    isSorted = true;
    setSortStatus("Sorted! Every bar is in ascending order.");
    sortBtn.textContent = "Sort again";
  } finally {
    if (currentRun === sortRunId) {
      isSorting = false;
      sortBtn.disabled = false;
      shuffleBtn.disabled = false;
    }
  }
}

if (projectModal && openProjectBtn && closeProjectBtn) {
  openProjectBtn.addEventListener("click", () => {
    if (projectModal.open) return;

    resetBars();
    projectModal.showModal();
    document.body.classList.add("modal-open");
  });

  closeProjectBtn.addEventListener("click", () => {
    projectModal.close();
    cleanupProjectModal();
  });

  // Clicking the dark backdrop (outside the dialog panel) closes the modal.
  projectModal.addEventListener("click", (event) => {
    if (event.target === projectModal) {
      projectModal.close();
      cleanupProjectModal();
    }
  });

  // Escape closes a native dialog; clean up immediately when that happens.
  projectModal.addEventListener("cancel", cleanupProjectModal);

  // Extra safety: clean up if the dialog is closed by the browser.
  projectModal.addEventListener("close", () => {
    if (!projectModal.open && document.body.classList.contains("modal-open")) {
      cleanupProjectModal();
    }
  });
}

if (sortBtn && shuffleBtn && barsContainer) {
  sortBtn.addEventListener("click", () => {
    if (isSorted) {
      resetBars();
    }
    startBubbleSort();
  });

  shuffleBtn.addEventListener("click", () => {
    resetBars();
  });
}

/* ---------- 7. Footer year ---------- */

const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}
