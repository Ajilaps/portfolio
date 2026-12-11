/**
 * Ajila P.S. Portfolio — Interactive Behavior & Animations
 * Clean Vanilla JS for preloader, scroll reveal, stat counters, navigation, filtering, and modal preview.
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ==================== 0. DIGITAL MARKETING TOOL PRELOADER ==================== */
  const pageLoader = document.getElementById("pageLoader");
  const loaderStatusText = document.getElementById("loaderStatusText");
  const loaderProgressBar = document.getElementById("loaderProgressBar");

  const statusMessages = [
    "Launching Digital Campaigns...",
    "Optimizing Meta & Google Ads...",
    "Analyzing SEO & GA4 Growth...",
    "Ready to Grow Your Brand!"
  ];

  let loaderFinished = false;
  let progressInterval = null;

  const animateHeroCounters = () => {
    const statNumbers = Array.from(document.querySelectorAll(".stat-number"));
    if (prefersReducedMotion) return;

    statNumbers.forEach((el) => {
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || "";
      const duration = 1100;
      const startTime = performance.now();

      const updateCount = (now) => {
        const elapsed = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        const current = Math.round(target * eased);
        el.textContent = `${current}${suffix}`;
        if (elapsed < 1) {
          requestAnimationFrame(updateCount);
        }
      };

      el.textContent = `0${suffix}`;
      requestAnimationFrame(updateCount);
    });
  };

  const finishLoading = () => {
    if (loaderFinished) return;
    loaderFinished = true;
    if (progressInterval) clearInterval(progressInterval);

    if (loaderProgressBar) loaderProgressBar.style.width = "100%";
    if (loaderStatusText) loaderStatusText.textContent = statusMessages[statusMessages.length - 1];

    document.body.classList.remove("is-loading");
    document.body.classList.add("loaded");

    if (pageLoader) {
      pageLoader.classList.add("fade-out");
      setTimeout(() => {
        pageLoader.style.display = "none";
      }, 600);
    }

    animateHeroCounters();
  };

  if (prefersReducedMotion) {
    finishLoading();
  } else {
    let progress = 12;
    let msgIndex = 0;

    if (loaderProgressBar) loaderProgressBar.style.width = `${progress}%`;

    progressInterval = setInterval(() => {
      progress = Math.min(progress + 18, 92);
      if (loaderProgressBar) loaderProgressBar.style.width = `${progress}%`;

      const nextIndex = Math.min(
        Math.floor((progress / 100) * (statusMessages.length - 1)),
        statusMessages.length - 2
      );
      if (nextIndex !== msgIndex && loaderStatusText) {
        msgIndex = nextIndex;
        loaderStatusText.textContent = statusMessages[msgIndex];
      }
    }, 240);

    const minDisplayDelay = new Promise((resolve) => setTimeout(resolve, 1150));
    const windowLoaded = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", resolve, { once: true });
      }
    });

    // Guarantee preloader never stalls longer than 2.4s even on slow CDNs
    const maxWaitFallback = setTimeout(finishLoading, 2400);

    Promise.all([minDisplayDelay, windowLoaded]).then(() => {
      clearTimeout(maxWaitFallback);
      finishLoading();
    });
  }

  /* ==================== 1. STICKY HEADER & SCROLLSPY ==================== */
  const header = document.getElementById("siteHeader");
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navLinksList = document.getElementById("navLinks");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === sectionId;
      link.classList.toggle("active", isMatch);
    });
  };

  const handleScroll = () => {
    const scrollY = window.scrollY;
    header.classList.toggle("scrolled", scrollY > 12);

    // Highlight Contact when near bottom of the page
    const atPageBottom =
      window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
    if (atPageBottom && sections.length > 0) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    const offset = header.offsetHeight + 80;
    let currentId = sections[0]?.id || "home";

    for (const section of sections) {
      if (scrollY >= section.offsetTop - offset) {
        currentId = section.id;
      }
    }
    setActiveNav(currentId);
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ==================== 2. MOBILE HAMBURGER MENU ==================== */
  const closeMobileMenu = () => {
    navLinksList.classList.remove("open");
    hamburgerBtn.classList.remove("open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
  };

  hamburgerBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = navLinksList.classList.toggle("open");
    hamburgerBtn.classList.toggle("open", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinksList.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  document.addEventListener("click", (event) => {
    if (
      navLinksList.classList.contains("open") &&
      !navLinksList.contains(event.target) &&
      !hamburgerBtn.contains(event.target)
    ) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
      closeModal();
    }
  });

  /* ==================== 3. SCROLL-TRIGGERED REVEAL ANIMATIONS ==================== */
  const setupScrollReveals = () => {
    const singleTargets = [
      ".about-content",
      ".about-visual",
      ".about-highlights",
      ".services-header",
      ".projects-header",
      ".filter-bar",
      ".projects-closing-note",
      ".contact-info",
      ".contact-card-wrapper"
    ];

    const staggeredGroups = [
      ".services-grid .service-card",
      ".projects-grid .project-card",
      ".about-highlights .highlight-item"
    ];

    const revealElements = [];

    singleTargets.forEach((selector) => {
      const el = document.querySelector(selector);
      if (el) {
        el.classList.add("reveal-item");
        revealElements.push(el);
      }
    });

    staggeredGroups.forEach((selector) => {
      const items = Array.from(document.querySelectorAll(selector));
      items.forEach((item, index) => {
        item.classList.add("reveal-item");
        item.style.setProperty("--reveal-delay", `${(index % 3) * 0.09}s`);
        revealElements.push(item);
      });
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  };

  setupScrollReveals();

  /* ==================== 4. PROJECT CATEGORY FILTERING ==================== */
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const selectedFilter = pill.dataset.filter;

      filterPills.forEach((btn) => {
        const isActive = btn === pill;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });

      let visibleIndex = 0;
      projectCards.forEach((card) => {
        const categories = (card.dataset.categories || "").split(/\s+/);
        const shouldShow =
          selectedFilter === "all" || categories.includes(selectedFilter);
        card.classList.toggle("hidden", !shouldShow);
        card.classList.remove("filter-pop");

        if (shouldShow) {
          card.classList.add("is-visible");
          // Reflow to replay pop animation smoothly
          void card.offsetWidth;
          card.style.animationDelay = `${visibleIndex * 0.06}s`;
          card.classList.add("filter-pop");
          visibleIndex += 1;
        }
      });
    });
  });

  /* ==================== 5. PROJECT PREVIEW MODAL ==================== */
  const projectModal = document.getElementById("projectModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const modalImage = document.getElementById("modalImage");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalDescription = document.getElementById("modalDescription");
  const modalLiveLink = document.getElementById("modalLiveLink");
  const modalContactBtn = document.getElementById("modalContactBtn");

  const openModal = (card) => {
    const { title, category, description, url, image } = card.dataset;
    modalTitle.textContent = title || "";
    modalCategory.textContent = category || "";
    modalDescription.textContent = description || "";
    modalImage.src = image || "";
    modalImage.alt = title ? `${title} preview` : "Project preview";

    if (url) {
      modalLiveLink.href = url;
      modalLiveLink.style.display = "inline-flex";
    } else {
      modalLiveLink.style.display = "none";
    }

    projectModal.classList.add("open");
    projectModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalClose.focus();
  };

  function closeModal() {
    if (!projectModal.classList.contains("open")) return;
    projectModal.classList.remove("open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  projectCards.forEach((card) => {
    card.addEventListener("click", () => openModal(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal(card);
      }
    });
  });

  modalBackdrop.addEventListener("click", closeModal);
  modalClose.addEventListener("click", closeModal);
  modalContactBtn.addEventListener("click", closeModal);
});
