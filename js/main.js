
"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* ======================================
     1. LANGUAGE SWITCHER
  ====================================== */

  const languageButtons = document.querySelectorAll("[data-set-lang]");
  const supportedLanguages = ["uz", "en", "both"];

  function setLanguage(language) {
    if (!supportedLanguages.includes(language)) {
      language = "uz";
    }

    document.body.dataset.lang = language;
    document.documentElement.lang = language === "en" ? "en" : "uz";

    languageButtons.forEach((button) => {
      const isActive = button.dataset.setLang === language;

      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    try {
      localStorage.setItem("site-language", language);
    } catch (error) {
      console.warn("Til sozlamasini saqlash imkoni bo‘lmadi.", error);
    }
  }

  let savedLanguage = "uz";

  try {
    savedLanguage = localStorage.getItem("site-language") || "uz";
  } catch (error) {
    console.warn("Til sozlamasini o‘qish imkoni bo‘lmadi.", error);
  }

  setLanguage(savedLanguage);

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.setLang);
    });
  });


  /* ======================================
     2. MOBILE MENU
  ====================================== */

  const menuToggle = document.querySelector("#menuToggle");
  const mobileMenu = document.querySelector("#mobile-menu");
  const backdrop = document.querySelector("#navBackdrop");

  function openMenu() {
    if (!mobileMenu || !menuToggle) return;

    mobileMenu.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Menyuni yopish");

    if (backdrop) {
      backdrop.classList.add("is-visible");
    }

    document.body.classList.add("menu-open");
  }

  function closeMenu() {
    if (!mobileMenu || !menuToggle) return;

    mobileMenu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Menyuni ochish");

    if (backdrop) {
      backdrop.classList.remove("is-visible");
    }

    document.body.classList.remove("menu-open");
  }

  function toggleMenu() {
    if (!mobileMenu) return;

    const isOpen = mobileMenu.classList.contains("is-open");

    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", toggleMenu);

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", closeMenu);
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) {
      closeMenu();
    }
  });


  /* ======================================
     3. ESCAPE KEY
  ====================================== */

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      stopSpeech();
    }
  });


  /* ======================================
     4. TEXT TO SPEECH
  ====================================== */

  let currentUtterance = null;
  let currentSpeechButton = null;

  function getUzbekText(container) {
    if (!container) return "";

    const uzbekElements = container.querySelectorAll(".t-uz");

    if (uzbekElements.length > 0) {
      return Array.from(uzbekElements)
        .map((element) => element.textContent.trim())
        .filter(Boolean)
        .join(". ");
    }

    return container.textContent.trim();
  }

  function resetSpeechButton() {
    if (currentSpeechButton) {
      currentSpeechButton.classList.remove("is-speaking");
      currentSpeechButton.setAttribute("aria-pressed", "false");
    }

    currentSpeechButton = null;
    currentUtterance = null;
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
    }

    resetSpeechButton();
  }

  function speakText(container, button) {
    if (!("speechSynthesis" in window)) {
      alert("Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi.");
      return;
    }

    if (speechSynthesis.speaking || speechSynthesis.pending) {
      const sameButton = currentSpeechButton === button;

      stopSpeech();

      if (sameButton) return;
    }

    const text = getUzbekText(container);

    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "uz-UZ";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    currentUtterance = utterance;
    currentSpeechButton = button;

    button.classList.add("is-speaking");
    button.setAttribute("aria-pressed", "true");

    utterance.onend = () => {
      if (currentUtterance === utterance) {
        resetSpeechButton();
      }
    };

    utterance.onerror = () => {
      if (currentUtterance === utterance) {
        resetSpeechButton();
      }
    };

    speechSynthesis.speak(utterance);
  }

  document.querySelectorAll("[data-speak], .say").forEach((button) => {
    button.addEventListener("click", () => {
      const container =
        button.closest(".about-card") ||
        button.closest(".speech") ||
        button.closest(".speech-card") ||
        button.parentElement;

      speakText(container, button);
    });
  });


  /* ======================================
     5. SCROLL PROGRESS
  ====================================== */

  const progressBar = document.querySelector("#progressBar");

  function updateProgress() {
    if (!progressBar) return;

    const scrollTop =
      window.scrollY || document.documentElement.scrollTop;

    const totalHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;

    const percentage =
      totalHeight > 0 ? (scrollTop / totalHeight) * 100 : 0;

    progressBar.style.width = `${Math.min(100, percentage)}%`;
  }

  window.addEventListener("scroll", updateProgress, {
    passive: true
  });

  window.addEventListener("resize", updateProgress);

  updateProgress();


  /* ======================================
     6. CURRENT YEAR
  ====================================== */

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });


  /* ======================================
     7. ANCHOR SCROLL
  ====================================== */

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start"
      });

      closeMenu();
    });
  });


  /* ======================================
     8. EXTERNAL LINKS SECURITY
  ====================================== */

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    link.setAttribute("rel", "noopener noreferrer");
  });


  /* ======================================
     9. INITIALIZATION
  ====================================== */

  document.body.classList.add("page-loaded");

});
