// One source of truth for the whole series. Add a new object here and every
// prototype (including its thumbnail navigation) will pick it up.
export const motionPosters = [
  {
    number: "01",
    name: "Spring",
    subtitle: "Weight, momentum, and a little overshoot.",
    application: "Natural-feeling drags, playful reveals, and objects that should feel physical.",
    controls: ["Stiffness", "Friction"],
    explanation:
      "A spring carries velocity from one frame to the next. Stiffness pulls toward the target while damping lets the movement settle, giving the object a sense of weight.",
    color: "#705da6",
  },
  {
    number: "02",
    name: "Ease Out",
    subtitle: "Fast to start, gentle on arrival.",
    application: "Elements entering the screen or responding immediately to an input.",
    controls: ["Power", "Duration"],
    explanation:
      "Ease out puts most of its energy at the beginning. It is useful for objects entering the interface because the quick response feels direct and the soft landing feels composed.",
    color: "#6fc6d8",
  },
  {
    number: "03",
    name: "Ease In",
    subtitle: "A measured start that gathers speed.",
    application: "Elements leaving the screen or building energy before a transition.",
    controls: ["Power", "Duration"],
    explanation:
      "Ease in begins slowly and accelerates toward its destination. It often works best for exits, when an object can gather momentum before leaving the frame.",
    color: "#e23830",
  },
  {
    number: "04",
    name: "Ease In-Out",
    subtitle: "Quiet at both ends, quick in between.",
    application: "State changes where both the starting and ending positions remain visible.",
    controls: ["In curve", "Out curve"],
    explanation:
      "Ease in-out combines a gradual departure with a gradual arrival. The symmetrical rhythm is useful when both the starting and ending states remain visible.",
    color: "#141414",
  },
  {
    number: "05",
    name: "Exponential Ease",
    shortName: "Exponential Ease (Lerp)",
    subtitle: "Always closing a fraction of the gap.",
    application: "Following interactions, camera motion, and continuously changing targets.",
    controls: ["Amount", "Threshold"],
    explanation:
      "Lerp repeatedly moves a percentage of the remaining distance. It approaches the target smoothly and predictably, but stores no velocity and therefore cannot overshoot.",
    color: "#705da6",
  },
  {
    number: "06",
    name: "Linear",
    shortName: "Linear (baseline)",
    subtitle: "Constant speed as a useful baseline.",
    application: "Progress indicators, loops, and a neutral reference for comparing curves.",
    controls: ["Speed", "Distance"],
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

// A more complete template based on poster.html. It keeps the original
// square art panel, masthead, four-column notes, construction grid, and
// controls, but leaves the future WebGL area intentionally empty.
export function detailedPosterMarkup(poster, { thumbnail = false } = {}) {
  const label = poster.shortName || poster.name;

  if (thumbnail) {
    return `
      <span class="thumb-poster-mini" style="--accent: ${poster.color}">
        <span class="thumb-mini-art"></span>
        <span class="thumb-mini-mast">
          <strong>${poster.name}</strong>
          <b>Nº${poster.number}</b>
        </span>
        <span class="thumb-mini-lines"></span>
      </span>
    `;
  }

  const title = poster.name
    .replace("Ease In-Out", "Ease In–Out")
    .replace("Exponential Ease", "Exponential<br />Ease")
    .replace("Ease Out", "Ease<br />Out")
    .replace("Ease In", "Ease<br />In")
    .replace("Spring", "Spring<br />Motion")
    .replace("Linear", "Linear<br />Motion");

  return `
    <article class="study-poster" style="--accent: ${poster.color}">
      <div class="study-art" aria-label="Reserved area for a future 3D study">
        <span>Interactive object<br />coming later</span>
      </div>

      <div class="study-copy">
        <header class="study-mast">
          <h2>${title}</h2>
          <p class="study-numero">Nº${poster.number}</p>
        </header>

        <p class="study-credit">Motion Study /<br />Design Engineering Experiments</p>

        <div class="study-columns">
          <section>
            <h3>01&nbsp;&nbsp;Principle</h3>
            <p>${poster.explanation}</p>
          </section>
          <section>
            <h3>02&nbsp;&nbsp;Character</h3>
            <p>${poster.subtitle}</p>
          </section>
          <section>
            <h3>03&nbsp;&nbsp;Useful for</h3>
            <p>${poster.application}</p>
          </section>
          <section>
            <h3>04&nbsp;&nbsp;Controls</h3>
            <p class="study-control-note">Static placeholders for the future interactive study.</p>
            <div class="study-controls" aria-label="Static control placeholders">
              ${poster.controls
                .map(
                  (control, index) => `
                    <span class="study-control">
                      <span><b>${control}</b><i>${index ? "0.850" : "0.500"}</i></span>
                      <span class="study-control-track"><i style="width: ${index ? "72" : "46"}%"></i></span>
                    </span>
                  `,
                )
                .join("")}
            </div>
          </section>
        </div>

        <div class="study-palette" aria-label="Series palette">
          <i></i><i></i><i></i><span>${label}</span>
        </div>
      </div>
    </article>
  `;
}
