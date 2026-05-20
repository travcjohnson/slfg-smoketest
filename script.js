const GREETINGS = [
  "✨ You are luminous",
  "🌊 Ride the wave",
  "🌻 Keep going",
  "🌙 Soft start, strong finish",
  "🔥 Light it up",
  "🌳 Rooted and reaching",
  "☕ One thing at a time",
  "🪁 Lift, don't strain",
  "🍋 Make something bright",
  "🛤️ Trust the next step",
  "🌈 You are the good news",
  "🌟 Today belongs to you",
];

document.addEventListener("DOMContentLoaded", () => {
  const greeting = document.getElementById("greeting");
  const button = document.getElementById("make-my-day");
  if (!greeting || !button) return;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  let lastIndex = -1;
  let labeled = false;

  const pickIndex = () => {
    if (GREETINGS.length <= 1) return 0;
    let i;
    do {
      i = Math.floor(Math.random() * GREETINGS.length);
    } while (i === lastIndex);
    lastIndex = i;
    return i;
  };

  button.addEventListener("click", () => {
    const next = GREETINGS[pickIndex()];

    if (reduceMotion.matches) {
      greeting.textContent = next;
    } else {
      greeting.classList.add("greeting--enter");
      greeting.textContent = next;
      void greeting.offsetWidth;
      greeting.classList.remove("greeting--enter");
    }

    if (!labeled) {
      button.textContent = "Again";
      labeled = true;
    }
  });
});
