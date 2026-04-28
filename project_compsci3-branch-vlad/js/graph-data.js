// graph data registry
window.CTP_GRAPH_DATA = {
  // canvas size (pixels)
  canvasWidth: 1600,
  canvasHeight: 1200,

  // graph node dataset
  graphNodes: [
    // root
    {
      id: "computational-thinking",
      label: "Computational Thinking",
      parent: null,
      title: "Computational Thinking",
      definition: "A structured approach to problem-solving that uses logical, repeatable methods drawn from computer science.",
      explanation:
        "Computational thinking is the foundation of this module. It teaches you to break down problems, spot patterns, remove unnecessary detail, and describe clear step-by-step solutions. Every block in this course builds on these core ideas.",
      example:
        "Before writing any code, you define the problem, break it into parts, identify what matters, and write out the steps. That entire process is computational thinking.",
      related: ["problems-and-solutions"],
      level: 0,
      x: 800,
      y: 80,
    },

    // block 0
    {
      id: "problems-and-solutions",
      label: "Problems & Solutions",
      parent: "computational-thinking",
      title: "Problems & Solutions",
      definition: "Understanding what a problem actually is and how to approach finding a solution systematically.",
      explanation:
        "Before jumping to code, you need to clearly define the problem. This topic covers how to identify inputs, desired outputs, and constraints. A solution is only useful if it actually addresses the right problem.",
      example:
        "Given a recipe with missing steps, the problem is not 'write code', it is 'figure out the correct sequence of actions that produce the dish.'",
      related: ["computational-thinking", "computational-baking", "describing-algorithms"],
      level: 1,
      x: 450,
      y: 260,
    },
    {
      id: "computational-baking",
      label: "Computational Baking",
      parent: "problems-and-solutions",
      title: "Computational Baking",
      definition: "Applying computational thinking concepts to the familiar process of following and creating recipes.",
      explanation:
        "Baking is a perfect analogy for algorithms: recipes are step-by-step instructions, ingredients are inputs, and the finished dish is the output. This topic uses baking to make abstract ideas concrete before moving to technical notation.",
      example:
        "Writing a recipe as a set of numbered steps with decision points ('if the dough is sticky, add more flour') mirrors how we write pseudocode and flowcharts.",
      related: ["problems-and-solutions", "pseudocode-and-flowcharts"],
      level: 2,
      x: 450,
      y: 400,
    },

    // block 1
    {
      id: "describing-algorithms",
      label: "Describing Algorithms",
      parent: "computational-thinking",
      title: "Describing Algorithms",
      definition: "Learning why and how to write down a solution in a clear, unambiguous format.",
      explanation:
        "An algorithm is only useful if someone else (or a computer) can follow it exactly. This topic covers the reasons we formalise our solutions and introduces the two main tools for doing so: pseudocode and flowcharts.",
      example:
        "Instead of saying 'sort the list', you write out each comparison and swap step so anyone can reproduce the result without guessing.",
      related: ["problems-and-solutions", "pseudocode-and-flowcharts", "control-flow", "developing-algorithms"],
      level: 1,
      x: 1150,
      y: 260,
    },
    {
      id: "pseudocode-and-flowcharts",
      label: "Pseudocode & Flowcharts",
      parent: "describing-algorithms",
      title: "Pseudocode & Flowcharts",
      definition: "Two complementary ways to represent an algorithm: structured text and visual diagrams.",
      explanation:
        "Pseudocode uses plain language with programming-style structure (IF, WHILE, FOR) to describe logic without worrying about syntax. Flowcharts use shapes and arrows to show the same logic visually. Both help you plan before you code.",
      example:
        "Pseudocode: 'IF temperature > 200 THEN remove from oven'. Flowchart: a diamond shape labelled 'temp > 200?' with Yes/No arrows leading to different steps.",
      related: ["describing-algorithms", "control-flow", "computational-baking"],
      level: 2,
      x: 950,
      y: 420,
    },
    {
      id: "control-flow",
      label: "Control Flow",
      parent: "describing-algorithms",
      title: "Control Flow",
      definition: "How we specify which instructions are carried out, in what order, and under what conditions.",
      explanation:
        "Control flow covers three key structures: sequence (one step after another), selection (choosing a path based on a condition), and iteration (repeating steps). These three building blocks can describe any algorithm.",
      example:
        "A traffic light system: sequence sets the order (green → amber → red), selection decides if a pedestrian button was pressed, and iteration repeats the whole cycle.",
      related: ["describing-algorithms", "pseudocode-and-flowcharts", "mazes-and-primitives", "loops-and-generalisation"],
      level: 2,
      x: 1150,
      y: 420,
    },
    {
      id: "mazes-and-primitives",
      label: "Mazes & Primitives",
      parent: "describing-algorithms",
      title: "Mazes & Primitives",
      definition: "Using simple movement commands (primitives) to navigate mazes as a way to practise algorithmic thinking.",
      explanation:
        "Primitives are the smallest possible instructions: move forward, turn left, turn right. By combining these to solve a maze, you learn to build complex behaviour from simple, well-defined operations. This is how real programs work too.",
      example:
        "Solving a maze with only 'step forward', 'turn left', 'turn right' forces you to think precisely about sequencing and conditions ('if wall ahead, turn right').",
      related: ["describing-algorithms", "control-flow"],
      level: 2,
      x: 1350,
      y: 420,
    },

    // block 2
    {
      id: "developing-algorithms",
      label: "Developing Algorithms",
      parent: "computational-thinking",
      title: "Developing Algorithms",
      definition: "Techniques for building, decomposing, and improving algorithms from initial idea to working solution.",
      explanation:
        "This block brings together the strategies you need to go from a problem description to a reliable algorithm. It covers how to break algorithms into parts, use loops and generalisation to handle repetition, refine solutions step by step, and test them to make sure they actually work.",
      example:
        "The project allocation problem (assigning students to projects based on preferences) is used as an extended example to practise all these techniques together.",
      related: ["describing-algorithms", "loops-and-generalisation", "stepwise-refinement", "testing-algorithms", "graphs-and-abstraction"],
      level: 1,
      x: 800,
      y: 600,
    },
    {
      id: "loops-and-generalisation",
      label: "Loops & Generalisation",
      parent: "developing-algorithms",
      title: "Loops & Generalisation",
      definition: "Using repetition to process multiple items and adapting specific solutions to work for broader cases.",
      explanation:
        "Loops let you repeat a set of steps without writing them out every time, which is essential when you don't know in advance how many items there are. Generalisation takes a solution that works for one case and makes it flexible enough to handle many.",
      example:
        "Sorting socks: instead of writing separate steps for each pair, you loop through the pile. Generalising means your sorting method works regardless of how many socks there are.",
      related: ["developing-algorithms", "control-flow", "stepwise-refinement", "counting-steps"],
      level: 2,
      x: 560,
      y: 720,
    },
    {
      id: "stepwise-refinement",
      label: "Stepwise Refinement",
      parent: "developing-algorithms",
      title: "Stepwise Refinement",
      definition: "Gradually improving an algorithm by breaking high-level steps into more detailed sub-steps.",
      explanation:
        "You start with a rough outline of the solution, then expand each step into finer detail until every instruction is precise enough to execute. This top-down approach avoids getting lost in details too early.",
      example:
        "Step 1: 'Allocate students to projects' becomes → 1a: read preferences, 1b: sort by priority, 1c: assign first available slot, 1d: handle conflicts.",
      related: ["developing-algorithms", "loops-and-generalisation", "testing-algorithms"],
      level: 2,
      x: 800,
      y: 720,
    },
    {
      id: "testing-algorithms",
      label: "Testing Algorithms",
      parent: "developing-algorithms",
      title: "Testing Algorithms",
      definition: "Checking whether an algorithm produces the correct output for all expected (and unexpected) inputs.",
      explanation:
        "Testing means running your algorithm with known inputs and comparing the result to what you expect. Scrutinising means reading through the logic step by step to spot errors before running it.",
      example:
        "For project allocation: test with a case where every student gets their first choice, then test with a case where two students want the same project. Does the algorithm handle the conflict correctly?",
      related: ["developing-algorithms", "stepwise-refinement"],
      level: 2,
      x: 1040,
      y: 720,
    },

    // block 3
    {
      id: "graphs-and-abstraction",
      label: "Graphs & Abstraction",
      parent: "computational-thinking",
      title: "Graphs & Abstraction",
      definition: "Using graphs as a powerful tool for modelling relationships, and learning to strip away unnecessary detail through abstraction.",
      explanation:
        "Graphs are one of the most widely used structures in computer science. They model networks, maps, social connections, and much more. Abstraction is the skill of deciding what matters and what to ignore.",
      example:
        "A city's bus network can be represented as a graph: stops are nodes, routes are edges. You abstract away street names, traffic, and weather because only the connections matter.",
      related: ["developing-algorithms", "graph-fundamentals", "abstraction-and-modelling", "algorithm-complexity"],
      level: 1,
      x: 500,
      y: 900,
    },
    {
      id: "graph-fundamentals",
      label: "Graph Fundamentals",
      parent: "graphs-and-abstraction",
      title: "Graph Fundamentals",
      definition: "The core vocabulary and properties of graphs: nodes, edges, paths, directed vs undirected, weighted vs unweighted.",
      explanation:
        "A graph is a set of nodes connected by edges. Edges can have direction (one-way streets) or weight (distance). Understanding these basics lets you represent and reason about any system built on connections.",
      example:
        "A social network: each person is a node, each friendship is an edge. If Alice follows Bob but Bob doesn't follow Alice, the edge is directed.",
      related: ["graphs-and-abstraction", "abstraction-and-modelling"],
      level: 2,
      x: 320,
      y: 1050,
    },
    {
      id: "abstraction-and-modelling",
      label: "Abstraction & Modelling",
      parent: "graphs-and-abstraction",
      title: "Abstraction & Modelling",
      definition: "Deciding which details to keep and which to discard when building a simplified model of a system.",
      explanation:
        "Abstraction means focusing only on what is relevant to the problem at hand. When combined with graphs, you choose what becomes a node, what becomes an edge, and what gets left out entirely.",
      example:
        "Modelling a university timetable as a graph: courses are nodes, an edge connects courses that share students. That is enough to solve scheduling clashes.",
      related: ["graphs-and-abstraction", "graph-fundamentals"],
      level: 2,
      x: 580,
      y: 1050,
    },

    // block 4
    {
      id: "algorithm-complexity",
      label: "Algorithm Complexity",
      parent: "computational-thinking",
      title: "Algorithm Complexity",
      definition: "Understanding how the performance of an algorithm changes as the size of the input grows.",
      explanation:
        "Not all algorithms are equally fast. Complexity analysis gives you a way to compare algorithms without running them, by counting how many steps they take as the input gets larger.",
      example:
        "Searching a sorted list of 1,000 items: checking every item takes up to 1,000 steps, but binary search takes at most 10. Complexity analysis tells you why.",
      related: ["graphs-and-abstraction", "counting-steps", "time-complexity"],
      level: 1,
      x: 1100,
      y: 900,
    },
    {
      id: "counting-steps",
      label: "Counting Steps",
      parent: "algorithm-complexity",
      title: "Counting Steps",
      definition: "A method for measuring algorithm efficiency by tallying the number of basic operations performed.",
      explanation:
        "You pick a 'basic operation' and count how many times it happens for an input of size n. For loops you multiply by the number of iterations. Nested loops multiply again.",
      example:
        "A loop that checks every item in a list of n items runs n steps. If there is a second loop inside, it runs n × n = n² steps.",
      related: ["algorithm-complexity", "time-complexity", "loops-and-generalisation"],
      level: 2,
      x: 1000,
      y: 1050,
    },
    {
      id: "time-complexity",
      label: "Time Complexity",
      parent: "algorithm-complexity",
      title: "Time Complexity",
      definition: "Classifying algorithms by how their step count grows relative to input size, using Big-O notation.",
      explanation:
        "Time complexity expresses the worst-case growth rate: O(1) is constant, O(n) is linear, O(n²) is quadratic, O(log n) is logarithmic. Big-O captures the shape of the growth curve, not the exact number.",
      example:
        "Bubble sort is O(n²), so doubling the list roughly quadruples the time. Merge sort is O(n log n), which is much better for large lists.",
      related: ["algorithm-complexity", "counting-steps"],
      level: 2,
      x: 1250,
      y: 1050,
    },
  ],

  // graph edge dataset — clean tree, no crossings
  graphEdges: [
    // learning path: top to bottom
    ["computational-thinking", "problems-and-solutions"],
    ["computational-thinking", "describing-algorithms"],
    ["describing-algorithms", "developing-algorithms"],
    ["developing-algorithms", "graphs-and-abstraction"],
    ["developing-algorithms", "algorithm-complexity"],
    // block 0
    ["problems-and-solutions", "computational-baking"],
    // block 1
    ["describing-algorithms", "pseudocode-and-flowcharts"],
    ["describing-algorithms", "control-flow"],
    ["describing-algorithms", "mazes-and-primitives"],
    // block 2
    ["developing-algorithms", "loops-and-generalisation"],
    ["developing-algorithms", "stepwise-refinement"],
    ["developing-algorithms", "testing-algorithms"],
    // block 3
    ["graphs-and-abstraction", "graph-fundamentals"],
    ["graphs-and-abstraction", "abstraction-and-modelling"],
    // block 4
    ["algorithm-complexity", "counting-steps"],
    ["algorithm-complexity", "time-complexity"],
  ],

  // progress topics
  progressTopics: [
    "computational-thinking",
    "problems-and-solutions",
    "describing-algorithms",
    "developing-algorithms",
    "graphs-and-abstraction",
    "algorithm-complexity",
  ],
};
