// leaderboard data
var players = [
  {
    name: "Ali",
    avatar: "A",
    topics: 5,
    badges: 6,
    streak: 7,
    title: "Portal Master",
    colour: "#50dc8c",
  },
  {
    name: "Vlad",
    avatar: "V",
    topics: 4,
    badges: 5,
    streak: 5,
    title: "Deep Diver",
    colour: "#2fd6ff",
  },
  {
    name: "Charles",
    avatar: "C",
    topics: 3,
    badges: 4,
    streak: 3,
    title: "Puzzle Solver",
    colour: "#b478ff",
  },
];

// scoring: topics worth 10 pts, badges worth 5 pts, streak days worth 2 pts
players.forEach(function (p) {
  p.score = p.topics * 10 + p.badges * 5 + p.streak * 2;
});

// sort by score descending
players.sort(function (a, b) { return b.score - a.score; });

// assign rank
players.forEach(function (p, i) { p.rank = i + 1; });

// max score for progress bars
var maxScore = players[0].score;

// --- podium ---
var podiumMount = document.getElementById("podium");
if (podiumMount) {
  // podium order: 2nd, 1st, 3rd
  var podiumOrder = [players[1], players[0], players[2]];
  var podiumHeights = ["140px", "180px", "110px"];
  var podiumClasses = ["lb-podium-silver", "lb-podium-gold", "lb-podium-bronze"];
  var medalIcons = ["\uD83E\uDD48", "\uD83E\uDD47", "\uD83E\uDD49"];

  podiumOrder.forEach(function (p, i) {
    if (!p) return;
    var col = document.createElement("div");
    col.className = "lb-podium-col " + podiumClasses[i];

    // avatar
    var avatar = document.createElement("div");
    avatar.className = "lb-podium-avatar";
    avatar.style.setProperty("--lb-colour", p.colour);
    avatar.textContent = p.avatar;

    // medal
    var medal = document.createElement("span");
    medal.className = "lb-podium-medal";
    medal.textContent = medalIcons[i];

    // name
    var name = document.createElement("span");
    name.className = "lb-podium-name";
    name.textContent = p.name;

    // score
    var score = document.createElement("span");
    score.className = "lb-podium-score";
    score.textContent = p.score + " pts";

    // title
    var titleEl = document.createElement("span");
    titleEl.className = "lb-podium-title";
    titleEl.textContent = p.title;

    // pedestal
    var pedestal = document.createElement("div");
    pedestal.className = "lb-pedestal";
    pedestal.style.height = podiumHeights[i];
    pedestal.textContent = p.rank;

    col.appendChild(avatar);
    col.appendChild(medal);
    col.appendChild(name);
    col.appendChild(score);
    col.appendChild(titleEl);
    col.appendChild(pedestal);
    podiumMount.appendChild(col);
  });
}

// --- table ---
var tableMount = document.getElementById("lb-table");
if (tableMount) {
  // header
  var headerRow = document.createElement("div");
  headerRow.className = "lb-row lb-row-header";
  ["Rank", "Player", "Topics", "Badges", "Streak", "Score"].forEach(function (h) {
    var cell = document.createElement("span");
    cell.className = "lb-cell";
    cell.textContent = h;
    headerRow.appendChild(cell);
  });
  tableMount.appendChild(headerRow);

  // player rows
  players.forEach(function (p) {
    var row = document.createElement("div");
    row.className = "lb-row";
    if (p.rank === 1) row.classList.add("lb-row-gold");

    // rank
    var rankCell = document.createElement("span");
    rankCell.className = "lb-cell lb-rank";
    rankCell.textContent = "#" + p.rank;

    // player
    var playerCell = document.createElement("span");
    playerCell.className = "lb-cell lb-player";
    var av = document.createElement("span");
    av.className = "lb-mini-avatar";
    av.style.setProperty("--lb-colour", p.colour);
    av.textContent = p.avatar;
    playerCell.appendChild(av);
    var nm = document.createElement("span");
    nm.textContent = p.name;
    playerCell.appendChild(nm);

    // topics
    var topicCell = document.createElement("span");
    topicCell.className = "lb-cell";
    topicCell.textContent = p.topics + " / 6";

    // badges
    var badgeCell = document.createElement("span");
    badgeCell.className = "lb-cell";
    badgeCell.textContent = p.badges + " / 7";

    // streak
    var streakCell = document.createElement("span");
    streakCell.className = "lb-cell";
    streakCell.textContent = p.streak + " days";

    // score
    var scoreCell = document.createElement("span");
    scoreCell.className = "lb-cell lb-score-cell";
    scoreCell.textContent = p.score;

    row.appendChild(rankCell);
    row.appendChild(playerCell);
    row.appendChild(topicCell);
    row.appendChild(badgeCell);
    row.appendChild(streakCell);
    row.appendChild(scoreCell);
    tableMount.appendChild(row);
  });
}

// --- stats breakdown ---
var statsMount = document.getElementById("lb-stats");
if (statsMount) {
  players.forEach(function (p) {
    var card = document.createElement("div");
    card.className = "lb-stat-card";
    card.style.setProperty("--lb-colour", p.colour);

    // header with avatar + name
    var cardHeader = document.createElement("div");
    cardHeader.className = "lb-stat-header";
    var av = document.createElement("span");
    av.className = "lb-stat-avatar";
    av.textContent = p.avatar;
    var nm = document.createElement("span");
    nm.className = "lb-stat-name";
    nm.textContent = p.name;
    cardHeader.appendChild(av);
    cardHeader.appendChild(nm);
    card.appendChild(cardHeader);

    // stat bars
    var stats = [
      { label: "Topics", value: p.topics, max: 6 },
      { label: "Badges", value: p.badges, max: 7 },
      { label: "Streak", value: p.streak, max: 7 },
      { label: "Score", value: p.score, max: maxScore },
    ];

    stats.forEach(function (s) {
      var statRow = document.createElement("div");
      statRow.className = "lb-bar-row";

      var labelEl = document.createElement("span");
      labelEl.className = "lb-bar-label";
      labelEl.textContent = s.label;

      var barWrap = document.createElement("div");
      barWrap.className = "lb-bar-track";

      var barFill = document.createElement("div");
      barFill.className = "lb-bar-fill";
      var pct = Math.round((s.value / s.max) * 100);
      barFill.style.width = pct + "%";

      var valEl = document.createElement("span");
      valEl.className = "lb-bar-value";
      valEl.textContent = s.value;

      barWrap.appendChild(barFill);
      statRow.appendChild(labelEl);
      statRow.appendChild(barWrap);
      statRow.appendChild(valEl);
      card.appendChild(statRow);
    });

    statsMount.appendChild(card);
  });
}
