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
    scoreEl.textContent = score; streakEl.textContent = streak; shotsEl.textContent = shots; if (window.updateArcadeRecord) window.updateArcadeRecord(score, streak, shots, good);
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

// Upgrade bundle: records, achievements and daily fact
const leaderboard = document.querySelector("#leaderboard");
function getRecord() {
  try { return JSON.parse(localStorage.getItem("kp-arcade-record")) || {}; } catch { return {}; }
}
function renderRecord() {
  if (!leaderboard) return;
  const r = getRecord();
  leaderboard.innerHTML = [
    ["Best score", r.bestScore || 0], ["Best streak", r.bestStreak || 0],
    ["Total shots", r.totalShots || 0], ["Total makes", r.totalMakes || 0],
    ["Accuracy", r.totalShots ? `${Math.round((r.totalMakes / r.totalShots) * 100)}%` : "—"]
  ].map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join("");
  const badges = [
    ["First Swish", (r.totalMakes || 0) >= 1], ["On Fire", (r.bestStreak || 0) >= 3],
    ["Sharpshooter", (r.bestScore || 0) >= 15], ["Unicorn Mode", (r.bestStreak || 0) >= 5],
    ["Arcade Regular", (r.totalShots || 0) >= 25]
  ];
  document.querySelector("#achievements").innerHTML = badges.map(([name, unlocked]) =>
    `<span class="badge ${unlocked ? "unlocked" : ""}">${unlocked ? "★" : "☆"} ${name}</span>`).join("");
}
window.updateArcadeRecord = (score, streak, shots, good) => {
  const r = getRecord();
  r.bestScore = Math.max(r.bestScore || 0, score);
  r.bestStreak = Math.max(r.bestStreak || 0, streak);
  r.totalShots = (r.totalShots || 0) + 1;
  r.totalMakes = (r.totalMakes || 0) + (good ? 1 : 0);
  localStorage.setItem("kp-arcade-record", JSON.stringify(r));
  renderRecord();
};
renderRecord();
const dailyFacts = [
  "KP was born in Liepāja, Latvia, on 2 August 1995.",
  "Porziņģis was drafted fourth overall by the New York Knicks in 2015.",
  "He made the NBA All-Rookie First Team in 2016.",
  "KP became an NBA All-Star in 2018.",
  "He won an NBA championship with the Boston Celtics in 2024.",
  "At 7 ft 2 in, KP combines rim protection with genuine three-point range.",
  "Before the NBA, Porziņģis developed in Spain with Sevilla."
];
const dailyFact = document.querySelector("#daily-fact");
if (dailyFact) {
  const day = Math.floor(Date.now() / 86400000);
  dailyFact.textContent = dailyFacts[day % dailyFacts.length];
}

// Quiz Battle
const quizQuestion = document.querySelector("#quiz-question");
if (quizQuestion) {
  const questions = [
    ["Where was KP born?", ["Riga", "Liepāja", "Tallinn", "Vilnius"], 1],
    ["Which team drafted KP?", ["Mavericks", "Celtics", "Knicks", "Wizards"], 2],
    ["What is KP's nickname?", ["The Unicorn", "The Latvian Laser", "Big Z", "The Tower"], 0],
    ["With which team did KP win the 2024 title?", ["Heat", "Celtics", "Knicks", "Warriors"], 1],
    ["How tall is KP listed?", ["6 ft 10 in", "7 ft 0 in", "7 ft 2 in", "7 ft 4 in"], 2]
  ];
  let index = 0, score = 0, lives = 3;
  const optionsBox = document.querySelector("#quiz-options");
  const message = document.querySelector("#quiz-message");
  function renderQuiz() {
    document.querySelector("#quiz-score").textContent = score;
    document.querySelector("#quiz-lives").textContent = "♥".repeat(Math.max(0, lives)) || "—";
    document.querySelector("#quiz-progress").textContent = `${Math.min(index + 1, 5)} / 5`;
    if (index >= questions.length || lives <= 0) {
      quizQuestion.textContent = lives > 0 ? "You cleared Quiz Battle!" : "Game over — try again!";
      optionsBox.innerHTML = "";
      message.textContent = `Final score: ${score}`;
      return;
    }
    const [question, options, answer] = questions[index];
    quizQuestion.textContent = question;
    optionsBox.innerHTML = "";
    options.forEach((option, i) => {
      const button = document.createElement("button");
      button.type = "button"; button.textContent = option;
      button.addEventListener("click", () => {
        if (i === answer) { score += 100; message.textContent = "Correct! +100"; }
        else { lives -= 1; message.textContent = `Wrong — the answer was ${options[answer]}.`; }
        index += 1; renderQuiz();
      });
      optionsBox.appendChild(button);
    });
  }
  document.querySelector("#quiz-restart").addEventListener("click", () => {
    index = 0; score = 0; lives = 3; message.textContent = ""; renderQuiz();
  });
  renderQuiz();
}

// Build Your KP card
const cardCanvas = document.querySelector("#player-card-canvas");
if (cardCanvas) {
  const ctx = cardCanvas.getContext("2d");
  function drawCard() {
    const era = document.querySelector("#build-era").value;
    const skill = document.querySelector("#build-skill").value;
    const color = document.querySelector("#build-color").value;
    const name = document.querySelector("#build-name").value.trim() || "Player 1";
    ctx.fillStyle = "#f7f2ed"; ctx.fillRect(0, 0, 720, 960);
    ctx.fillStyle = color; ctx.fillRect(0, 0, 720, 300); ctx.fillRect(0, 660, 720, 300);
    ctx.strokeStyle = "#171213"; ctx.lineWidth = 16; ctx.strokeRect(8, 8, 704, 944);
    ctx.fillStyle = "#171213"; ctx.textAlign = "center";
    ctx.font = "bold 150px monospace"; ctx.fillText("KP", 360, 500);
    ctx.font = "bold 44px monospace"; ctx.fillText("PORZIŅĢIS", 360, 570);
    ctx.font = "34px monospace"; ctx.fillText(era.toUpperCase(), 360, 625);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 38px monospace";
    ctx.fillText(skill.toUpperCase(), 360, 770);
    ctx.font = "32px monospace"; ctx.fillText(`FAN: ${name.toUpperCase()}`, 360, 835);
  }
  ["build-era", "build-skill", "build-color", "build-name"].forEach((id) =>
    document.querySelector(`#${id}`).addEventListener("input", drawCard));
  document.querySelector("#download-card").addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "kp-player-card.png"; link.href = cardCanvas.toDataURL("image/png"); link.click();
  });
  drawCard();
}

// Season log filter
const seasonLog = document.querySelector("#season-log");
if (seasonLog) {
  const seasons = [
    ["2015–16", "Knicks", "14.3 PTS · 7.3 REB · 1.9 BLK"], ["2016–17", "Knicks", "18.1 PTS · 7.2 REB · 2.0 BLK"],
    ["2017–18", "Knicks", "22.7 PTS · 6.6 REB · 2.4 BLK"], ["2019–20", "Mavericks", "20.4 PTS · 9.5 REB · 2.0 BLK"],
    ["2020–21", "Mavericks", "20.1 PTS · 8.9 REB · 1.3 BLK"], ["2022–23", "Wizards", "23.2 PTS · 8.4 REB · 1.5 BLK"],
    ["2023–24", "Celtics", "20.1 PTS · 7.2 REB · 1.9 BLK"], ["2024–25", "Celtics", "19.5 PTS · 6.8 REB · 1.5 BLK"],
    ["2025–26", "Hawks/Warriors", "16.7 PTS · 5.2 REB · 1.2 BLK"]
  ];
  const filter = document.querySelector("#season-filter");
  function renderSeasons() {
    seasonLog.innerHTML = seasons.filter((row) => filter.value === "all" || row[1] === filter.value)
      .map(([season, team, line]) => `<div><span>${season} · ${team}</span><strong>${line}</strong></div>`).join("");
  }
  filter.addEventListener("change", renderSeasons); renderSeasons();
}

// Compare mode
const compareSelect = document.querySelector("#compare-select");
if (compareSelect) {
  const players = {
    kp: ["Kristaps Porziņģis", "7 ft 2 in", "19.5", "36.4%", "1.8"],
    wembanyama: ["Victor Wembanyama", "7 ft 4 in", "22.5", "35.2%", "3.8"],
    holmgren: ["Chet Holmgren", "7 ft 1 in", "16.6", "37.2%", "2.3"],
    davis: ["Anthony Davis", "6 ft 10 in", "24.1", "29.6%", "2.3"]
  };
  function card(player) {
    return `<article class="card"><h3>${player[0]}</h3><div class="record-list">
      <div><span>Height</span><strong>${player[1]}</strong></div>
      <div><span>Points / game</span><strong>${player[2]}</strong></div>
      <div><span>Three-point %</span><strong>${player[3]}</strong></div>
      <div><span>Blocks / game</span><strong>${player[4]}</strong></div></div></article>`;
  }
  function renderCompare() {
    document.querySelector("#compare-result").innerHTML = card(players.kp) + card(players[compareSelect.value]);
  }
  compareSelect.addEventListener("change", renderCompare); renderCompare();
}

// Wallpaper generator
const wallpaperButton = document.querySelector("#download-wallpaper");
if (wallpaperButton) {
  wallpaperButton.addEventListener("click", () => {
    const canvas = document.createElement("canvas"); canvas.width = 1080; canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#7a1226"; ctx.fillRect(0, 0, 1080, 760); ctx.fillRect(0, 1160, 1080, 760);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 760, 1080, 400);
    ctx.fillStyle = "#7a1226"; ctx.textAlign = "center";
    ctx.font = "bold 240px monospace"; ctx.fillText("KP", 540, 985);
    ctx.font = "bold 64px monospace"; ctx.fillText("PORZIŅĢIS", 540, 1085);
    const link = document.createElement("a");
    link.download = "kp-latvia-wallpaper.png"; link.href = canvas.toDataURL("image/png"); link.click();
  });
}

// Guestbook and sharing
const guestbookForm = document.querySelector("#guestbook-form");
if (guestbookForm) {
  const list = document.querySelector("#guestbook-list");
  function getMessages() {
    try { return JSON.parse(localStorage.getItem("kp-guestbook")) || []; } catch { return []; }
  }
  function renderMessages() {
    const messages = getMessages();
    list.innerHTML = messages.length ? messages.map((item) =>
      `<article><strong></strong><p></p></article>`).join("") : `<article><p>No messages yet — be the first fan to sign.</p></article>`;
    [...list.querySelectorAll("article")].forEach((article, i) => {
      if (!messages[i]) return;
      article.querySelector("strong").textContent = messages[i].name;
      article.querySelector("p").textContent = messages[i].message;
    });
  }
  guestbookForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const messages = getMessages();
    messages.unshift({ name: document.querySelector("#guest-name").value.trim(), message: document.querySelector("#guest-message").value.trim() });
    localStorage.setItem("kp-guestbook", JSON.stringify(messages.slice(0, 30)));
    guestbookForm.reset(); renderMessages();
  });
  renderMessages();
}
const shareButton = document.querySelector("#share-site");
if (shareButton) {
  shareButton.addEventListener("click", async () => {
    const data = { title: "Kristaps Porziņģis Fan Site", text: "A retro pixel fan site celebrating KP and Latvia.", url: "https://lvkp9582-cpu.github.io/kp/" };
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); shareButton.textContent = "Link copied!"; }
  });
}

// PWA offline support
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

// Automatically collected KP headlines (updated daily by GitHub Actions)
const autoNews = document.querySelector("#auto-news");
if (autoNews) {
  const updated = document.querySelector("#auto-news-updated");
  const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });
  fetch(`news.json?v=${Date.now()}`, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("News feed unavailable");
      return response.json();
    })
    .then((data) => {
      const items = Array.isArray(data.items) ? data.items.slice(0, 6) : [];
      if (!items.length) throw new Error("No headlines available");
      autoNews.replaceChildren(...items.map((item) => {
        const article = document.createElement("article");
        article.className = "card auto-news-card";
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = dateFormat.format(new Date(item.published_at));
        const heading = document.createElement("h3");
        heading.textContent = item.title;
        const source = document.createElement("p");
        source.textContent = item.source || "News source";
        const link = document.createElement("a");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Read source →";
        article.append(tag, heading, source, link);
        return article;
      }));
      if (updated && data.updated_at) {
        updated.textContent = `Last updated ${dateFormat.format(new Date(data.updated_at))}`;
      }
    })
    .catch(() => {
      autoNews.innerHTML = `<article class="card"><h3>Headlines are taking a timeout</h3><p>Please check NBA.com for the latest KP updates.</p></article>`;
      if (updated) updated.textContent = "Automatic headlines are temporarily unavailable.";
    });
}

// Recovery day counter: announcement day counts as Day 1.
document.querySelectorAll("[data-recovery-start]").forEach((counter) => {
  const [year, month, day] = counter.dataset.recoveryStart.split("-").map(Number);
  const start = Date.UTC(year, month - 1, day);
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.max(1, Math.floor((todayUtc - start) / 86400000) + 1);
  counter.querySelectorAll("[data-recovery-days]").forEach((el) => { el.textContent = days; });
  const messages = [
    "Health first, KP. Take all the time you need.",
    "One day at a time, Unicorn. We are with you.",
    "Rest is part of the comeback. Stay strong, KP.",
    "Latvia is proud of you, on and off the court.",
    "No pressure, no rush — just get well, KP.",
    "Your health matters more than any game.",
    "Small steps every day. We believe in you, KP.",
    "Take care of yourself first, Unicorn.",
    "Fans around the world are sending you strength.",
    "Recovery is your game right now. Play it your way.",
    "We will be here when you are ready, KP.",
    "Stay patient, stay positive, stay Unicorn.",
    "Wishing you calm days and better health, KP.",
    "You do not have to rush for anyone. Heal well."
  ];
  let message = messages[(days - 1) % messages.length];
  if (days === 50) message = "Merry Christmas, KP. Health first — take all the time you need.";
  if (days === 100) message = "Day 100 of recovery. Still with you, KP — health first, always.";
  counter.querySelectorAll("[data-recovery-message]").forEach((el) => { el.textContent = message; });
});

// Design Your Unicorn souvenir maker
const unicornCanvas = document.querySelector("#unicorn-canvas");
if (unicornCanvas) {
  const ctx = unicornCanvas.getContext("2d");
  const fields = ["unicorn-name", "unicorn-body", "unicorn-mane", "unicorn-horn", "unicorn-background", "unicorn-accessory", "unicorn-power"];
  const value = (id) => document.querySelector(`#${id}`).value;
  const rect = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  const pixel = (x, y, color, size = 36) => rect(x * size, y * size, size, size, color);

  function drawBackground(kind) {
    if (kind === "latvia") {
      rect(0, 0, 1080, 430, "#7a1226"); rect(0, 430, 1080, 220, "#ffffff"); rect(0, 650, 1080, 430, "#7a1226");
    } else if (kind === "court") {
      rect(0, 0, 1080, 700, "#fff8ea"); rect(0, 700, 1080, 380, "#e8c39a");
      ctx.strokeStyle = "#7a1226"; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(540, 760, 210, 0, Math.PI * 2); ctx.stroke();
      rect(760, 150, 190, 130, "#ffffff"); ctx.strokeRect(760, 150, 190, 130); rect(805, 280, 100, 18, "#e86a17");
    } else if (kind === "night") {
      rect(0, 0, 1080, 1080, "#171213");
      for (let i = 0; i < 90; i++) pixel((i * 7) % 30, (i * 11) % 24, i % 3 ? "#ffffff" : "#f59e0b", 12);
      rect(820, 90, 120, 120, "#fef3c7"); rect(870, 70, 110, 160, "#171213");
    } else {
      ["#ef4444", "#f59e0b", "#facc15", "#22c55e", "#3b82f6", "#8b5cf6"].forEach((color, i) => rect(0, i * 180, 1080, 180, color));
      rect(0, 850, 1080, 230, "#ffffff");
    }
  }

  function drawUnicorn() {
    const body = value("unicorn-body"), mane = value("unicorn-mane"), horn = value("unicorn-horn");
    const name = value("unicorn-name").trim() || "Uni";
    const power = value("unicorn-power");
    drawBackground(value("unicorn-background"));

    // Tail and mane
    [[5,13],[4,14],[4,15],[5,16],[5,17],[6,18]].forEach(([x,y]) => pixel(x,y,mane));
    [[16,6],[17,7],[17,8],[16,9],[16,10],[17,11]].forEach(([x,y]) => pixel(x,y,mane));
    // Legs and hooves
    [[9,18],[10,18],[9,19],[10,19],[18,18],[19,18],[18,19],[19,19]].forEach(([x,y]) => pixel(x,y,body));
    [[9,20],[10,20],[18,20],[19,20]].forEach(([x,y]) => pixel(x,y,"#171213"));
    // Body
    for (let x = 7; x <= 20; x++) for (let y = 13; y <= 17; y++) pixel(x,y,body);
    // Neck and head
    for (let x = 17; x <= 20; x++) for (let y = 9; y <= 13; y++) pixel(x,y,body);
    for (let x = 18; x <= 24; x++) for (let y = 6; y <= 10; y++) pixel(x,y,body);
    pixel(25,8,body); pixel(25,9,body); pixel(24,10,"#f9a8d4");
    pixel(18,5,body); pixel(18,6,mane);
    // Eye and smile
    pixel(22,8,"#171213",24); pixel(23,10,"#171213",12); pixel(24,10,"#171213",12);
    // Horn
    const hornColors = horn === "rainbow" ? ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6"] : [horn, horn, horn, horn];
    [[21,5],[21,4],[22,3],[22,2]].forEach(([x,y], i) => pixel(x,y,hornColors[i]));
    // Latvia stripe saddle
    rect(360, 468, 360, 72, "#7a1226"); rect(360, 540, 360, 36, "#ffffff"); rect(360, 576, 360, 72, "#7a1226");
    ctx.strokeStyle = "#171213"; ctx.lineWidth = 8; ctx.strokeRect(360, 468, 360, 180);

    const accessory = value("unicorn-accessory");
    if (accessory === "basketball") {
      ctx.fillStyle = "#e86a17"; ctx.beginPath(); ctx.arc(850, 760, 105, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#171213"; ctx.lineWidth = 9; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(745,760); ctx.lineTo(955,760); ctx.moveTo(850,655); ctx.lineTo(850,865); ctx.stroke();
    } else if (accessory === "headband") {
      rect(630, 216, 270, 42, "#7a1226"); rect(630, 234, 270, 12, "#ffffff");
    } else if (accessory === "sunglasses") {
      rect(720, 270, 105, 54, "#171213"); rect(845, 270, 105, 54, "#171213"); rect(815, 288, 40, 14, "#171213");
    } else if (accessory === "star") {
      ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#171213"; ctx.lineWidth = 7; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 48 : 105, a = -Math.PI/2 + i*Math.PI/5; const x = 850 + Math.cos(a)*r, y = 250 + Math.sin(a)*r; i ? ctx.lineTo(x,y) : ctx.moveTo(x,y); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Souvenir frame and text
    ctx.strokeStyle = "#171213"; ctx.lineWidth = 22; ctx.strokeRect(11, 11, 1058, 1058);
    rect(90, 880, 900, 132, "rgba(255,255,255,.94)"); ctx.strokeStyle = "#171213"; ctx.lineWidth = 8; ctx.strokeRect(90, 880, 900, 132);
    ctx.fillStyle = "#7a1226"; ctx.textAlign = "center"; ctx.font = "bold 58px monospace";
    ctx.fillText(name.toUpperCase().slice(0, 24), 540, 945);
    ctx.fillStyle = "#171213"; ctx.font = "34px monospace";
    ctx.fillText(power.toUpperCase(), 540, 990);
  }

  fields.forEach((id) => document.querySelector(`#${id}`).addEventListener("input", drawUnicorn));
  document.querySelector("#unicorn-random").addEventListener("click", () => {
    fields.slice(1, -1).forEach((id) => {
      const select = document.querySelector(`#${id}`);
      select.selectedIndex = Math.floor(Math.random() * select.options.length);
    });
    const power = document.querySelector("#unicorn-power");
    power.selectedIndex = Math.floor(Math.random() * power.options.length);
    drawUnicorn();
  });
  document.querySelector("#download-unicorn").addEventListener("click", () => {
    const safeName = (value("unicorn-name").trim() || "unicorn").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "unicorn";
    const link = document.createElement("a");
    link.download = `${safeName}-unicorn-souvenir.png`;
    link.href = unicornCanvas.toDataURL("image/png");
    link.click();
  });
  drawUnicorn();
}

// Ask KP Bot: free on-site assistant using built-in KP knowledge.
(() => {
  const button = document.createElement("button");
  button.className = "kp-bot-button";
  button.type = "button";
  button.textContent = "ASK KP BOT";
  button.setAttribute("aria-label", "Open Ask KP Bot");

  const panel = document.createElement("section");
  panel.className = "kp-bot-panel";
  panel.setAttribute("aria-label", "Ask KP Bot chat");
  panel.innerHTML = `
    <div class="kp-bot-head"><span>ASK KP BOT</span><button type="button" aria-label="Close chat">×</button></div>
    <div class="kp-bot-messages" aria-live="polite"></div>
    <div class="kp-bot-chips"></div>
    <form class="kp-bot-form"><input maxlength="180" placeholder="Ask about KP..." aria-label="Ask about KP"><button type="submit">SEND</button></form>`;
  document.body.append(button, panel);

  const messages = panel.querySelector(".kp-bot-messages");
  const chips = panel.querySelector(".kp-bot-chips");
  const form = panel.querySelector(".kp-bot-form");
  const input = form.querySelector("input");

  function addMessage(text, user = false) {
    const item = document.createElement("div");
    item.className = `kp-bot-message${user ? " user" : ""}`;
    item.textContent = text;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
    return item;
  }

  function recoveryDays() {
    const start = Date.UTC(2026, 10, 6);
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(1, Math.floor((today - start) / 86400000) + 1);
  }

  function answer(raw) {
    const q = raw.toLowerCase();
    // Match English keywords as whole words/phrases so short words like
    // "hi" and "age" do not trigger inside "his", "which" or "average".
    // Chinese keywords have no word boundaries, so keep substring matching.
    const has = (...words) => words.some((word) => {
      if (/^[a-z0-9 -]+$/.test(word)) {
        const pattern = word.replace(/-/g, "\\-").replace(/ /g, "\\s+");
        return new RegExp(`(^|[^a-z0-9])${pattern}(?=$|[^a-z0-9])`).test(q);
      }
      return q.includes(word);
    });
    if (has("how tall", "height", "幾高", "身高")) return "KP is listed at 7 ft 2 in (2.18 m). That height, shooting range and rim protection are why fans call him The Unicorn.";
    if (has("born", "birthday", "age", "出生", "生日", "幾歲")) return "Kristaps Porziņģis was born on 2 August 1995 in Liepāja, Latvia.";
    if (has("where is he from", "latvia", "country", "邊度", "拉脫維亞", "國籍")) return "KP is from Liepāja, Latvia. The maroon and white design of this site is inspired by the Latvian flag.";
    if (has("draft", "選秀")) return "KP was drafted fourth overall by the New York Knicks in the 2015 NBA Draft.";
    if (has("team", "teams", "career", "球隊", "生涯", "效力")) return "His career path is Sevilla, New York Knicks, Dallas Mavericks, Washington Wizards, Boston Celtics, Atlanta Hawks and Golden State Warriors.";
    if (has("champion", "championship", "title", "冠軍")) return "KP won the NBA championship with the Boston Celtics in 2024.";
    if (has("all-star", "all star", "明星")) return "KP became an NBA All-Star in 2018. He was also named to the NBA All-Rookie First Team in 2016.";
    if (has("stats", "points", "rebounds", "blocks", "數據", "得分", "籃板", "封阻")) return "Through the 2025–26 season, KP averaged 19.5 points, 7.6 rebounds, 1.9 assists and 1.8 blocks per game, shooting 36.4% from three.";
    if (has("best season", "最佳賽季", "最好賽季")) return "By scoring average, his best season was 2022–23 with Washington: 23.2 points, 8.4 rebounds and 1.5 blocks per game.";
    if (has("unicorn", "nickname", "花名", "暱稱")) return "KP is called The Unicorn because very few 7-foot-2 players can protect the rim and shoot three-pointers like he can.";
    if (has("recovery", "health", "injury", "return", "休養", "健康", "傷", "復出", "暫別")) return `KP announced on 6 November 2026 that he was stepping away from basketball to prioritise his health. Today is Day ${recoveryDays()} of recovery. No return date has been confirmed.`;
    if (has("news", "latest", "新聞", "最新", "消息")) return "Open the News page for automatically updated KP headlines from major sports sources. Some headlines may describe trade rumours, so always check the source.";
    if (has("game", "play", "unicorn design", "遊戲", "下載")) return "Visit the Play page for the pixel shooting game, Quiz Battle, Build Your KP card and Design Your Unicorn souvenir maker.";
    if (has("position", "位置")) return "KP plays forward and center.";
    if (has("hello", "hi", "你好", "哈囉")) return "Hello! Ask me about KP's career, stats, teams, championship, recovery or latest news.";
    if (has("thank", "多謝", "謝謝")) return "You are welcome! Health first, KP. 🇱🇻";
    return "I can answer questions about KP's height, birthplace, draft, teams, stats, championship, nickname, recovery and latest news. Try one of the suggested questions below.";
  }

  const suggestions = ["How tall is KP?", "What are his stats?", "Which teams has he played for?", "How is his recovery going?", "Latest KP news"];
  suggestions.forEach((text) => {
    const chip = document.createElement("button");
    chip.type = "button"; chip.textContent = text;
    chip.addEventListener("click", () => { addMessage(text, true); addMessage(answer(text)); });
    chips.appendChild(chip);
  });

  addMessage("Hi! I am KP Bot. Ask me anything about Kristaps Porziņģis — it is free and works right here on the site.");
  button.addEventListener("click", () => {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) input.focus();
  });
  panel.querySelector(".kp-bot-head button").addEventListener("click", () => panel.classList.remove("open"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, true);
    input.value = "";
    setTimeout(() => addMessage(answer(text)), 250);
  });
})();


// Dark pixel mode, text size, mobile bottom navigation, video filters
(() => {
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem("kp-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  rootEl.dataset.theme = savedTheme || (prefersDark ? "dark" : "light");
  const savedText = localStorage.getItem("kp-text-size");
  if (savedText) rootEl.dataset.textSize = savedText;
  const navEl = document.querySelector("nav");
  if (navEl) {
    const themeButton = document.createElement("button");
    themeButton.type = "button";
    themeButton.className = "lang-toggle theme-toggle";
    const paintTheme = () => {
      themeButton.textContent = rootEl.dataset.theme === "dark" ? "☀" : "☾";
      themeButton.setAttribute("aria-label", rootEl.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    };
    themeButton.addEventListener("click", () => {
      rootEl.dataset.theme = rootEl.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("kp-theme", rootEl.dataset.theme);
      paintTheme();
    });
    paintTheme();
    navEl.appendChild(themeButton);
    const textButton = document.createElement("button");
    textButton.type = "button";
    textButton.className = "lang-toggle text-toggle";
    textButton.textContent = "A+";
    textButton.setAttribute("aria-label", "Toggle larger text");
    textButton.addEventListener("click", () => {
      const large = rootEl.dataset.textSize === "large";
      rootEl.dataset.textSize = large ? "" : "large";
      localStorage.setItem("kp-text-size", rootEl.dataset.textSize);
    });
    navEl.appendChild(textButton);
  }
  const bottomNav = document.createElement("nav");
  bottomNav.className = "mobile-bottom-nav";
  bottomNav.setAttribute("aria-label", "Mobile navigation");
  const page = location.pathname.split("/").pop() || "index.html";
  [["index.html","Home"],["stats.html","Stats"],["highlights.html","Videos"],["play.html","Play"],["news.html","News"]].forEach(([href,label]) => {
    const a = document.createElement("a");
    a.href = href; a.textContent = label;
    if (href === page) a.setAttribute("aria-current", "page");
    bottomNav.appendChild(a);
  });
  document.body.appendChild(bottomNav);
  document.querySelectorAll("[data-video-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-video-filter]").forEach((b) => b.classList.toggle("active", b === button));
      const filter = button.dataset.videoFilter;
      document.querySelectorAll(".video-card").forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.videoCategory !== filter;
      });
    });
  });
})();
