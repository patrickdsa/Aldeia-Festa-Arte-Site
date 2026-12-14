const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");

    toggle.setAttribute("aria-expanded", String(opened));
    toggle.setAttribute("aria-label", opened ? "Fechar menu" : "Abrir menu");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
    });
  });
}

const bookingForm = document.querySelector("#booking-form");

if (bookingForm) {
  const dateInput = bookingForm.querySelector('[name="data"]');
  const phonePrefixInput = bookingForm.querySelector('[name="indicativo"]');
  const phoneInput = bookingForm.querySelector('[name="telefone"]');
  const snackOptions = Array.from(bookingForm.querySelectorAll('[name="lanche"]'));
  const kidsSnackOptions = snackOptions.filter((option) =>
    option.value.startsWith("Lanche Infantil ("),
  );
  const noSnackOption = bookingForm.querySelector('[name="lanche"][value="Não pretendo contratar lanche"]');
  const status = document.querySelector("#form-status");

  function validateSnackSelection() {
    const hasSelection = snackOptions.some((option) => option.checked);

    if (snackOptions[0]) {
      snackOptions[0].setCustomValidity(
        hasSelection ? "" : "Selecione um tipo de lanche ou indique que não pretende contratar este serviço.",
      );
    }
  }

  snackOptions.forEach((option) => {
    option.addEventListener("change", () => {
      if (option.checked && kidsSnackOptions.includes(option)) {
        kidsSnackOptions.forEach((snack) => {
          if (snack !== option) snack.checked = false;
        });
      }

      if (option === noSnackOption && option.checked) {
        snackOptions.forEach((snack) => {
          if (snack !== noSnackOption) snack.checked = false;
        });
      } else if (option.checked && noSnackOption) {
        noSnackOption.checked = false;
      }

      validateSnackSelection();
    });
  });

  validateSnackSelection();

  if (dateInput) {
    dateInput.min = new Date().toISOString().slice(0, 10);
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 15);
    });
  }

  if (phonePrefixInput) {
    phonePrefixInput.addEventListener("input", () => {
      phonePrefixInput.value = phonePrefixInput.value.replace(/\D/g, "").slice(0, 4);
    });
  }

  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = bookingForm.querySelector('[type="submit"]');
    submitButton.disabled = true;
    status.textContent = "A enviar o seu pedido...";

    try {
      const response = await fetch(bookingForm.action, {
        method: "POST",
        body: new FormData(bookingForm),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("O Formspree não aceitou o pedido.");
      }

      bookingForm.reset();
      validateSnackSelection();
      status.textContent = "Pedido enviado com sucesso. Entraremos em contacto consigo.";
    } catch (error) {
      status.textContent = "Não foi possível enviar o pedido. Verifique a sua ligação e tente novamente.";
    } finally {
      submitButton.disabled = false;
    }
  });
}

document.querySelectorAll("[data-slider]").forEach((slider) => {
  const slides = Array.from(slider.querySelectorAll(".space-slide"));
  const counter = slider.querySelector("[data-slider-count]");
  const previous = slider.querySelector("[data-slider-prev]");
  const next = slider.querySelector("[data-slider-next]");
  let activeIndex = slides.findIndex((slide) =>
    slide.classList.contains("is-active"),
  );

  if (activeIndex < 0) activeIndex = 0;

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;

      slide.hidden = !isActive;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.setAttribute(
        "aria-label",
        `${slideIndex + 1} de ${slides.length}`,
      );
    });

    counter.textContent = `${activeIndex + 1} / ${slides.length}`;
  }

  previous.addEventListener("click", () => {
    showSlide(activeIndex - 1);
  });

  next.addEventListener("click", () => {
    showSlide(activeIndex + 1);
  });
});

const spacePage = document.querySelector(".space-page");

if (spacePage) {
  const revealItems = spacePage.querySelectorAll(
    ".page-hero, .feature-photo, .space-story .text-col, .space-story > img, .space-story .feature-list li, .space-gallery-heading, .space-slider",
  );

  revealItems.forEach((item) => item.classList.add("scroll-reveal"));

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    const revealOnScroll = () => {
      revealItems.forEach((item) => {
        if (item.getBoundingClientRect().top < window.innerHeight - 24) {
          item.classList.add("is-revealed");
        }
      });
    };

    window.addEventListener("scroll", revealOnScroll, { passive: true });
    window.addEventListener("resize", revealOnScroll);
    revealOnScroll();
  }
}

