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
