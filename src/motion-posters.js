import "./motion-posters.css";
import {
  detailedPosterMarkup,
  motionPosters,
  posterMarkup,
} from "./motion-posters-data.js";

const page = document.body.dataset.layout;

function makeThumbnailNav(onSelect, { detailed = false } = {}) {
  const list = document.createElement("ol");
  list.className = "poster-thumbs";
  list.setAttribute("aria-label", "Choose a motion poster");

  motionPosters.forEach((poster, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.index = index;
    button.setAttribute("aria-label", `Show Nº${poster.number}: ${poster.shortName || poster.name}`);
    button.innerHTML = detailed
      ? detailedPosterMarkup(poster, { thumbnail: true })
      : posterMarkup(poster, { thumbnail: true });
    button.addEventListener("click", () => onSelect(index));
    item.append(button);
    list.append(item);
  });

  document.body.append(list);
  return [...list.querySelectorAll("button")];
}

function setActive(buttons, index) {
  buttons.forEach((button, buttonIndex) => {
    const active = buttonIndex === index;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-current", active ? "true" : "false");
  });
}

function observeSlides(slides, onChange, options = {}) {
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible) onChange(Number(visible.target.dataset.index));
    },
    { threshold: [0.45, 0.6, 0.75], ...options },
  );

  slides.forEach((slide) => observer.observe(slide));
}

function buildHorizontal() {
  const track = document.querySelector(".horizontal-track");

  motionPosters.forEach((poster, index) => {
    const slide = document.createElement("section");
    slide.className = "horizontal-slide";
    slide.dataset.index = index;
    slide.setAttribute("aria-label", `Poster ${index + 1} of ${motionPosters.length}`);
    slide.innerHTML = posterMarkup(poster);
    track.append(slide);
  });

  const slides = [...track.children];
  const goTo = (index) => slides[index]?.scrollIntoView({ behavior: "smooth", inline: "start" });
  const buttons = makeThumbnailNav(goTo);
  setActive(buttons, 0);
  observeSlides(slides, (index) => setActive(buttons, index), { root: track });

  // A conventional mouse wheel moves through the horizontal sequence too.
  track.addEventListener(
    "wheel",
    (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      track.scrollBy({ left: event.deltaY, behavior: "auto" });
    },
    { passive: false },
  );

  window.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const current = buttons.findIndex((button) => button.classList.contains("is-active"));
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const next = Math.max(0, Math.min(slides.length - 1, current + direction));
    if (next !== current) {
      event.preventDefault();
      goTo(next);
    }
  });
}

function buildVertical() {
  const track = document.querySelector(".vertical-track");

  motionPosters.forEach((poster, index) => {
    const slide = document.createElement("section");
    slide.className = "vertical-slide";
    slide.dataset.index = index;
    slide.setAttribute("aria-label", `Poster ${index + 1} of ${motionPosters.length}`);
    slide.innerHTML = detailedPosterMarkup(poster);
    track.append(slide);
  });

  const slides = [...track.children];
  const goTo = (index) => {
    const current = Math.round(track.scrollTop / track.clientHeight);
    // Let adjacent posters glide into place. For a long jump, moving directly
    // avoids flashing several half-seen posters past the reader.
    const behavior = Math.abs(index - current) === 1 ? "smooth" : "auto";
    slides[index]?.scrollIntoView({ behavior, block: "start" });
  };
  const buttons = makeThumbnailNav(
    goTo,
    { detailed: true },
  );
  setActive(buttons, 0);
  observeSlides(slides, (index) => setActive(buttons, index), { root: track });
}

function buildStory() {
  const sticky = document.querySelector(".story-poster-sticky");
  const copy = document.querySelector(".story-copy");

  motionPosters.forEach((poster, index) => {
    const section = document.createElement("section");
    section.className = "story-section";
    section.dataset.index = index;
    section.innerHTML = `
      <p class="story-index">Nº${poster.number} / Motion type</p>
      <h2>${poster.shortName || poster.name}</h2>
      <p>${poster.explanation}</p>
    `;
    copy.append(section);
  });

  let activeIndex = -1;
  const showPoster = (index, immediate = false) => {
    if (index === activeIndex) return;
    activeIndex = index;
    const render = () => {
      sticky.innerHTML = posterMarkup(motionPosters[index]);
      sticky.style.background = motionPosters[index].color;
      sticky.classList.remove("is-swapping");
    };

    if (immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      render();
      return;
    }

    sticky.classList.add("is-swapping");
    window.setTimeout(render, 170);
  };

  showPoster(0, true);
  const sections = [...document.querySelectorAll(".story-section")];
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) showPoster(Number(visible.target.dataset.index));
    },
    { rootMargin: "-30% 0px -30% 0px", threshold: [0, 0.25, 0.5] },
  );
  sections.forEach((section) => observer.observe(section));
}

if (page === "horizontal") buildHorizontal();
if (page === "vertical") buildVertical();
if (page === "story") buildStory();
