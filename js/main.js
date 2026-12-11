/**
 * Ajila P.S. Portfolio — Interactive Behavior
 * Clean Vanilla JS for navigation, scrollspy, project filtering, modal preview, and contact form.
 */

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("siteHeader");
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navLinksList = document.getElementById("navLinks");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  /* ==================== 1. STICKY HEADER & SCROLLSPY ==================== */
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

  hamburgerBtn.addEventListener("click", () => {
    const isOpen = navLinksList.classList.toggle("open");
    hamburgerBtn.classList.toggle("open", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinksList.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
      closeModal();
    }
  });

  /* ==================== 3. PROJECT CATEGORY FILTERING ==================== */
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

      projectCards.forEach((card) => {
        const categories = (card.dataset.categories || "").split(/\s+/);
        const shouldShow =
          selectedFilter === "all" || categories.includes(selectedFilter);
        card.classList.toggle("hidden", !shouldShow);
      });
    });
  });

  /* ==================== 4. PROJECT PREVIEW MODAL ==================== */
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
