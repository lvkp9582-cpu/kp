const seasons = [
  { season: "2015–16", pts: 14.3, reb: 7.3, blk: 1.9, three: 33.3 },
  { season: "2016–17", pts: 18.1, reb: 7.2, blk: 2.0, three: 35.7 },
  { season: "2017–18", pts: 22.7, reb: 6.6, blk: 2.4, three: 39.5 },
  { season: "2019–20", pts: 20.4, reb: 9.5, blk: 2.0, three: 35.2 },
  { season: "2020–21", pts: 20.1, reb: 8.9, blk: 1.3, three: 37.6 },
  { season: "2021–22", pts: 20.2, reb: 8.1, blk: 1.6, three: 31.0 },
  { season: "2022–23", pts: 23.2, reb: 8.4, blk: 1.5, three: 38.5 },
  { season: "2023–24", pts: 20.1, reb: 7.2, blk: 1.9, three: 37.5 },
  { season: "2024–25", pts: 19.5, reb: 6.8, blk: 1.5, three: 41.2 },
  { season: "2025–26", pts: 16.7, reb: 5.2, blk: 1.2, three: 33.8 }
];

function renderChart(metric) {
  const chart = document.querySelector("#chart");
  if (!chart) return;
  const max = Math.max(...seasons.map((item) => item[metric]));
  chart.innerHTML = seasons.map((item) => `
    <div class="bar-row">
      <span>${item.season}</span>
      <div class="bar-track" aria-hidden="true"><div class="bar" style="width:${(item[metric] / max) * 100}%"></div></div>
      <strong>${item[metric].toFixed(1)}${metric === "three" ? "%" : ""}</strong>
    </div>`).join("");
}

document.querySelectorAll("[data-metric]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-metric]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderChart(button.dataset.metric);
  });
});
renderChart("pts");

document.querySelectorAll(".quiz").forEach((quiz) => {
  const result = quiz.querySelector(".quiz-result");
  quiz.querySelectorAll("button[data-answer]").forEach((button) => {
    button.addEventListener("click", () => {
      quiz.querySelectorAll("button[data-answer]").forEach((item) => item.classList.remove("correct", "wrong"));
      const isCorrect = button.dataset.answer === "correct";
      button.classList.add(isCorrect ? "correct" : "wrong");
      result.textContent = isCorrect ? "Correct! You know your KP history." : "Not quite — try again.";
    });
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

// English / Latvian toggle for navigation and key headings
const translations = {
  "Home": "Sākums", "About KP": "Par KP", "Career": "Karjera", "Stats": "Statistika",
  "Highlights": "Spilgtākie brīži", "Play": "Spēle", "News": "Ziņas", "Gallery": "Galerija",
  "Explore his career": "Izpēti karjeru", "View the stats": "Skatīt statistiku",
  "KP at a glance": "KP īsumā", "Different pages, different sides of KP": "Dažādas lapas, dažādas KP puses",
  "Play, vote and explore": "Spēlē, balso un izpēti",
  "The Unicorn from Latvia": "Vienradzis no Latvijas",
  "The numbers tell the story": "Skaitļi stāsta visu",
  "Moments worth remembering": "Atmiņā paliekoši brīži",
  "Pixel three-point shootout": "Pikseļu trīspunktu metieni",
  "Which KP era is your favorite?": "Kurš KP laikmets tev patīk visvairāk?",
  "KP status board": "KP statusa dēlis",
  "The Unicorn, 16-bit edition": "Vienradzis 16 bitu izdevumā"
};
const reverseTranslations = Object.fromEntries(Object.entries(translations).map(([en, lv]) => [lv, en]));
function applyLanguage(lang) {
  document.documentElement.lang = lang === "lv" ? "lv" : "en";
  document.querySelectorAll("nav a, h2, .btn").forEach((el) => {
    const text = el.textContent.trim();
    if (lang === "lv" && translations[text]) el.textContent = translations[text];
    if (lang === "en" && reverseTranslations[text]) el.textContent = reverseTranslations[text];
  });
  const toggle = document.querySelector(".lang-toggle");
  if (toggle) toggle.textContent = lang === "lv" ? "EN" : "LV";
  localStorage.setItem("kp-language", lang);
}
const nav = document.querySelector("nav");
if (nav) {
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "lang-toggle";
  toggle.setAttribute("aria-label", "Switch language between English and Latvian");
  toggle.addEventListener("click", () => applyLanguage(document.documentElement.lang === "lv" ? "en" : "lv"));
  nav.appendChild(toggle);
  applyLanguage(localStorage.getItem("kp-language") || "en");
}

// Career Mode level select
const levelButtons = document.querySelectorAll("[data-level]");
const levelDetail = document.querySelector("#level-detail");
const levelArticles = document.querySelectorAll(".timeline article");
levelButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.level);
    levelButtons.forEach((item) => item.classList.toggle("active", item === button));
    levelArticles.forEach((article, i) => article.classList.toggle("selected", i === index));
    const article = levelArticles[index];
    if (article && levelDetail) {
      levelDetail.innerHTML = `<strong>${button.textContent} unlocked:</strong> ${article.querySelector("h3").textContent} — ${article.querySelector("p").textContent}`;
      article.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
});

// Retro shooting game
const shootButton = document.querySelector("#shoot-button");
if (shootButton) {
  const marker = document.querySelector("#power-marker");
  const ball = document.querySelector("#game-ball");
  const message = document.querySelector("#game-message");
  const scoreEl = document.querySelector("#game-score");
  const streakEl = document.querySelector("#game-streak");
  const shotsEl = document.querySelector("#game-shots");
  const soundToggle = document.querySelector("#sound-toggle");
  let position = 0, direction = 1, score = 0, streak = 0, shots = 0, locked = false;
  setInterval(() => {
    if (locked) return;
    position += direction * 1.7;
    if (position >= 98 || position <= 0) direction *= -1;
    position = Math.max(0, Math.min(98, position));
    marker.style.left = `${position}%`;
  }, 16);
  function beep(good) {
    if (!soundToggle.checked) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [good ? 660 : 220, good ? 990 : 165].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "square"; osc.frequency.value = freq;
      gain.gain.value = 0.045;
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.11);
      osc.stop(ctx.currentTime + i * 0.11 + 0.1);
    });
  }
  shootButton.addEventListener("click", () => {
    if (locked) return;
    locked = true; shots += 1;
    const good = position >= 43 && position <= 57;
    ball.classList.remove("shoot-good", "shoot-bad");
    void ball.offsetWidth;
    ball.classList.add(good ? "shoot-good" : "shoot-bad");
    if (good) { score += 3; streak += 1; message.textContent = streak >= 3 ? `ON FIRE! ${streak} in a row!` : "SWISH! Three points!"; }
    else { streak = 0; message.textContent = position < 43 ? "Too soft — off the front rim." : "Too strong — off the backboard."; }
    beep(good);
    scoreEl.textContent = score; streakEl.textContent = streak; shotsEl.textContent = shots;
    setTimeout(() => { ball.classList.remove("shoot-good", "shoot-bad"); locked = false; }, 950);
  });
  document.querySelector("#reset-game").addEventListener("click", () => {
    score = 0; streak = 0; shots = 0;
    scoreEl.textContent = 0; streakEl.textContent = 0; shotsEl.textContent = 0;
    message.textContent = "Press SHOOT when the marker reaches the green zone.";
  });
}

// Fan vote, saved locally
const voteBox = document.querySelector("#fan-vote");
if (voteBox) {
  const labels = { knicks: "Knicks", mavericks: "Mavericks", wizards: "Wizards", celtics: "Celtics", warriors: "Warriors" };
  const baseVotes = { knicks: 24, mavericks: 14, wizards: 11, celtics: 38, warriors: 17 };
  const results = document.querySelector("#vote-results");
  function renderVote() {
    const choice = localStorage.getItem("kp-favorite-era");
    const totals = { ...baseVotes };
    if (choice && totals[choice] !== undefined) totals[choice] += 1;
    const sum = Object.values(totals).reduce((a, b) => a + b, 0);
    results.innerHTML = Object.entries(totals).map(([key, value]) => {
      const pct = Math.round((value / sum) * 100);
      return `<div class="vote-row"><span>${labels[key]}</span><div class="vote-track"><div class="vote-bar" style="width:${pct}%"></div></div><strong>${pct}%</strong></div>`;
    }).join("");
    voteBox.querySelectorAll("[data-vote]").forEach((button) => button.classList.toggle("selected", button.dataset.vote === choice));
  }
  voteBox.querySelectorAll("[data-vote]").forEach((button) => {
    button.addEventListener("click", () => { localStorage.setItem("kp-favorite-era", button.dataset.vote); renderVote(); });
  });
  renderVote();
}
