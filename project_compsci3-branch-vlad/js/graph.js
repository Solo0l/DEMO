// graph data source
const graphData = window.CTP_GRAPH_DATA;
const graphEdges = graphData ? graphData.graphEdges : [];
const graphNodes = graphData ? graphData.graphNodes : [];
const progressTopics = graphData ? graphData.progressTopics : [];

// dom references
const viewport = document.getElementById("graph-viewport");
const canvas = document.getElementById("graph-canvas");
const graphLines = document.getElementById("graph-lines");
const graphNodesLayer = document.getElementById("graph-nodes");
const detailPanel = document.getElementById("detail-panel");
const closeDetail = document.getElementById("close-detail");
const detailTitle = document.getElementById("detail-title");
const detailDefinition = document.getElementById("detail-definition");
const detailExplanation = document.getElementById("detail-explanation");
const detailExample = document.getElementById("detail-example");
const detailRelated = document.getElementById("detail-related");
const syllabusTree = document.getElementById("syllabus-tree");
const detailDemo = document.getElementById("detail-demo");

// guard for non-learn pages
if (!viewport || !canvas || !graphLines || !graphNodesLayer || !graphData) {
  console.warn("Graph script skipped: missing mount points or data.");
} else {
  // canvas size
  const CW = graphData.canvasWidth || 1200;
  const CH = graphData.canvasHeight || 800;

  canvas.style.width = CW + "px";
  canvas.style.height = CH + "px";
  graphLines.setAttribute("viewBox", `0 0 ${CW} ${CH}`);

  // lookup map
  const nodeMap = new Map(graphNodes.map((n) => [n.id, n]));
  let activeNodeId = "computational-thinking";

  // --- pan and zoom ---
  let scale = 1;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let hasDragged = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let panStartX = 0;
  let panStartY = 0;

  const MIN_SCALE = 0.5;
  const MAX_SCALE = 1.8;

  function applyTransform() {
    canvas.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  }

  // center a node in the viewport
  function centerOn(nodeId, animate) {
    const node = nodeMap.get(nodeId);
    if (!node) return;
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    panX = vw / 2 - node.x * scale;
    panY = vh / 2 - node.y * scale;

    if (animate) {
      canvas.style.transition = "transform 360ms ease-in-out";
      applyTransform();
      setTimeout(() => { canvas.style.transition = "none"; }, 380);
    } else {
      applyTransform();
    }
  }

  // mouse drag — skip when clicking inside floating panels
  viewport.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    if (e.target.closest(".float-panel")) return;
    isDragging = true;
    hasDragged = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    panStartX = panX;
    panStartY = panY;
    viewport.style.cursor = "grabbing";
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) hasDragged = true;
    panX = panStartX + dx;
    panY = panStartY + dy;
    applyTransform();
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
    viewport.style.cursor = "grab";
  });

  // stop scroll events inside floating panels from reaching the viewport
  document.querySelectorAll(".float-panel").forEach((panel) => {
    panel.addEventListener("wheel", (e) => { e.stopPropagation(); }, { passive: true });
  });

  // gentle scroll zoom
  viewport.addEventListener("wheel", (e) => {
    e.preventDefault();
    const rect = viewport.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const oldScale = scale;
    const delta = e.deltaY > 0 ? 0.95 : 1.05;
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * delta));

    panX = mx - (mx - panX) * (scale / oldScale);
    panY = my - (my - panY) * (scale / oldScale);
    applyTransform();
  }, { passive: false });

  // --- build tree sidebar ---
  buildTree();

  // --- ambient particles ---
  createParticles(14);

  // --- render nodes ---
  graphNodes.forEach((node, i) => {
    const btn = document.createElement("button");
    btn.className = `graph-node level-${node.level}`;
    btn.dataset.nodeId = node.id;
    btn.style.left = node.x + "px";
    btn.style.top = node.y + "px";
    btn.style.setProperty("--order", String(i));
    btn.textContent = node.label;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      // ignore if user was dragging
      if (hasDragged) return;
      selectNode(node.id);
    });
    graphNodesLayer.appendChild(btn);
  });

  // --- render edges ---
  graphEdges.forEach(([fromId, toId], i) => {
    const from = nodeMap.get(fromId);
    const to = nodeMap.get(toId);
    if (!from || !to) return;

    const base = document.createElementNS("http://www.w3.org/2000/svg", "line");
    base.setAttribute("x1", from.x);
    base.setAttribute("y1", from.y);
    base.setAttribute("x2", to.x);
    base.setAttribute("y2", to.y);
    base.setAttribute("class", "graph-edge");

    const flow = document.createElementNS("http://www.w3.org/2000/svg", "line");
    flow.setAttribute("x1", from.x);
    flow.setAttribute("y1", from.y);
    flow.setAttribute("x2", to.x);
    flow.setAttribute("y2", to.y);
    flow.setAttribute("class", "graph-edge-flow");
    flow.style.animationDelay = `${i * 100}ms`;

    graphLines.appendChild(base);
    graphLines.appendChild(flow);
  });

  // close detail panel
  closeDetail.addEventListener("click", () => {
    detailPanel.classList.remove("is-open");
  });

  // related node clicks
  detailRelated.addEventListener("click", (e) => {
    if (!(e.target instanceof HTMLButtonElement)) return;
    const id = e.target.dataset.related;
    if (id && nodeMap.has(id)) selectNode(id);
  });

  // --- core selection ---
  function selectNode(nodeId) {
    activeNodeId = nodeId;
    paintActive();
    showDetail(nodeId);
    markProgress(nodeId);
    centerOn(nodeId, true);
  }

  function paintActive() {
    graphNodesLayer.querySelectorAll(".graph-node").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.nodeId === activeNodeId);
    });
    document.querySelectorAll(".tree-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.nodeTarget === activeNodeId);
    });
  }

  function showDetail(nodeId) {
    const node = nodeMap.get(nodeId);
    if (!node) return;

    detailTitle.textContent = node.title;
    detailDefinition.textContent = node.definition;
    detailExplanation.textContent = node.explanation;
    detailExample.textContent = node.example;
    detailRelated.innerHTML = "";

    node.related.forEach((rid) => {
      const rel = nodeMap.get(rid);
      if (!rel) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.related = rel.id;
      btn.textContent = rel.label;
      detailRelated.appendChild(btn);
    });

    // show interactive demo if available
    detailDemo.innerHTML = "";
    if (nodeId === "mazes-and-primitives") buildMazeDemo();
    if (nodeId === "loops-and-generalisation") buildSockDemo();
    if (nodeId === "pseudocode-and-flowcharts") buildFlowchartDemo();

    detailPanel.classList.add("is-open");
  }

  function markProgress(nodeId) {
    if (!progressTopics.includes(nodeId)) return;
    const saved = JSON.parse(localStorage.getItem("ctp-progress") || "{}");
    saved[nodeId] = true;
    localStorage.setItem("ctp-progress", JSON.stringify(saved));
  }

  // --- tree builder ---
  function buildTree() {
    if (!syllabusTree) return;

    const children = new Map();
    graphNodes.forEach((node) => {
      const pid = node.parent || "__root__";
      if (!children.has(pid)) children.set(pid, []);
      children.get(pid).push(node);
    });

    function renderBranch(parentId) {
      const kids = children.get(parentId);
      if (!kids || !kids.length) return null;

      const ul = document.createElement("ul");
      ul.className = "tree-list";

      kids.forEach((node) => {
        const li = document.createElement("li");
        li.className = "tree-item";
        const hasKids = children.has(node.id);

        if (hasKids) {
          const arrow = document.createElement("span");
          arrow.className = "tree-arrow is-open";
          arrow.addEventListener("click", () => {
            const nested = li.querySelector(":scope > .tree-list");
            if (!nested) return;
            const collapsed = nested.classList.toggle("is-collapsed");
            arrow.classList.toggle("is-open", !collapsed);
          });
          li.appendChild(arrow);
        } else {
          const spacer = document.createElement("span");
          spacer.className = "tree-spacer";
          li.appendChild(spacer);
        }

        const btn = document.createElement("button");
        btn.className = "tree-btn";
        btn.dataset.nodeTarget = node.id;
        btn.textContent = node.label;
        if (node.id === activeNodeId) btn.classList.add("is-active");
        btn.addEventListener("click", () => selectNode(node.id));
        li.appendChild(btn);

        if (hasKids) {
          const nested = renderBranch(node.id);
          if (nested) li.appendChild(nested);
        }

        ul.appendChild(li);
      });

      return ul;
    }

    const tree = renderBranch("__root__");
    if (tree) syllabusTree.appendChild(tree);
  }

  // --- particles ---
  function createParticles(count) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "graph-particle";
      p.style.left = Math.random() * CW + "px";
      p.style.top = Math.random() * CH + "px";
      p.style.setProperty("--duration", `${5 + Math.random() * 4}s`);
      p.style.setProperty("--delay", `${Math.random() * 2}s`);
      canvas.appendChild(p);
    }
  }

  // --- maze demo ---
  function buildMazeDemo() {
    // zigzag maze with a vertical shortcut at column 3
    // left-hand rule must zigzag every row (~50 steps)
    // dfs finds the column 3 shortcut quickly (~22 steps)
    var maze = [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,0,1,1,1,1,1,1,1,1,1,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,1,0,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,0,1,1,1,1,1,1,1,1,1,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    ];

    var rows = maze.length;
    var cols = maze[0].length;
    var startR = 1, startC = 0;
    var endR = 7, endC = 14;
    var animTimer = null;
    var stepCount = 0;

    // build dom
    var wrap = document.createElement("div");
    wrap.className = "maze-demo";

    var header = document.createElement("div");
    header.className = "maze-demo-header";

    var title = document.createElement("span");
    title.className = "maze-demo-title";
    title.textContent = "Maze Solver";

    var label = document.createElement("span");
    label.className = "maze-demo-label";
    label.textContent = "Pick an algorithm";

    header.appendChild(title);
    header.appendChild(label);

    // step counter
    var counter = document.createElement("div");
    counter.className = "maze-counter";
    counter.textContent = "Steps: 0";

    var grid = document.createElement("div");
    grid.className = "maze-grid";
    grid.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";

    var cells = [];
    for (var r = 0; r < rows; r++) {
      cells[r] = [];
      for (var c = 0; c < cols; c++) {
        var cell = document.createElement("div");
        cell.className = "maze-cell " + (maze[r][c] === 1 ? "wall" : "path");
        if (r === startR && c === startC) cell.className = "maze-cell start";
        if (r === endR && c === endC) cell.className = "maze-cell end";
        grid.appendChild(cell);
        cells[r][c] = cell;
      }
    }

    var controls = document.createElement("div");
    controls.className = "maze-controls";

    var btnLH = document.createElement("button");
    btnLH.className = "maze-btn";
    btnLH.textContent = "Left-Hand Rule";
    btnLH.addEventListener("click", function() { runAlgo("left-hand"); });

    var btnDFS = document.createElement("button");
    btnDFS.className = "maze-btn";
    btnDFS.textContent = "DFS";
    btnDFS.addEventListener("click", function() { runAlgo("dfs"); });

    var btnReset = document.createElement("button");
    btnReset.className = "maze-btn";
    btnReset.textContent = "Reset";
    btnReset.addEventListener("click", resetMaze);

    controls.appendChild(btnLH);
    controls.appendChild(btnDFS);
    controls.appendChild(btnReset);

    wrap.appendChild(header);
    wrap.appendChild(counter);
    wrap.appendChild(grid);
    wrap.appendChild(controls);
    detailDemo.appendChild(wrap);

    // reset
    function resetMaze() {
      if (animTimer) clearTimeout(animTimer);
      stepCount = 0;
      counter.textContent = "Steps: 0";
      counter.classList.remove("maze-counter-done");
      btnLH.classList.remove("is-active");
      btnDFS.classList.remove("is-active");
      label.textContent = "Pick an algorithm";
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var cls = "maze-cell " + (maze[r][c] === 1 ? "wall" : "path");
          if (r === startR && c === startC) cls = "maze-cell start";
          if (r === endR && c === endC) cls = "maze-cell end";
          cells[r][c].className = cls;
        }
      }
    }

    // run algorithm
    function runAlgo(type) {
      resetMaze();
      localStorage.setItem("ctp-maze-tried", "true");
      var result;
      if (type === "left-hand") {
        btnLH.classList.add("is-active");
        label.textContent = "Left-Hand Rule";
        result = leftHandRule();
      } else {
        btnDFS.classList.add("is-active");
        label.textContent = "Depth-First Search";
        result = dfs();
      }
      animateSteps(result.steps, result.totalExplored);
    }

    // animate with live step counter
    function animateSteps(steps, totalExplored) {
      var i = 0;
      stepCount = 0;
      function tick() {
        if (i >= steps.length) {
          counter.textContent = "Done - " + totalExplored + " cells explored";
          counter.classList.add("maze-counter-done");
          return;
        }
        var s = steps[i];
        var cell = cells[s.r][s.c];
        if (s.type === "visit") cell.className = "maze-cell visited";
        if (s.type === "active") {
          cell.className = "maze-cell active";
          stepCount++;
          counter.textContent = "Steps: " + stepCount;
        }
        if (s.type === "solution") cell.className = "maze-cell solution";
        if (s.r === startR && s.c === startC) cell.className = "maze-cell start";
        if (s.r === endR && s.c === endC && s.type === "solution") cell.className = "maze-cell solution";
        i++;
        animTimer = setTimeout(tick, 50);
      }
      tick();
    }

    // left-hand rule: follow the left wall
    function leftHandRule() {
      var steps = [];
      // 0=up, 1=right, 2=down, 3=left
      var dr = [-1, 0, 1, 0];
      var dc = [0, 1, 0, -1];
      var r = startR, c = startC, dir = 1;
      var explored = 0;

      for (var iter = 0; iter < 600; iter++) {
        steps.push({ r: r, c: c, type: "active" });
        explored++;
        if (r === endR && c === endC) break;

        // priority: left, forward, right, back
        var tryOrder = [(dir + 3) % 4, dir, (dir + 1) % 4, (dir + 2) % 4];
        var moved = false;
        for (var t = 0; t < tryOrder.length; t++) {
          var d = tryOrder[t];
          var nr = r + dr[d], nc = c + dc[d];
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && maze[nr][nc] === 0) {
            steps.push({ r: r, c: c, type: "visit" });
            r = nr; c = nc; dir = d;
            moved = true;
            break;
          }
        }
        if (!moved) break;
      }
      return { steps: steps, totalExplored: explored };
    }

    // dfs: systematic search with backtracking
    function dfs() {
      var steps = [];
      var visited = [];
      for (var r = 0; r < rows; r++) {
        visited[r] = [];
        for (var c = 0; c < cols; c++) visited[r][c] = false;
      }

      var stack = [{ r: startR, c: startC, path: [{ r: startR, c: startC }] }];
      visited[startR][startC] = true;
      // push order: up, left, right, down — stack pops down first (toward exit)
      var dr = [-1, 0, 0, 1];
      var dc = [0, -1, 1, 0];
      var solutionPath = null;
      var explored = 0;

      while (stack.length > 0) {
        var cur = stack.pop();
        steps.push({ r: cur.r, c: cur.c, type: "active" });
        explored++;

        if (cur.r === endR && cur.c === endC) {
          solutionPath = cur.path;
          break;
        }
        steps.push({ r: cur.r, c: cur.c, type: "visit" });

        for (var d = 0; d < 4; d++) {
          var nr = cur.r + dr[d], nc = cur.c + dc[d];
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && maze[nr][nc] === 0 && !visited[nr][nc]) {
            visited[nr][nc] = true;
            stack.push({ r: nr, c: nc, path: cur.path.concat({ r: nr, c: nc }) });
          }
        }
      }

      if (solutionPath) {
        for (var i = 0; i < solutionPath.length; i++) {
          steps.push({ r: solutionPath[i].r, c: solutionPath[i].c, type: "solution" });
        }
      }
      return { steps: steps, totalExplored: explored };
    }
  }

  // --- sock sorting demo ---
  function buildSockDemo() {
    // sock types — each has a unique colour + SVG pattern
    var SOCK_TYPES = [
      { colour: "#e74c3c", pattern: "stripes" },
      { colour: "#3498db", pattern: "dots" },
      { colour: "#2ecc71", pattern: "zigzag" },
      { colour: "#f1c40f", pattern: "solid" },
      { colour: "#9b59b6", pattern: "diamonds" },
      { colour: "#e67e22", pattern: "rings" },
    ];

    // build SVG sock with pattern
    function sockSVG(colour, pattern) {
      var patternDef = "";
      var patternFill = "";
      var pid = "p-" + pattern + "-" + colour.replace("#", "");

      if (pattern === "stripes") {
        patternDef = '<pattern id="' + pid + '" width="6" height="6" patternUnits="userSpaceOnUse">' +
          '<rect width="6" height="6" fill="' + colour + '"/>' +
          '<line x1="0" y1="3" x2="6" y2="3" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>' +
          '</pattern>';
        patternFill = 'url(#' + pid + ')';
      } else if (pattern === "dots") {
        patternDef = '<pattern id="' + pid + '" width="8" height="8" patternUnits="userSpaceOnUse">' +
          '<rect width="8" height="8" fill="' + colour + '"/>' +
          '<circle cx="4" cy="4" r="1.5" fill="rgba(255,255,255,0.4)"/>' +
          '</pattern>';
        patternFill = 'url(#' + pid + ')';
      } else if (pattern === "zigzag") {
        patternDef = '<pattern id="' + pid + '" width="8" height="6" patternUnits="userSpaceOnUse">' +
          '<rect width="8" height="6" fill="' + colour + '"/>' +
          '<polyline points="0,5 4,1 8,5" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>' +
          '</pattern>';
        patternFill = 'url(#' + pid + ')';
      } else if (pattern === "diamonds") {
        patternDef = '<pattern id="' + pid + '" width="8" height="8" patternUnits="userSpaceOnUse">' +
          '<rect width="8" height="8" fill="' + colour + '"/>' +
          '<polygon points="4,0 8,4 4,8 0,4" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>' +
          '</pattern>';
        patternFill = 'url(#' + pid + ')';
      } else if (pattern === "rings") {
        patternDef = '<pattern id="' + pid + '" width="8" height="8" patternUnits="userSpaceOnUse">' +
          '<rect width="8" height="8" fill="' + colour + '"/>' +
          '<circle cx="4" cy="4" r="2.5" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>' +
          '</pattern>';
        patternFill = 'url(#' + pid + ')';
      } else {
        patternDef = "";
        patternFill = colour;
      }

      return '<svg viewBox="0 0 28 36" width="28" height="36" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' + patternDef + '</defs>' +
        // sock leg
        '<rect x="6" y="0" width="16" height="22" rx="4" fill="' + patternFill + '" stroke="rgba(255,255,255,0.15)" stroke-width="0.5"/>' +
        // sock cuff (top band)
        '<rect x="6" y="0" width="16" height="5" rx="3" fill="' + patternFill + '" stroke="rgba(255,255,255,0.25)" stroke-width="0.5"/>' +
        '<rect x="7" y="1" width="14" height="3" rx="2" fill="rgba(255,255,255,0.12)"/>' +
        // sock foot
        '<path d="M6 22 L6 28 Q6 34 12 35 L20 35 Q26 34 26 28 L22 22 Z" fill="' + patternFill + '" stroke="rgba(255,255,255,0.15)" stroke-width="0.5"/>' +
        // toe highlight
        '<ellipse cx="18" cy="32" rx="5" ry="2.5" fill="rgba(255,255,255,0.08)"/>' +
        '</svg>';
    }

    // build a shuffled pile: 2 of each type
    var pile = [];
    SOCK_TYPES.forEach(function (t, i) {
      pile.push({ type: i, colour: t.colour, pattern: t.pattern });
      pile.push({ type: i, colour: t.colour, pattern: t.pattern });
    });
    var originalPile = pile.slice();

    function shuffle(arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return arr;
    }
    shuffle(pile);

    var animTimer = null;
    var stepCount = 0;

    // build dom
    var wrap = document.createElement("div");
    wrap.className = "maze-demo";

    var header = document.createElement("div");
    header.className = "maze-demo-header";

    var title = document.createElement("span");
    title.className = "maze-demo-title";
    title.textContent = "Sock Sorter";

    var label = document.createElement("span");
    label.className = "maze-demo-label";
    label.textContent = "Pick an algorithm";

    header.appendChild(title);
    header.appendChild(label);

    // step counter
    var counter = document.createElement("div");
    counter.className = "maze-counter";
    counter.textContent = "Comparisons: 0";

    // sock grid — the pile
    var grid = document.createElement("div");
    grid.className = "sock-grid";

    var sockEls = [];
    function renderPile() {
      grid.innerHTML = "";
      sockEls = [];
      pile.forEach(function (sock) {
        var el = document.createElement("div");
        el.className = "sock-item";
        el.innerHTML = sockSVG(sock.colour, sock.pattern);
        el.style.setProperty("--sock-colour", sock.colour);
        el.dataset.type = sock.type;
        grid.appendChild(el);
        sockEls.push(el);
      });
    }
    renderPile();

    // paired output area
    var pairedLabel = document.createElement("div");
    pairedLabel.className = "sock-paired-label";
    pairedLabel.textContent = "Paired:";

    var pairedGrid = document.createElement("div");
    pairedGrid.className = "sock-paired-grid";

    // controls
    var controls = document.createElement("div");
    controls.className = "maze-controls";

    var btnNaive = document.createElement("button");
    btnNaive.className = "maze-btn";
    btnNaive.textContent = "Naive Search";
    btnNaive.addEventListener("click", function () { runAlgo("naive"); });

    var btnBucket = document.createElement("button");
    btnBucket.className = "maze-btn";
    btnBucket.textContent = "Bucket Sort";
    btnBucket.addEventListener("click", function () { runAlgo("bucket"); });

    var btnReset = document.createElement("button");
    btnReset.className = "maze-btn";
    btnReset.textContent = "Reset";
    btnReset.addEventListener("click", resetSocks);

    controls.appendChild(btnNaive);
    controls.appendChild(btnBucket);
    controls.appendChild(btnReset);

    wrap.appendChild(header);
    wrap.appendChild(counter);
    wrap.appendChild(grid);
    wrap.appendChild(pairedLabel);
    wrap.appendChild(pairedGrid);
    wrap.appendChild(controls);
    detailDemo.appendChild(wrap);

    // clear animation state without reshuffling
    function clearState() {
      if (animTimer) clearTimeout(animTimer);
      stepCount = 0;
      counter.textContent = "Comparisons: 0";
      counter.classList.remove("maze-counter-done");
      btnNaive.classList.remove("is-active");
      btnBucket.classList.remove("is-active");
      label.textContent = "Pick an algorithm";
      pairedGrid.innerHTML = "";
      sockEls.forEach(function (el) {
        el.classList.remove("sock-highlight", "sock-compare", "sock-matched");
      });
    }

    // reset — reshuffle and re-render
    function resetSocks() {
      clearState();
      pile = originalPile.slice();
      shuffle(pile);
      renderPile();
    }

    // run
    function runAlgo(type) {
      clearState();
      localStorage.setItem("ctp-socks-tried", "true");
      var steps;
      if (type === "naive") {
        btnNaive.classList.add("is-active");
        label.textContent = "Naive Search - O(n\u00B2)";
        steps = naiveSearch();
      } else {
        btnBucket.classList.add("is-active");
        label.textContent = "Bucket Sort - O(n)";
        steps = bucketSort();
      }
      animateSteps(steps);
    }

    // animate
    function animateSteps(steps) {
      var i = 0;
      stepCount = 0;
      function tick() {
        // clear previous highlights
        sockEls.forEach(function (el) {
          el.classList.remove("sock-highlight", "sock-compare", "sock-matched");
        });

        if (i >= steps.length) {
          counter.textContent = "Done - " + stepCount + " comparisons";
          counter.classList.add("maze-counter-done");
          return;
        }

        var s = steps[i];

        if (s.action === "pick") {
          if (sockEls[s.idx]) sockEls[s.idx].classList.add("sock-highlight");
        } else if (s.action === "compare") {
          stepCount++;
          counter.textContent = "Comparisons: " + stepCount;
          if (sockEls[s.a]) sockEls[s.a].classList.add("sock-highlight");
          if (sockEls[s.b]) sockEls[s.b].classList.add("sock-compare");
        } else if (s.action === "match") {
          if (sockEls[s.a]) sockEls[s.a].classList.add("sock-matched");
          if (sockEls[s.b]) sockEls[s.b].classList.add("sock-matched");
          // add pair to paired area
          var pair = document.createElement("div");
          pair.className = "sock-pair";
          pair.style.setProperty("--sock-colour", pile[s.a].colour);
          pair.innerHTML =
            '<span class="sock-pair-item">' + sockSVG(pile[s.a].colour, pile[s.a].pattern) + '</span>' +
            '<span class="sock-pair-item">' + sockSVG(pile[s.a].colour, pile[s.a].pattern) + '</span>';
          pairedGrid.appendChild(pair);
        } else if (s.action === "bucket") {
          if (sockEls[s.idx]) sockEls[s.idx].classList.add("sock-highlight");
        } else if (s.action === "bucket-match") {
          if (sockEls[s.a]) sockEls[s.a].classList.add("sock-matched");
          if (sockEls[s.b]) sockEls[s.b].classList.add("sock-matched");
          var pair2 = document.createElement("div");
          pair2.className = "sock-pair";
          pair2.style.setProperty("--sock-colour", pile[s.a].colour);
          pair2.innerHTML =
            '<span class="sock-pair-item">' + sockSVG(pile[s.a].colour, pile[s.a].pattern) + '</span>' +
            '<span class="sock-pair-item">' + sockSVG(pile[s.a].colour, pile[s.a].pattern) + '</span>';
          pairedGrid.appendChild(pair2);
        }

        i++;
        animTimer = setTimeout(tick, 400);
      }
      tick();
    }

    // naive: pick each sock, scan rest for match — O(n²)
    function naiveSearch() {
      var steps = [];
      var used = [];
      for (var x = 0; x < pile.length; x++) used[x] = false;

      for (var i = 0; i < pile.length; i++) {
        if (used[i]) continue;
        steps.push({ action: "pick", idx: i });
        for (var j = i + 1; j < pile.length; j++) {
          if (used[j]) continue;
          steps.push({ action: "compare", a: i, b: j });
          if (pile[i].type === pile[j].type) {
            steps.push({ action: "match", a: i, b: j });
            used[i] = true;
            used[j] = true;
            break;
          }
        }
      }
      return steps;
    }

    // bucket: group by colour, instant pair when second arrives — O(n)
    function bucketSort() {
      var steps = [];
      var buckets = {};

      for (var i = 0; i < pile.length; i++) {
        steps.push({ action: "bucket", idx: i });
        var t = pile[i].type;
        if (buckets[t] !== undefined) {
          steps.push({ action: "compare", a: buckets[t], b: i });
          steps.push({ action: "bucket-match", a: buckets[t], b: i });
          delete buckets[t];
        } else {
          buckets[t] = i;
        }
      }
      return steps;
    }
  }

  // --- flowchart builder demo ---
  function buildFlowchartDemo() {
    // block palette types
    var BLOCK_TYPES = [
      { type: "start", label: "Start", shape: "pill", colour: "#2ecc71" },
      { type: "process", label: "Process", shape: "rect", colour: "#3498db" },
      { type: "decision", label: "Decision", shape: "diamond", colour: "#f1c40f" },
      { type: "end", label: "End", shape: "pill", colour: "#e74c3c" },
    ];

    var blocks = [];
    var connections = [];
    var nextId = 1;
    var connectMode = false;
    var connectFrom = null;
    var dragBlock = null;
    var dragOffsetX = 0;
    var dragOffsetY = 0;
    var dragHasMoved = false;
    var runTimer = null;
    var isExpanded = false;
    var selectedConn = null;

    // select/deselect a connection, Delete/Backspace removes it
    function selectConnection(idx) {
      selectedConn = selectedConn === idx ? null : idx;
      drawConnections();
    }

    function handleKey(e) {
      if (selectedConn === null) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        connections.splice(selectedConn, 1);
        selectedConn = null;
        drawConnections();
      } else if (e.key === "Escape") {
        selectedConn = null;
        drawConnections();
      }
    }
    window.addEventListener("keydown", handleKey);

    // build dom
    var wrap = document.createElement("div");
    wrap.className = "maze-demo fc-demo";

    // fullscreen overlay
    var overlay = document.createElement("div");
    overlay.className = "fc-overlay";
    document.body.appendChild(overlay);

    var header = document.createElement("div");
    header.className = "maze-demo-header";

    var title = document.createElement("span");
    title.className = "maze-demo-title";
    title.textContent = "Flowchart Builder";

    var headerRight = document.createElement("div");
    headerRight.className = "fc-header-right";

    var statusLabel = document.createElement("span");
    statusLabel.className = "maze-demo-label";
    statusLabel.textContent = "Add blocks to start";

    var btnExpand = document.createElement("button");
    btnExpand.className = "fc-expand-btn";
    btnExpand.innerHTML = "&#x26F6;";
    btnExpand.title = "Expand";
    btnExpand.addEventListener("click", toggleExpand);

    headerRight.appendChild(statusLabel);
    headerRight.appendChild(btnExpand);
    header.appendChild(title);
    header.appendChild(headerRight);

    // palette
    var palette = document.createElement("div");
    palette.className = "fc-palette";

    BLOCK_TYPES.forEach(function (bt) {
      var btn = document.createElement("button");
      btn.className = "fc-palette-btn";
      btn.style.setProperty("--fc-colour", bt.colour);
      btn.textContent = bt.label;
      btn.addEventListener("click", function () {
        addBlock(bt);
      });
      palette.appendChild(btn);
    });

    // canvas area
    var canvas = document.createElement("div");
    canvas.className = "fc-canvas";

    var svgLayer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgLayer.setAttribute("class", "fc-svg");
    svgLayer.setAttribute("width", "100%");
    svgLayer.setAttribute("height", "100%");
    canvas.appendChild(svgLayer);

    // click empty canvas to deselect connection
    canvas.addEventListener("click", function (e) {
      if (e.target === canvas || e.target === svgLayer) {
        if (selectedConn !== null) {
          selectedConn = null;
          drawConnections();
        }
      }
    });

    // controls
    var controls = document.createElement("div");
    controls.className = "maze-controls";

    var btnConnect = document.createElement("button");
    btnConnect.className = "maze-btn";
    btnConnect.textContent = "Connect";
    btnConnect.addEventListener("click", function () {
      connectMode = !connectMode;
      connectFrom = null;
      btnConnect.classList.toggle("is-active", connectMode);
      statusLabel.textContent = connectMode ? "Click two blocks to connect" : "Add blocks to start";
      canvas.classList.toggle("fc-canvas-connect", connectMode);
      // clear selection highlight
      canvas.querySelectorAll(".fc-block").forEach(function (el) {
        el.classList.remove("fc-connect-source");
      });
    });

    var btnRun = document.createElement("button");
    btnRun.className = "maze-btn";
    btnRun.textContent = "Run";
    btnRun.addEventListener("click", runFlowchart);

    var btnClear = document.createElement("button");
    btnClear.className = "maze-btn";
    btnClear.textContent = "Clear";
    btnClear.addEventListener("click", clearAll);

    controls.appendChild(btnConnect);
    controls.appendChild(btnRun);
    controls.appendChild(btnClear);

    wrap.appendChild(header);
    wrap.appendChild(palette);
    wrap.appendChild(canvas);
    wrap.appendChild(controls);
    detailDemo.appendChild(wrap);

    // --- expand / collapse ---
    function toggleExpand() {
      isExpanded = !isExpanded;
      if (isExpanded) {
        overlay.classList.add("is-open");
        wrap.classList.add("fc-expanded");
        overlay.appendChild(wrap);
        btnExpand.innerHTML = "&#10005;";
        btnExpand.title = "Close";
      } else {
        overlay.classList.remove("is-open");
        wrap.classList.remove("fc-expanded");
        detailDemo.appendChild(wrap);
        btnExpand.innerHTML = "&#x26F6;";
        btnExpand.title = "Expand";
      }
      // redraw connections after layout change
      setTimeout(drawConnections, 50);
    }

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay && isExpanded) toggleExpand();
    });

    // --- block management ---
    function addBlock(bt) {
      var id = nextId++;
      var cw = canvas.offsetWidth || 260;
      var ch = canvas.offsetHeight || 220;
      var x = 20 + Math.random() * (cw - 100);
      var y = 20 + (blocks.length * 55) % (ch - 60);
      var block = {
        id: id,
        type: bt.type,
        label: bt.label,
        colour: bt.colour,
        shape: bt.shape,
        x: x,
        y: y,
        el: null,
        labelEl: null,
      };

      // create DOM element
      var el = document.createElement("div");
      el.className = "fc-block fc-shape-" + bt.shape;
      el.style.setProperty("--fc-colour", bt.colour);
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.dataset.blockId = id;

      // editable label
      var labelEl = document.createElement("span");
      labelEl.className = "fc-block-label";
      labelEl.textContent = bt.label;
      labelEl.contentEditable = true;
      labelEl.spellcheck = false;
      labelEl.addEventListener("focus", function (e) { e.stopPropagation(); });
      labelEl.addEventListener("mousedown", function (e) { e.stopPropagation(); });
      labelEl.addEventListener("input", function () {
        block.label = labelEl.textContent;
      });
      el.appendChild(labelEl);

      // delete button
      var delBtn = document.createElement("span");
      delBtn.className = "fc-block-del";
      delBtn.textContent = "\u00D7";
      delBtn.addEventListener("mousedown", function (e) { e.stopPropagation(); });
      delBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        removeBlock(id);
      });
      el.appendChild(delBtn);

      block.el = el;
      block.labelEl = labelEl;

      // unified mousedown: always start drag tracking
      el.addEventListener("mousedown", function (e) {
        if (e.target === labelEl || e.target === delBtn) return;
        e.preventDefault();
        dragBlock = block;
        dragHasMoved = false;
        var rect = canvas.getBoundingClientRect();
        dragOffsetX = e.clientX - rect.left - block.x;
        dragOffsetY = e.clientY - rect.top - block.y;
        el.classList.add("fc-dragging");
      });

      // touch support
      el.addEventListener("touchstart", function (e) {
        if (e.target === labelEl || e.target === delBtn) return;
        var touch = e.touches[0];
        dragBlock = block;
        dragHasMoved = false;
        var rect = canvas.getBoundingClientRect();
        dragOffsetX = touch.clientX - rect.left - block.x;
        dragOffsetY = touch.clientY - rect.top - block.y;
        el.classList.add("fc-dragging");
      }, { passive: true });

      canvas.appendChild(el);
      blocks.push(block);
      drawConnections();
    }

    // global mouse/touch move for smooth dragging even outside canvas
    window.addEventListener("mousemove", function (e) {
      if (!dragBlock) return;
      var rect = canvas.getBoundingClientRect();
      var nx = e.clientX - rect.left - dragOffsetX;
      var ny = e.clientY - rect.top - dragOffsetY;
      nx = Math.max(0, Math.min(rect.width - 40, nx));
      ny = Math.max(0, Math.min(rect.height - 20, ny));
      if (Math.abs(nx - dragBlock.x) > 2 || Math.abs(ny - dragBlock.y) > 2) dragHasMoved = true;
      dragBlock.x = nx;
      dragBlock.y = ny;
      dragBlock.el.style.left = nx + "px";
      dragBlock.el.style.top = ny + "px";
      drawConnections();
    });

    window.addEventListener("touchmove", function (e) {
      if (!dragBlock) return;
      var touch = e.touches[0];
      var rect = canvas.getBoundingClientRect();
      var nx = touch.clientX - rect.left - dragOffsetX;
      var ny = touch.clientY - rect.top - dragOffsetY;
      nx = Math.max(0, Math.min(rect.width - 40, nx));
      ny = Math.max(0, Math.min(rect.height - 20, ny));
      dragHasMoved = true;
      dragBlock.x = nx;
      dragBlock.y = ny;
      dragBlock.el.style.left = nx + "px";
      dragBlock.el.style.top = ny + "px";
      drawConnections();
    }, { passive: true });

    window.addEventListener("mouseup", function () {
      if (dragBlock) {
        dragBlock.el.classList.remove("fc-dragging");
        // if in connect mode and user just clicked (no drag), handle connect
        if (connectMode && !dragHasMoved) {
          handleConnectClick(dragBlock);
        }
        dragBlock = null;
      }
    });

    window.addEventListener("touchend", function () {
      if (dragBlock) {
        dragBlock.el.classList.remove("fc-dragging");
        if (connectMode && !dragHasMoved) {
          handleConnectClick(dragBlock);
        }
        dragBlock = null;
      }
    });

    function removeBlock(id) {
      blocks = blocks.filter(function (b) { return b.id !== id; });
      connections = connections.filter(function (c) { return c.from !== id && c.to !== id; });
      var el = canvas.querySelector('[data-block-id="' + id + '"]');
      if (el) el.remove();
      drawConnections();
    }

    // --- connections ---
    function handleConnectClick(block) {
      if (!connectFrom) {
        connectFrom = block;
        block.el.classList.add("fc-connect-source");
        statusLabel.textContent = "Now click the target block";
      } else {
        if (connectFrom.id !== block.id) {
          // check duplicate
          var exists = connections.some(function (c) {
            return c.from === connectFrom.id && c.to === block.id;
          });
          if (!exists) {
            connections.push({ from: connectFrom.id, to: block.id, label: "" });

            // if connecting from a decision, label the branch
            if (connectFrom.type === "decision") {
              var fromDecision = connections.filter(function (c) {
                return c.from === connectFrom.id;
              });
              if (fromDecision.length === 1) fromDecision[0].label = "Yes";
              if (fromDecision.length === 2) fromDecision[1].label = "No";
            }
          }
        }
        connectFrom.el.classList.remove("fc-connect-source");
        connectFrom = null;
        statusLabel.textContent = "Click two blocks to connect";
        drawConnections();
      }
    }

    function drawConnections() {
      svgLayer.innerHTML = "";
      // arrow marker
      var defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      var marker = document.createElementNS("http://www.w3.org/2000/svg", "marker");
      marker.setAttribute("id", "fc-arrow");
      marker.setAttribute("viewBox", "0 0 10 10");
      marker.setAttribute("refX", "9");
      marker.setAttribute("refY", "5");
      marker.setAttribute("markerWidth", "6");
      marker.setAttribute("markerHeight", "6");
      marker.setAttribute("orient", "auto-start-reverse");
      var arrowPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      arrowPath.setAttribute("d", "M 0 0 L 10 5 L 0 10 z");
      arrowPath.setAttribute("fill", "rgba(47, 214, 255, 0.6)");
      marker.appendChild(arrowPath);
      defs.appendChild(marker);
      svgLayer.appendChild(defs);

      connections.forEach(function (conn, ci) {
        var fromBlock = blocks.find(function (b) { return b.id === conn.from; });
        var toBlock = blocks.find(function (b) { return b.id === conn.to; });
        if (!fromBlock || !toBlock) return;

        var fw = fromBlock.el.offsetWidth || 60;
        var fh = fromBlock.el.offsetHeight || 28;
        var tw = toBlock.el.offsetWidth || 60;
        var th = toBlock.el.offsetHeight || 28;
        var x1 = fromBlock.x + fw / 2;
        var y1 = fromBlock.y + fh / 2;
        var x2 = toBlock.x + tw / 2;
        var y2 = toBlock.y + th / 2;

        // invisible thick hit area for clicking
        var hitLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        hitLine.setAttribute("x1", x1);
        hitLine.setAttribute("y1", y1);
        hitLine.setAttribute("x2", x2);
        hitLine.setAttribute("y2", y2);
        hitLine.setAttribute("stroke", "transparent");
        hitLine.setAttribute("stroke-width", "14");
        hitLine.setAttribute("class", "fc-conn-hit");
        hitLine.style.cursor = "pointer";
        hitLine.style.pointerEvents = "stroke";
        hitLine.addEventListener("click", function () {
          selectConnection(ci);
        });
        svgLayer.appendChild(hitLine);

        // visible line
        var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", x1);
        line.setAttribute("y1", y1);
        line.setAttribute("x2", x2);
        line.setAttribute("y2", y2);
        line.setAttribute("stroke", selectedConn === ci ? "rgba(231, 76, 60, 0.8)" : "rgba(47, 214, 255, 0.4)");
        line.setAttribute("stroke-width", selectedConn === ci ? "3" : "2");
        line.setAttribute("marker-end", "url(#fc-arrow)");
        line.style.pointerEvents = "none";
        svgLayer.appendChild(line);

        // branch label for decisions
        if (conn.label) {
          var tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
          tx.setAttribute("x", (x1 + x2) / 2 + 6);
          tx.setAttribute("y", (y1 + y2) / 2 - 4);
          tx.setAttribute("fill", conn.label === "Yes" ? "#2ecc71" : "#e74c3c");
          tx.setAttribute("font-size", "9");
          tx.setAttribute("font-weight", "600");
          tx.textContent = conn.label;
          svgLayer.appendChild(tx);
        }
      });
    }

    // --- run flowchart ---
    function runFlowchart() {
      if (runTimer) clearTimeout(runTimer);
      // reset all highlights
      blocks.forEach(function (b) { b.el.classList.remove("fc-running", "fc-ran"); });

      // find start block
      var startBlock = blocks.find(function (b) { return b.type === "start"; });
      if (!startBlock) {
        statusLabel.textContent = "Add a Start block first";
        return;
      }

      btnRun.classList.add("is-active");
      statusLabel.textContent = "Running...";

      // build execution order via BFS from start
      var visited = {};
      var order = [];
      var queue = [startBlock.id];
      visited[startBlock.id] = true;

      while (queue.length > 0) {
        var currentId = queue.shift();
        order.push(currentId);
        var outgoing = connections.filter(function (c) { return c.from === currentId; });
        outgoing.forEach(function (c) {
          if (!visited[c.to]) {
            visited[c.to] = true;
            queue.push(c.to);
          }
        });
      }

      // step through with animation
      var step = 0;
      function tick() {
        // clear previous
        blocks.forEach(function (b) { b.el.classList.remove("fc-running"); });

        if (step >= order.length) {
          statusLabel.textContent = "Finished - " + order.length + " steps";
          btnRun.classList.remove("is-active");
          return;
        }

        var currentBlock = blocks.find(function (b) { return b.id === order[step]; });
        if (currentBlock) {
          currentBlock.el.classList.add("fc-running");
          currentBlock.el.classList.add("fc-ran");
          statusLabel.textContent = "Step " + (step + 1) + ": " + currentBlock.label;
        }

        step++;
        runTimer = setTimeout(tick, 800);
      }
      tick();
    }

    // --- clear ---
    function clearAll() {
      if (runTimer) clearTimeout(runTimer);
      blocks.forEach(function (b) { b.el.remove(); });
      blocks = [];
      connections = [];
      nextId = 1;
      connectMode = false;
      connectFrom = null;
      btnConnect.classList.remove("is-active");
      btnRun.classList.remove("is-active");
      statusLabel.textContent = "Drag blocks to build";
      drawConnections();
    }
  }

  // --- initial view (check URL hash for deep-link from progress page) ---
  var hashId = window.location.hash.replace("#", "");
  var startNode = graphNodes.find(function (n) { return n.id === hashId; })
    ? hashId
    : "computational-thinking";
  activeNodeId = startNode;
  centerOn(startNode, false);
  paintActive();
  showDetail(activeNodeId);
}
