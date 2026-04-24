const body = document.body;
const menuToggle = document.querySelector('.menu-toggle');
const drawer = document.querySelector('.mobile-drawer');
const drawerClose = document.querySelector('.drawer-close');
const drawerLinks = document.querySelectorAll('.mobile-nav a, .mobile-cta');

const setDrawerState = (open) => {
  if (!drawer || !menuToggle) {
    return;
  }

  drawer.classList.toggle('is-open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  menuToggle.setAttribute('aria-expanded', String(open));
  body.classList.toggle('menu-open', open);
};

menuToggle?.addEventListener('click', () => {
  const shouldOpen = !drawer.classList.contains('is-open');
  setDrawerState(shouldOpen);
});

drawerClose?.addEventListener('click', () => setDrawerState(false));

drawer?.addEventListener('click', (event) => {
  if (event.target === drawer) {
    setDrawerState(false);
  }
});

drawerLinks.forEach((link) => {
  link.addEventListener('click', () => setDrawerState(false));
});

const syncDrawerWithViewport = () => {
  if (window.innerWidth >= 1024) {
    setDrawerState(false);
  }
};

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setDrawerState(false);
  }
});

window.addEventListener('resize', syncDrawerWithViewport);
window.addEventListener('load', syncDrawerWithViewport);

const accordionItems = document.querySelectorAll('.accordion-item');

const openAccordionItem = (currentItem) => {
  accordionItems.forEach((item) => {
    const trigger = item.querySelector('.accordion-trigger');
    const icon = item.querySelector('.accordion-icon');
    const isCurrent = item === currentItem;

    item.classList.toggle('is-open', isCurrent);
    trigger?.setAttribute('aria-expanded', String(isCurrent));

    if (icon) {
      icon.textContent = isCurrent ? '−' : '+';
    }
  });
};

accordionItems.forEach((item) => {
  const trigger = item.querySelector('.accordion-trigger');
  trigger?.addEventListener('click', () => {
    const isOpen = item.classList.contains('is-open');
    if (isOpen) {
      accordionItems.forEach((entry) => {
        entry.classList.remove('is-open');
        entry.querySelector('.accordion-trigger')?.setAttribute('aria-expanded', 'false');
        const icon = entry.querySelector('.accordion-icon');
        if (icon) {
          icon.textContent = '+';
        }
      });
      return;
    }

    openAccordionItem(item);
  });
});

const track = document.querySelector('[data-carousel-track]');
const baseSlides = track ? Array.from(track.children) : [];
const prevButton = document.querySelector('[data-carousel-prev]');
const nextButton = document.querySelector('[data-carousel-next]');
const dots = Array.from(document.querySelectorAll('[data-carousel-dots] button'));
let slides = baseSlides;
const hasCarouselLoop = Boolean(track) && baseSlides.length > 1;
let currentIndex = 0;

if (hasCarouselLoop && track) {
  const firstClone = baseSlides[0].cloneNode(true);
  const lastClone = baseSlides[baseSlides.length - 1].cloneNode(true);
  firstClone.setAttribute('data-clone', 'first');
  lastClone.setAttribute('data-clone', 'last');
  track.insertBefore(lastClone, track.firstChild);
  track.appendChild(firstClone);
  slides = Array.from(track.children);
  currentIndex = 1;
}

const getLogicalIndex = () => {
  if (!hasCarouselLoop) {
    return currentIndex;
  }

  let logical = currentIndex - 1;
  if (logical < 0) {
    logical = baseSlides.length - 1;
  }
  if (logical >= baseSlides.length) {
    logical = 0;
  }
  return logical;
};

const setTrackTransition = (enabled) => {
  if (!track) {
    return;
  }
  track.style.transition = enabled ? 'transform 0.2s ease' : 'none';
};

const carouselCenterFineTune = 212;

const updateCarousel = () => {
  if (!track || slides.length === 0) {
    return;
  }

  const logicalIndex = getLogicalIndex();
  const activeIndex = hasCarouselLoop ? currentIndex : logicalIndex;
  const viewport = track.parentElement;
  const viewportWidth = viewport.getBoundingClientRect().width;
  const activeSlide = slides[activeIndex];
  const baseOffset = activeSlide.offsetLeft - (viewportWidth - activeSlide.offsetWidth) / 2;

  if (hasCarouselLoop) {
    const adjustedOffset = baseOffset + carouselCenterFineTune;
    track.style.transform = `translateX(${-adjustedOffset}px)`;
  } else {
    const trackWidth = track.scrollWidth;
    const maxOffset = Math.max(trackWidth - viewportWidth, 0);
    const clampedOffset = Math.min(Math.max(baseOffset, 0), maxOffset);
    const adjustedClampedOffset = Math.min(Math.max(clampedOffset + carouselCenterFineTune, 0), maxOffset);
    track.style.transform = `translateX(${-adjustedClampedOffset}px)`;
  }

  dots.forEach((dot, index) => {
    dot.classList.toggle('is-active', index === logicalIndex);
    dot.setAttribute('aria-current', index === logicalIndex ? 'true' : 'false');
  });
};

prevButton?.addEventListener('click', () => {
  if (hasCarouselLoop) {
    currentIndex -= 1;
  } else {
    const logical = getLogicalIndex();
    currentIndex = (logical - 1 + baseSlides.length) % baseSlides.length;
  }

  setTrackTransition(true);
  updateCarousel();
});

nextButton?.addEventListener('click', () => {
  if (hasCarouselLoop) {
    currentIndex += 1;
  } else {
    const logical = getLogicalIndex();
    currentIndex = (logical + 1) % baseSlides.length;
  }

  setTrackTransition(true);
  updateCarousel();
});

dots.forEach((dot, index) => {
  dot.addEventListener('click', () => {
    currentIndex = hasCarouselLoop ? index + 1 : index;
    setTrackTransition(true);
    updateCarousel();
  });
});

track?.addEventListener('transitionend', () => {
  if (!hasCarouselLoop) {
    return;
  }

  if (currentIndex === 0) {
    setTrackTransition(false);
    currentIndex = baseSlides.length;
    updateCarousel();
  }

  if (currentIndex === baseSlides.length + 1) {
    setTrackTransition(false);
    currentIndex = 1;
    updateCarousel();
  }
});

window.addEventListener('resize', () => {
  setTrackTransition(false);
  updateCarousel();
});

window.addEventListener('load', () => {
  setTrackTransition(false);
  updateCarousel();
});

// Run once immediately so the initial frame is centered without waiting for load.
setTrackTransition(false);
updateCarousel();
