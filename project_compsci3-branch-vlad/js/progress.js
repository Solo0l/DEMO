// progress data source
const graphData = window.CTP_GRAPH_DATA;
const graphNodes = graphData ? graphData.graphNodes : [];
const progressTopics = graphData ? graphData.progressTopics : [];

// dom mounts
const topicList = document.getElementById("topic-list");
const overallPercent = document.getElementById("overall-percent");
const overallFill = document.getElementById("overall-fill");
const topicsDone = document.getElementById("topics-done");
const badgesMount = document.getElementById("badges");

// guard for non-progress pages
if (!topicList || !overallPercent || !overallFill || !badgesMount || !graphData) {
  console.warn("Progress script skipped: missing mount points or data.");
} else {
  
  // load saved progress from localStorage
  const saved = JSON.parse(localStorage.getItem("ctp-progress") || "{}");
  const topicNodes = graphNodes.filter((n) => progressTopics.includes(n.id));

  // helper to recalculate and update stats
  function updateStats() {
    const completedCount = topicNodes.filter((n) => Boolean(saved[n.id])).length;
    const percent = Math.round((completedCount / topicNodes.length) * 100);
    overallPercent.textContent = percent + "%";
    overallFill.style.width = percent + "%";
    topicsDone.textContent = completedCount + " / " + topicNodes.length;
    return completedCount;
  }

  // helper to mark a topic row as done in the UI
  function markRowDone(row) {
    row.className = "topic-row is-done";
    row.querySelector(".topic-check").textContent = "\u2713";
    row.querySelector(".topic-tag").textContent = "Completed";
    var btn = row.querySelector(".topic-start-btn");
    if (btn) btn.remove();
  }

  // initial stats render
  var completedCount = updateStats();

  // render topic rows
  topicNodes.forEach((node) => {
    const done = Boolean(saved[node.id]);

    const row = document.createElement("div");
    row.className = "topic-row" + (done ? " is-done" : "");

    // check circle
    const check = document.createElement("span");
    check.className = "topic-check";
    check.textContent = done ? "\u2713" : "";

    // name
    const name = document.createElement("span");
    name.className = "topic-name";
    name.textContent = node.label;

    // status tag
    const tag = document.createElement("span");
    tag.className = "topic-tag";
    tag.textContent = done ? "Completed" : "Not started";

    row.appendChild(check);
    row.appendChild(name);
    row.appendChild(tag);

    // "Start" button for unstarted topics — marks as studied then navigates
    if (!done) {
      const startBtn = document.createElement("a");
      startBtn.className = "topic-start-btn";
      startBtn.href = "learn.html#" + node.id;
      startBtn.textContent = "Start";
      startBtn.addEventListener("click", function () {
        saved[node.id] = true;
        localStorage.setItem("ctp-progress", JSON.stringify(saved));
        markRowDone(row);
        completedCount = updateStats();
      });
      row.appendChild(startBtn);
    }

    topicList.appendChild(row);
  });

  // check if user has clicked a social link
  var hasContacted = localStorage.getItem("ctp-contacted") === "true";

  // check if user has tried both algorithm demos
  var triedMaze = localStorage.getItem("ctp-maze-tried") === "true";
  var triedSocks = localStorage.getItem("ctp-socks-tried") === "true";

  // badge definitions
  var badges = [
    {
      icon: "\uD83D\uDC63",
      title: "First Step",
      desc: "Explore your very first topic",
      colour: "cyan",
      unlocked: completedCount >= 1,
    },
    {
      icon: "\uD83D\uDD25",
      title: "On Fire",
      desc: "Maintain a 3-day learning streak",
      colour: "gold",
      unlocked: true,
    },
    {
      icon: "\uD83E\uDDE9",
      title: "Puzzle Solver",
      desc: "Complete 3 core topics",
      colour: "purple",
      unlocked: completedCount >= 3,
    },
    {
      icon: "\uD83C\uDF1F",
      title: "Deep Diver",
      desc: "Explore every topic in the graph",
      colour: "cyan",
      unlocked: completedCount >= 5,
    },
    {
      icon: "\uD83C\uDFC6",
      title: "Portal Master",
      desc: "Complete all topics and earn all badges",
      colour: "gold",
      unlocked: completedCount >= 5,
    },
    {
      icon: "\uD83D\uDE80",
      title: "Quick Learner",
      desc: "Complete 2 topics in one session",
      colour: "green",
      unlocked: completedCount >= 2,
    },
    {
      icon: "\uD83E\uDD1D",
      title: "Networker",
      desc: "Connect with a team member on social media",
      colour: "purple",
      unlocked: hasContacted,
    },
    {
      icon: "\uD83E\uDDEA",
      title: "Algorithm Explorer",
      desc: "Try out both the Maze and Sock Sorter demos",
      colour: "cyan",
      unlocked: triedMaze && triedSocks,
    },
  ];

  // render badges
  badges.forEach((b) => {
    const card = document.createElement("div");
    card.className = "badge-card " + (b.unlocked ? "is-unlocked" : "is-locked");
    card.dataset.colour = b.colour;

    // icon circle
    const icon = document.createElement("span");
    icon.className = "badge-icon";
    icon.textContent = b.icon;

    // title
    const title = document.createElement("span");
    title.className = "badge-title";
    title.textContent = b.title;

    // description
    const desc = document.createElement("span");
    desc.className = "badge-desc";
    desc.textContent = b.desc;

    card.appendChild(icon);
    card.appendChild(title);
    card.appendChild(desc);

    // unlocked label
    if (b.unlocked) {
      const label = document.createElement("span");
      label.className = "badge-label";
      label.textContent = "Unlocked";
      card.appendChild(label);
    }

    badgesMount.appendChild(card);
  });
}
