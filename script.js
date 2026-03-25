function ensureFormFieldNames() {
  const contactMessage = document.querySelector("#textarea_comp-kvgvkbfq");
  if (contactMessage && !contactMessage.name) {
    contactMessage.name = "message";
  }
}

function setupHeroCta() {
  const cta = document.querySelector("#comp-jtp9xrsq");
  const contactAnchor = document.querySelector("#homecontact");

  if (!cta || !contactAnchor) {
    return;
  }

  const goToContact = () => {
    contactAnchor.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  cta.addEventListener("click", goToContact);
  cta.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      goToContact();
    }
  });
}

function setupLocalSlideshow() {
  const root = document.querySelector("#comp-jtp9xrsq1.local-slideshow");

  if (!root) {
    return;
  }

  const slides = Array.from(root.querySelectorAll(".local-slideshow__slide"));
  const dots = Array.from(root.querySelectorAll(".local-slideshow__dot"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
  let timer = null;
  let isSwitching = false;
  let queuedIndex = null;
  let hasInitialized = false;
  let isPointerInside = false;
  let isFocusWithin = false;
  const preloadCache = new Map();

  if (!slides.length || slides.length !== dots.length) {
    return;
  }

  if (activeIndex < 0) {
    activeIndex = 0;
  }

  const getSlideImage = (slide) => slide?.querySelector("img");

  const getSlideUrl = (slide) => {
    const picture = slide?.querySelector("picture");

    if (picture) {
      const matchingSource = Array.from(picture.querySelectorAll("source")).find((source) => {
        const media = source.getAttribute("media");
        return !media || window.matchMedia(media).matches;
      });

      if (matchingSource?.srcset) {
        return matchingSource.srcset.split(",")[0].trim().split(" ")[0];
      }
    }

    const image = getSlideImage(slide);
    return image?.currentSrc || image?.src || "";
  };

  const preloadSlide = (slide) => {
    const image = getSlideImage(slide);
    const url = getSlideUrl(slide);

    if (!image || !url) {
      return Promise.resolve();
    }

    image.loading = "eager";

    if (preloadCache.has(url)) {
      return preloadCache.get(url);
    }

    const preloadPromise = new Promise((resolve) => {
      const preloader = new Image();

      preloader.onload = () => resolve();
      preloader.onerror = () => resolve();
      preloader.src = url;
    });

    preloadCache.set(url, preloadPromise);
    return preloadPromise;
  };

  const ensureImageReady = async (slide) => {
    const image = getSlideImage(slide);

    if (!image) {
      return;
    }

    await preloadSlide(slide);

    if (image.complete && image.naturalWidth > 0) {
      try {
        await image.decode();
      } catch {
        // Ignore decode failures and continue with the loaded image.
      }

      return;
    }

    await new Promise((resolve) => {
      const handleDone = () => {
        image.removeEventListener("load", handleDone);
        image.removeEventListener("error", handleDone);
        resolve();
      };

      image.addEventListener("load", handleDone, { once: true });
      image.addEventListener("error", handleDone, { once: true });
    });
  };

  const restartPan = (image) => {
    if (!image || prefersReducedMotion.matches) {
      return;
    }

    image.style.animation = "none";
    void image.offsetWidth;
    image.style.animation = "";
  };

  const freezeOutgoingFrame = (image) => {
    if (!image || prefersReducedMotion.matches) {
      return;
    }

    image.style.transform = window.getComputedStyle(image).transform;
    image.style.animation = "none";
  };

  const resetImageState = (image) => {
    if (!image) {
      return;
    }

    image.style.animation = "";
    image.style.transform = "";
  };

  const schedulePreloadAround = (index) => {
    const nextIndex = (index + 1) % slides.length;
    const nextNextIndex = (index + 2) % slides.length;

    void preloadSlide(slides[nextIndex]);
    void preloadSlide(slides[nextNextIndex]);
  };

  const setActive = async (nextIndex) => {
    if (hasInitialized && nextIndex === activeIndex && !isSwitching) {
      return;
    }

    if (isSwitching) {
      queuedIndex = nextIndex;
      return;
    }

    isSwitching = true;
    queuedIndex = null;

    const outgoingIndex = activeIndex;
    const outgoingSlide = slides[outgoingIndex];
    const outgoingImage = getSlideImage(outgoingSlide);
    const incomingSlide = slides[nextIndex];
    const incomingImage = getSlideImage(incomingSlide);

    await ensureImageReady(incomingSlide);
    freezeOutgoingFrame(outgoingImage);
    resetImageState(incomingImage);
    restartPan(incomingImage);
    activeIndex = nextIndex;

    slides.forEach((slide, index) => {
      slide.classList.toggle("is-active", index === nextIndex);
      slide.setAttribute("aria-hidden", index === nextIndex ? "false" : "true");
    });

    dots.forEach((dot, index) => {
      const isActive = index === nextIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    schedulePreloadAround(nextIndex);

    window.setTimeout(() => {
      if (!slides[outgoingIndex]?.classList.contains("is-active")) {
        resetImageState(outgoingImage);
      }
    }, 520);

    hasInitialized = true;
    isSwitching = false;

    if (queuedIndex !== null && queuedIndex !== activeIndex) {
      const pendingIndex = queuedIndex;
      queuedIndex = null;
      void setActive(pendingIndex);
    }
  };

  const stop = () => {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
  };

  const canAutoplay = () =>
    !prefersReducedMotion.matches &&
    !isPointerInside &&
    !isFocusWithin &&
    document.visibilityState === "visible";

  const start = () => {
    if (!canAutoplay() || timer) {
      return;
    }

    timer = window.setTimeout(async () => {
      timer = null;
      await setActive((activeIndex + 1) % slides.length);
      start();
    }, 5500);
  };

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      isFocusWithin = root.contains(document.activeElement);
      void setActive(index);
      stop();
      start();
    });
  });

  root.addEventListener("pointerenter", () => {
    isPointerInside = true;
    stop();
  });
  root.addEventListener("pointerleave", () => {
    isPointerInside = false;
    start();
  });
  root.addEventListener("focusin", () => {
    isFocusWithin = true;
    stop();
  });
  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) {
      isFocusWithin = false;
      start();
    }
  });
  document.addEventListener("visibilitychange", () => {
    stop();
    start();
  });

  prefersReducedMotion.addEventListener("change", () => {
    stop();
    start();
  });

  schedulePreloadAround(activeIndex);

  void setActive(activeIndex);
  start();
}

function setupContactPortraitScroll() {
  const wrappers = Array.from(
    document.querySelectorAll("#img_comp-jrohcnwo.local-contact-portrait, .local-contact-portrait-mobile")
  );

  if (!wrappers.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  let ticking = false;

  const update = () => {
    ticking = false;
    const viewportHeight = window.innerHeight || 1;

    wrappers.forEach((wrapper) => {
      if (window.getComputedStyle(wrapper).display === "none") {
        return;
      }

      const image = wrapper.querySelector("img");

      if (!image) {
        return;
      }

      const rect = wrapper.getBoundingClientRect();
      const start = viewportHeight * 0.34;
      const end = -viewportHeight * 0.28;
      const progress = (start - rect.top) / (start - end);
      const clamped = Math.max(0, Math.min(1, progress));
      image.style.setProperty("--portrait-scale", (1 + clamped * 0.24).toFixed(4));
    });
  };

  const requestUpdate = () => {
    if (ticking) {
      return;
    }

    ticking = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  document.addEventListener("visibilitychange", requestUpdate);
  update();
}

function getFormStatus(form) {
  return form.querySelector(".form-status, #comp-kvgvkbgy, #comp-kvgvk9de");
}

async function submitResendForm(form, endpoint) {
  const status = getFormStatus(form);
  const submitButton = form.querySelector('button[type="submit"], [data-testid="buttonElement"]');
  const formData = new FormData(form);

  status && (status.textContent = "Sending...");
  submitButton?.setAttribute("disabled", "true");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json"
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.ok) {
      throw new Error(data.error || "Unable to submit form right now.");
    }

    form.reset();
    status && (status.textContent = "Thanks for submitting!");
  } catch (error) {
    status && (status.textContent = error instanceof Error ? error.message : "Submission failed.");
  } finally {
    submitButton?.removeAttribute("disabled");
  }
}

document.addEventListener("submit", (event) => {
  const form = event.target;

  if (!(form instanceof HTMLFormElement)) {
    return;
  }

  if (form.id === "comp-kvgvkbf5") {
    event.preventDefault();
    event.stopImmediatePropagation();
    submitResendForm(form, "/api/contact");
  }

  if (form.id === "comp-kvgvk9c3") {
    event.preventDefault();
    event.stopImmediatePropagation();
    submitResendForm(form, "/api/subscribe");
  }
}, true);

ensureFormFieldNames();
setupHeroCta();
setupLocalSlideshow();
setupContactPortraitScroll();
