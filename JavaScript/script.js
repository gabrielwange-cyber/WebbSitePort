
const actions = {
    "send-contact": function (event) {
        event.preventDefault();

        const form = event.target;
        const name = form.elements.namedItem("namn").value;
        const phone = form.elements.namedItem("Telefon").value;
        const email = form.elements.namedItem("Email").value;
        const comment = form.elements.namedItem("Comment").value;

        const message = document.querySelector(
            '[data-js-target="contact-info"]'
        );

        message.textContent =
            `Thank you ${name}! Your contact details have been registered.`;

        console.log("Kontaktuppgifter:", {
            name: name,
            phone: phone,
            email: email,
            comment: comment
        });
    }
};

// Gemensam event listener för formulärets actions
document.addEventListener("submit", function (event) {
    const submitter = event.submitter;

    if (!submitter) {
        return;
    }

    const actionName = submitter.dataset.jsAction;
    const action = actions[actionName];

    if (typeof action === "function") {
        action(event);
    }
});





// claude's script för texten i headern och footern som är scrabmled
// Letters lock in a random order (or ripple out from one random letter).

const SCRAMBLE = {
  // Half-width katakana + digits: the same kind of glyphs as the Matrix code rain.
  // Want plain ASCII instead? Use [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*"]
  glyphs: [..."ｦｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789"],
  tickMs: 45,      // length of one frame (same speed as before)
  leadIn: 3,       // frames of pure noise before the first letter locks
  stepFrames: 1,   // frames between one letter locking and the next
  mode: "random",  // "random" = letters lock in a random order
                   // "ripple" = starts at one random letter and spreads outwards
};

const randomGlyph = () =>
  SCRAMBLE.glyphs[Math.floor(Math.random() * SCRAMBLE.glyphs.length)];

// Fisher–Yates: a fair shuffle (sort(() => Math.random() - 0.5) is biased)
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Decide on which frame each letter locks in. Spaces get -1 and never scramble.
function planLocks(letters) {
  const lockAt = letters.map(() => -1);
  const positions = letters.flatMap((char, i) => (char === " " ? [] : [i]));

  if (SCRAMBLE.mode === "ripple") {
    const origin = positions[Math.floor(Math.random() * positions.length)];
    positions.forEach(i => {
      lockAt[i] = SCRAMBLE.leadIn + Math.abs(i - origin) * SCRAMBLE.stepFrames;
    });
  } else {
    shuffle(positions).forEach((i, order) => {
      lockAt[i] = SCRAMBLE.leadIn + order * SCRAMBLE.stepFrames;
    });
  }
  return lockAt;
}

function setupScramble(link) {
  const realText = link.textContent.trim().replace(/\s+/g, " ");
  if (!realText) return;

  const letters = [...realText];
  let timer = null;

  link.setAttribute("aria-label", realText); // screen readers always get the real text

  function reset() {
    clearInterval(timer);
    timer = null;
    link.textContent = realText; // back to one plain text node, no leftover spans
  }

  function play() {
    clearInterval(timer);

    // 1. One <span> per letter so every letter can be coloured on its own.
    //    Built with createElement/textContent, not innerHTML, so link text can't inject HTML.
    const wrapper = document.createElement("span");
    wrapper.className = "scramble";
    const cells = letters.map(char => {
      if (char === " ") {
        wrapper.append(" ");
        return null;
      }
      const cell = document.createElement("span");
      cell.textContent = char;
      wrapper.append(cell);
      return cell;
    });
    link.replaceChildren(wrapper);

    // 2. Give every letter a fixed-width slot (its real width), so the random
    //    glyphs can't make the link wider/narrower and push other links around.
    const widths = cells.map(cell => cell && cell.getBoundingClientRect().width);
    cells.forEach((cell, i) => {
      if (!cell) return;
      cell.className = "scramble__cell";
      cell.style.width = `${widths[i]}px`;
    });
    //    Also pin the line height: the katakana come from a fallback font (e.g. Yu Gothic)
    //    that is taller than yours, which would otherwise push the page down a few px.
    const lineHeight = cells.find(Boolean).getBoundingClientRect().height;
    wrapper.style.lineHeight = `${lineHeight}px`;

    // 3. Animate: noise until a letter's lock frame, a bright flash on it, then normal.
    const lockAt = planLocks(letters);
    const lastFrame = Math.max(...lockAt);
    let frame = 0;

    function tick() {
      if (frame > lastFrame) {
        reset(); // every letter has locked in
        return;
      }
      cells.forEach((cell, i) => {
        if (!cell) return;
        if (frame < lockAt[i]) {
          cell.textContent = randomGlyph();
          cell.className = "scramble__cell scramble__cell--noise";
        } else if (frame === lockAt[i]) {
          cell.textContent = letters[i];
          cell.className = "scramble__cell scramble__cell--hit";
        } else {
          cell.className = "scramble__cell";
        }
      });
      frame++;
    }

    tick(); // draw the first frame right away instead of after 45 ms
    timer = setInterval(tick, SCRAMBLE.tickMs);
  }

  link.addEventListener("mouseenter", play);
  link.addEventListener("focus", () => {
    if (link.matches(":focus-visible")) play(); // keyboard (Tab) focus only, not mouse clicks
  });
  link.addEventListener("mouseleave", reset);
  link.addEventListener("blur", reset);
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reducedMotion) {
  document
    .querySelectorAll(".navigation__link, .site-footer__link")
    .forEach(setupScramble);
}