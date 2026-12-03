// One source of truth for the whole series. Add a new object here and every
// prototype (including its thumbnail navigation) will pick it up.
export const motionPosters = [
  {
    number: "01",
    name: "Spring",
    subtitle: "Weight, momentum, and a little overshoot.",
    explanation:
      "A spring carries velocity from one frame to the next. Stiffness pulls toward the target while damping lets the movement settle, giving the object a sense of weight.",
    color: "#705da6",
  },
  {
    number: "02",
    name: "Ease Out",
    subtitle: "Fast to start, gentle on arrival.",
    explanation:
      "Ease out puts most of its energy at the beginning. It is useful for objects entering the interface because the quick response feels direct and the soft landing feels composed.",
    color: "#6fc6d8",
  },
  {
    number: "03",
    name: "Ease In",
    subtitle: "A measured start that gathers speed.",
    explanation:
      "Ease in begins slowly and accelerates toward its destination. It often works best for exits, when an object can gather momentum before leaving the frame.",
    color: "#e23830",
  },
  {
    number: "04",
    name: "Ease In-Out",
    subtitle: "Quiet at both ends, quick in between.",
    explanation:
      "Ease in-out combines a gradual departure with a gradual arrival. The symmetrical rhythm is useful when both the starting and ending states remain visible.",
    color: "#141414",
  },
  {
    number: "05",
    name: "Exponential Ease",
    shortName: "Exponential Ease (Lerp)",
    subtitle: "Always closing a fraction of the gap.",
    explanation:
      "Lerp repeatedly moves a percentage of the remaining distance. It approaches the target smoothly and predictably, but stores no velocity and therefore cannot overshoot.",
    color: "#705da6",
  },
  {
    number: "06",
    name: "Linear",
    shortName: "Linear (baseline)",
    subtitle: "Constant speed as a useful baseline.",
    explanation:
      "Linear motion changes by the same amount each frame. It can feel mechanical, but it gives us a clear baseline for seeing what easing adds to an animation.",
    color: "#6fc6d8",
  },
];

export function posterMarkup(poster, { thumbnail = false } = {}) {
  const label = poster.shortName || poster.name;

  if (thumbnail) {
    return `
      <span class="thumb-number">Nº${poster.number}</span>
      <span class="thumb-name">${label}</span>
    `;
  }

  return `
    <article class="poster-frame" style="--accent: ${poster.color}">
      <header class="poster-heading">
        <p class="poster-number">Nº${poster.number}</p>
        <h2>${poster.name}</h2>
      </header>
      <div class="poster-stage" aria-label="Reserved area for a future 3D study">
        <span>3D study<br />coming later</span>
      </div>
      <footer class="poster-footer">
        <p>${poster.subtitle}</p>
        <span>Motion Study / ${poster.number}</span>
      </footer>
    </article>
  `;
}
