
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* ================================
     1. TIL ALMASHTIRISH: UZ / EN / UZ+EN
  ================================= */

  const languageButtons = document.querySelectorAll("[data-set-lang]");
  const supportedLanguages = ["uz", "en", "both"];

  function setLanguage(language) {
    if (!supportedLanguages.includes(language)) {
      language = "uz";
    }

    document.body.dataset.lang = language;

    languageButtons.forEach((button) => {
      const isActive = button.dataset.setLang === language;

      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    try {
      localStorage.setItem("site-language", language);
    } catch (error) {
      console.warn("Til sozlamasini saqlab bo‘lmadi:", error);
    }
  }

  let savedLanguage = "uz";

  try {
    savedLanguage = localStorage.getItem("site-language") || "uz";
  } catch (error) {
    console.warn("Saqlangan tilni o‘qib bo‘lmadi:", error);
  }

  setLanguage(savedLanguage);

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.setLang);
    });
  });

  /* ================================
     2. MOBIL MENYU
  ================================= */

  const menuToggle =
    document.querySelector("#menuToggle") ||
    document.querySelector(".menu-toggle") ||
    document.querySelector("[data-menu-toggle]");

  const mobileMenu =
    document.querySelector("#mobile-menu") ||
    document.querySelector(".mobile-menu") ||
    document.querySelector("[data-mobile-menu]");

  const menuBackdrop =
    document.querySelector("#navBackdrop") ||
    document.querySelector(".nav-backdrop");

  function closeMenu() {
    if (!mobileMenu) return;

    mobileMenu.classList.remove("is-open", "active", "open");
    document.body.classList.remove("menu-open");

    if (menuBackdrop) {
      menuBackdrop.classList.remove("is-visible", "active");
    }

    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
    }
  }

  function toggleMenu() {
    if (!mobileMenu) return;

    const isOpen =
      mobileMenu.classList.contains("is-open") ||
      mobileMenu.classList.contains("active") ||
      mobileMenu.classList.contains("open");

    closeMenu();

    if (!isOpen) {
      mobileMenu.classList.add("is-open");
      document.body.classList.add("menu-open");

      if (menuBackdrop) {
        menuBackdrop.classList.add("is-visible");
      }

      if (menuToggle) {
        menuToggle.setAttribute("aria-expanded", "true");
      }
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", toggleMenu);

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  if (menuBackdrop) {
    menuBackdrop.addEventListener("click", closeMenu);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();

      if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
      }
    }
  });

  /* ================================
     3. OVOZLI O‘QISH
  ================================= */

  let currentUtterance = null;

  function getUzbekText(container) {
    if (!container) return "";

    const uzbekElements = container.querySelectorAll(".t-uz");

    if (uzbekElements.length) {
      return Array.from(uzbekElements)
        .map((element) => element.textContent.trim())
        .filter(Boolean)
        .join(". ");
    }

    const uzbekBlock = container.querySelector(".speech__uz");

    if (uzbekBlock) {
      return uzbekBlock.textContent.trim();
    }

    return container.textContent.trim();
  }

  function speakText(container, button) {
    if (!("speechSynthesis" in window)) {
      alert("Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi.");
      return;
    }

    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();

      document.querySelectorAll("[data-speak], .say").forEach((item) => {
        item.classList.remove("is-speaking");
        item.setAttribute("aria-pressed", "false");
      });

      if (currentUtterance && currentUtterance._button === button) {
        currentUtterance = null;
        return;
      }
    }

    const text = getUzbekText(container);

    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "uz-UZ";
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance._button = button;

    currentUtterance = utterance;

    if (button) {
      button.classList.add("is-speaking");
      button.setAttribute("aria-pressed", "true");
    }

    function resetSpeech() {
      if (button) {
        button.classList.remove("is-speaking");
        button.setAttribute("aria-pressed", "false");
      }

      if (currentUtterance === utterance) {
        currentUtterance = null;
      }
    }

    utterance.onend = resetSpeech;
    utterance.onerror = resetSpeech;

    speechSynthesis.speak(utterance);
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-speak], .say");

    if (!button) return;

    const container =
      button.closest(".speech") ||
      button.closest(".speech-card") ||
      button.closest("article") ||
      button.parentElement;

    speakText(container, button);
  });

  /* ================================
     4. SAHIFA BO‘YICHA O‘QISH JARAYONI
  ================================= */

  const progressBar =
    document.querySelector("#progressBar") ||
    document.querySelector(".progress__bar") ||
    document.querySelector("[data-progress-bar]");

  function updateProgress() {
    if (!progressBar) return;

    const scrollTop =
      window.scrollY || document.documentElement.scrollTop;

    const scrollHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;

    const progress =
      scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

    progressBar.style.width = `${Math.min(progress, 100)}%`;
    progressBar.setAttribute("aria-valuenow", String(Math.round(progress)));
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  /* ================================
     5. YILNI AVTOMATIK YANGILASH
  ================================= */

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  /* ================================
     6. ANIMATSIYA VA KO‘RINISH
  ================================= */

  const animatedElements = document.querySelectorAll(
    "[data-reveal], .reveal"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    animatedElements.forEach((element) => {
      observer.observe(element);
    });
  } else {
    animatedElements.forEach((element) => {
      element.classList.add("is-visible");
    });
  }

  /* ================================
     7. TASHQI HAVOLALAR XAVFSIZLIGI
  ================================= */

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    link.setAttribute("rel", "noopener noreferrer");
  });
});
