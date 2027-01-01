// ROSHAN GAMING PORTFOLIO
// This file controls the mobile menu, project slider, reveal effects and particles.

document.addEventListener("DOMContentLoaded", () => {
  // Mobile sidebar menu
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  const navLinks = document.querySelectorAll(".nav-link");

  const isPhone = () => window.innerWidth <= 800;

  function setButton(isOpen) {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close sidebar" : "Open sidebar");
  }

  function syncButton() {
    setButton(isPhone() ? sidebar.classList.contains("open") : !document.body.classList.contains("nav-closed"));
  }

  function closeMenu() {
    sidebar.classList.remove("open");
    syncButton();
  }

  menuToggle.addEventListener("click", () => {
    if (isPhone()) {
      sidebar.classList.toggle("open");
    } else {
      document.body.classList.toggle("nav-closed");
      setTimeout(() => window.dispatchEvent(new Event("resize")), 320);
    }
    syncButton();
  });

  window.addEventListener("resize", syncButton);
  syncButton();

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
      navLinks.forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
    });
  });

  // Project slider: one card at a time on small screens, two on larger screens.
  const track = document.getElementById("projectTrack");
  const cards = Array.from(track.querySelectorAll(".project-card"));
  const previousButton = document.getElementById("prevProject");
  const nextButton = document.getElementById("nextProject");
  const slideNumber = document.getElementById("slideNumber");
  let currentProject = 0;

  function cardsVisible() {
    return window.innerWidth <= 560 ? 1 : 2;
  }

  function updateSlider() {
    const visible = cardsVisible();
    const maxIndex = Math.max(0, cards.length - visible);
    currentProject = Math.min(currentProject, maxIndex);
    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    track.style.transform = `translateX(-${currentProject * (cardWidth + gap)}px)`;
    slideNumber.textContent = String(currentProject + 1).padStart(2, "0");
    document.querySelector(".slider-controls .muted").textContent = "/ " + String(maxIndex + 1).padStart(2, "0");
    previousButton.disabled = currentProject === 0;
    nextButton.disabled = currentProject >= maxIndex;
    previousButton.style.opacity = previousButton.disabled ? ".35" : "1";
    nextButton.style.opacity = nextButton.disabled ? ".35" : "1";
  }

  previousButton.addEventListener("click", () => {
    currentProject = Math.max(0, currentProject - 1);
    updateSlider();
  });

  nextButton.addEventListener("click", () => {
    currentProject = Math.min(cards.length - cardsVisible(), currentProject + 1);
    updateSlider();
  });

  window.addEventListener("resize", updateSlider);
  updateSlider();

  // Fade sections in as they enter the screen.
  const revealItems = document.querySelectorAll(".section-heading, .about-intro, .about-copy, .project-slider, .skills-grid, .contact-panel");
  revealItems.forEach((item) => item.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  // Keep the footer year current.
  document.getElementById("currentYear").textContent = new Date().getFullYear();

  // Subtle floating particles in the background.
  const canvas = document.getElementById("particles");
  const context = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let particles = [];
  let animationFrame;

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const particleCount = Math.min(55, Math.floor(window.innerWidth / 22));
    particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.5 + 0.4,
      speed: Math.random() * 0.22 + 0.06,
      alpha: Math.random() * 0.35 + 0.08
    }));
  }

  function drawParticles() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((particle) => {
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(217, 220, 225, ${particle.alpha})`;
      context.fill();
      particle.y -= particle.speed;
      if (particle.y < -4) {
        particle.y = window.innerHeight + 4;
        particle.x = Math.random() * window.innerWidth;
      }
    });

    if (!reduceMotion) {
      animationFrame = requestAnimationFrame(drawParticles);
    }
  }

  resizeCanvas();
  drawParticles();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    drawParticles();
  });
});

// Highlight the menu button for the section currently on screen.
document.addEventListener("DOMContentLoaded", () => {
  const links = Array.from(document.querySelectorAll(".nav-link"));
  const sections = links.map((link) => document.querySelector(link.getAttribute("href")));

  function highlight() {
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = i;
    });
    // At the very bottom, always select the last button (Contact).
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5) {
      current = links.length - 1;
    }
    links.forEach((link, i) => link.classList.toggle("active", i === current));
  }

  window.addEventListener("scroll", highlight, { passive: true });
  window.addEventListener("resize", highlight);
  highlight();
});
