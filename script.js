const QUESTION_LIMIT = 10;
const SCOREBOARD_KEY = "quiz3d-scoreboard";

const questionBank = {
  easy: [
    { question: "Java is?", options: ["Language", "OS", "Browser", "Hardware"], correctAnswer: 1 },
    { question: "JVM stands for?", options: ["Java Virtual Machine", "Java Very Machine", "Joint VM", "None"], correctAnswer: 1 },
    { question: "Which is not OOP concept?", options: ["Inheritance", "Encapsulation", "Compilation", "Polymorphism"], correctAnswer: 3 },
    { question: "Java file extension is?", options: [".jav", ".java", ".js", ".class"], correctAnswer: 2 },
    { question: "Which keyword creates an object?", options: ["this", "new", "class", "create"], correctAnswer: 2 },
    { question: "Output method in Java is?", options: ["print.out", "System.print", "System.out.println", "console.log"], correctAnswer: 3 },
    { question: "Which one is a loop?", options: ["if", "switch", "for", "class"], correctAnswer: 3 },
    { question: "Java was developed by?", options: ["Microsoft", "Sun Microsystems", "Apple", "Google"], correctAnswer: 2 },
    { question: "Default value of boolean is?", options: ["true", "false", "0", "null"], correctAnswer: 2 },
    { question: "Which symbol ends statements in Java?", options: [",", ".", ":", ";"], correctAnswer: 4 }
  ],
  medium: [
    { question: "Which package is imported by default?", options: ["java.util", "java.io", "java.lang", "java.net"], correctAnswer: 3 },
    { question: "Which collection stores unique values?", options: ["List", "Map", "Set", "Queue"], correctAnswer: 3 },
    { question: "Which access modifier is most restrictive?", options: ["public", "protected", "private", "default"], correctAnswer: 3 },
    { question: "Method overloading depends on?", options: ["Return type only", "Method body", "Parameter list", "Class name"], correctAnswer: 3 },
    { question: "What does static mean?", options: ["Object-only member", "Class-level member", "Final member", "Temporary member"], correctAnswer: 2 },
    { question: "Which keyword prevents inheritance?", options: ["static", "const", "final", "sealed"], correctAnswer: 3 },
    { question: "Exception hierarchy root class is?", options: ["Throwable", "Exception", "RuntimeException", "Error"], correctAnswer: 1 },
    { question: "Which interface allows lambda with no return?", options: ["Function", "Predicate", "Consumer", "Supplier"], correctAnswer: 3 },
    { question: "Array index in Java starts at?", options: ["1", "-1", "0", "Depends"], correctAnswer: 3 },
    { question: "Which statement handles multiple choices?", options: ["if", "for", "switch", "try"], correctAnswer: 3 }
  ],
  hard: [
    { question: "Which memory area stores object instances?", options: ["Stack", "Heap", "Register", "Code cache"], correctAnswer: 2 },
    { question: "What is polymorphism primarily about?", options: ["Data hiding", "Multiple forms of behavior", "Memory management", "File handling"], correctAnswer: 2 },
    { question: "Which keyword calls parent constructor?", options: ["super", "this", "parent", "base"], correctAnswer: 1 },
    { question: "Checked exceptions are validated at?", options: ["Runtime", "Compile time", "Link time", "Load time"], correctAnswer: 2 },
    { question: "Which stream is byte-based?", options: ["Reader", "Writer", "InputStream", "StringReader"], correctAnswer: 3 },
    { question: "What does JIT compiler do?", options: ["Interprets source code", "Compiles bytecode at runtime", "Compiles to assembly only", "Loads classes"], correctAnswer: 2 },
    { question: "Synchronized block is used for?", options: ["Fast loops", "Thread safety", "Memory allocation", "Garbage collection"], correctAnswer: 2 },
    { question: "Which one is immutable?", options: ["StringBuilder", "StringBuffer", "String", "ArrayList"], correctAnswer: 3 },
    { question: "HashMap average lookup complexity?", options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"], correctAnswer: 3 },
    { question: "What is the parent of all Java classes?", options: ["Class", "Object", "Base", "Main"], correctAnswer: 2 }
  ]
};

const registrationCard = document.getElementById("registrationCard");
const quizCard = document.getElementById("quizCard");
const resultCard = document.getElementById("resultCard");

const registrationForm = document.getElementById("registrationForm");
const difficultySelect = document.getElementById("difficulty");
const userTag = document.getElementById("userTag");
const progressText = document.getElementById("progressText");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");
const feedbackText = document.getElementById("feedbackText");
const nextBtn = document.getElementById("nextBtn");
const restartBtn = document.getElementById("restartBtn");
const clearScoreboardBtn = document.getElementById("clearScoreboardBtn");

const resultName = document.getElementById("resultName");
const resultRoll = document.getElementById("resultRoll");
const resultDifficulty = document.getElementById("resultDifficulty");
const resultScore = document.getElementById("resultScore");
const resultMessage = document.getElementById("resultMessage");
const scoreboardBody = document.getElementById("scoreboardBody");
const sceneCanvas = document.getElementById("sceneCanvas");
const modeBadge = document.getElementById("modeBadge");
const modeSelect = document.getElementById("modeSelect");
const debugStatus = document.getElementById("debugStatus");

let user = {
  name: "",
  rollNo: "",
  difficulty: "easy"
};
let currentQuestionIndex = 0;
let score = 0;
let answered = false;
let currentQuestions = [];
let threeSceneInitialized = false;
let modePreference = "auto";
let animationFrameId = null;
let sceneState = null;

applyMode();
window.addEventListener("online", applyMode);
window.addEventListener("offline", applyMode);
if (modeSelect) {
  modeSelect.addEventListener("change", () => {
    modePreference = modeSelect.value;
    applyMode();
  });
}

registrationForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const nameValue = document.getElementById("name").value.trim();
  const rollValue = document.getElementById("rollNo").value.trim();
  const difficultyValue = difficultySelect ? difficultySelect.value : "easy";

  if (!nameValue || !rollValue) {
    return;
  }

  user = { name: nameValue, rollNo: rollValue, difficulty: difficultyValue };
  currentQuestions = getQuestionsByDifficulty(difficultyValue);
  currentQuestionIndex = 0;
  score = 0;
  answered = false;

  userTag.textContent = `${user.name} (${user.rollNo}) - ${toTitleCase(user.difficulty)}`;

  registrationCard.classList.remove("active");
  quizCard.classList.add("active");
  showQuestion();
});

nextBtn.addEventListener("click", () => {
  if (!answered) {
    return;
  }

  currentQuestionIndex += 1;
  if (currentQuestionIndex < currentQuestions.length) {
    showQuestion();
  } else {
    showResult();
  }
});

restartBtn.addEventListener("click", resetQuiz);
if (clearScoreboardBtn) {
  clearScoreboardBtn.addEventListener("click", clearScoreboard);
}

function showQuestion() {
  const current = currentQuestions[currentQuestionIndex];
  if (!current) {
    showResult();
    return;
  }

  answered = false;
  nextBtn.disabled = true;
  feedbackText.textContent = "";
  feedbackText.className = "feedback";
  optionsContainer.innerHTML = "";

  progressText.textContent = `Question ${currentQuestionIndex + 1} / ${currentQuestions.length}`;
  questionText.textContent = current.question;

  current.options.forEach((option, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.textContent = `${idx + 1}. ${option}`;
    btn.addEventListener("click", () => checkAnswer(idx + 1, btn));
    optionsContainer.appendChild(btn);
  });
}

function checkAnswer(selectedAnswer, selectedButton) {
  if (answered) {
    return;
  }

  answered = true;
  nextBtn.disabled = false;

  const current = currentQuestions[currentQuestionIndex];
  if (!current) {
    return;
  }
  const isCorrect = selectedAnswer === current.correctAnswer;

  const allOptions = optionsContainer.querySelectorAll(".option");
  allOptions.forEach((optBtn, index) => {
    const optionNumber = index + 1;
    if (optionNumber === current.correctAnswer) {
      optBtn.classList.add("correct");
    }
    if (optBtn === selectedButton && !isCorrect) {
      optBtn.classList.add("wrong");
    }
    optBtn.disabled = true;
  });

  if (isCorrect) {
    score += 1;
    feedbackText.textContent = "Correct";
    feedbackText.classList.add("correct");
  } else {
    feedbackText.textContent = "Wrong";
    feedbackText.classList.add("wrong");
  }
}

function showResult() {
  quizCard.classList.remove("active");
  resultCard.classList.add("active");

  resultName.textContent = user.name;
  resultRoll.textContent = user.rollNo;
  resultDifficulty.textContent = toTitleCase(user.difficulty);
  resultScore.textContent = `${score}/${currentQuestions.length}`;

  if (score === currentQuestions.length) {
    resultMessage.textContent = "Excellent";
  } else if (score >= Math.ceil(currentQuestions.length * 0.5)) {
    resultMessage.textContent = "Good";
  } else {
    resultMessage.textContent = "Try Again";
  }

  saveScore();
  renderScoreboard();
}

function resetQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  answered = false;
  currentQuestions = [];

  resultCard.classList.remove("active");
  registrationCard.classList.add("active");
  registrationForm.reset();

  if (difficultySelect) {
    difficultySelect.value = "easy";
  }
}

function applyMode() {
  const isOnline = navigator.onLine;
  const shouldEnable3D = getShouldEnable3D(isOnline);

  if (modeBadge) {
    modeBadge.classList.remove("online", "offline");
  }

  if (shouldEnable3D) {
    const ready = ensure3DSceneReady();
    if (ready) {
      if (modeBadge) {
        modeBadge.textContent = getOnlineBadgeText();
        modeBadge.classList.add("online");
      }
      start3DRendering();
      if (sceneCanvas) {
        sceneCanvas.style.display = "block";
      }
      updateDebugStatus(isOnline, true);
      return;
    }
  }

  if (sceneCanvas) {
    sceneCanvas.style.display = "none";
  }
  stop3DRendering();
  if (modeBadge) {
    modeBadge.textContent = getOfflineBadgeText(isOnline);
    modeBadge.classList.add("offline");
  }
  updateDebugStatus(isOnline, false);
}

function getShouldEnable3D(isOnline) {
  if (modePreference === "force-offline") {
    return false;
  }
  if (modePreference === "force-online") {
    return true;
  }
  return isOnline;
}

function getOnlineBadgeText() {
  if (modePreference === "force-online") {
    return "Mode: Force Online (3D Active)";
  }
  if (modePreference === "auto") {
    return "Mode: Auto Online (3D Active)";
  }
  return "Mode: Online (3D Active)";
}

function getOfflineBadgeText(isOnline) {
  if (modePreference === "force-offline") {
    return "Mode: Force Offline (Quiz Active)";
  }
  if (modePreference === "force-online" && !isOnline) {
    return "Mode: Force Online (No Internet - Quiz Active)";
  }
  return "Mode: Offline (Quiz Active)";
}

function ensure3DSceneReady() {
  if (threeSceneInitialized) {
    return true;
  }
  if (!window.THREE || !sceneCanvas) {
    return false;
  }

  try {
    sceneState = init3DScene();
  } catch (error) {
    sceneState = null;
  }
  threeSceneInitialized = Boolean(sceneState);
  return threeSceneInitialized;
}

function start3DRendering() {
  if (!sceneState || animationFrameId) {
    return;
  }

  const renderFrame = () => {
    const { clock, torus, orb, ring, group, stars, camera, renderer } = sceneState;
    const t = clock.getElapsedTime();

    torus.rotation.x = t * 0.35;
    torus.rotation.y = t * 0.48;

    orb.rotation.x = t * 0.32;
    orb.rotation.y = t * 0.45;
    orb.position.y = 1.2 + Math.sin(t * 1.6) * 0.28;

    ring.rotation.z = t * 0.52;

    group.rotation.y = Math.sin(t * 0.24) * 0.38;
    group.rotation.x = Math.cos(t * 0.22) * 0.15;

    stars.rotation.y = t * 0.02;
    stars.rotation.x = Math.sin(t * 0.12) * 0.03;

    camera.position.x = Math.sin(t * 0.22) * 0.8;
    camera.position.y = Math.cos(t * 0.16) * 0.45;
    camera.lookAt(0, 0, 0);

    renderer.render(sceneState.scene, camera);
    animationFrameId = window.requestAnimationFrame(renderFrame);
  };

  animationFrameId = window.requestAnimationFrame(renderFrame);
}

function stop3DRendering() {
  if (!animationFrameId) {
    return;
  }
  window.cancelAnimationFrame(animationFrameId);
  animationFrameId = null;
}

function init3DScene() {
  if (!window.THREE || !sceneCanvas) {
    return null;
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: sceneCanvas,
      antialias: true,
      alpha: true
    });
  } catch (error) {
    return null;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060f, 0.06);

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 0, 10);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const ambient = new THREE.AmbientLight(0x6b78ff, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0x58f8ff, 1.8, 40);
  keyLight.position.set(6, 6, 8);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(0x8a6dff, 1.6, 35);
  fillLight.position.set(-6, -4, 6);
  scene.add(fillLight);

  const group = new THREE.Group();
  scene.add(group);

  const torusMaterial = new THREE.MeshStandardMaterial({
    color: 0x58f8ff,
    metalness: 0.4,
    roughness: 0.2,
    emissive: 0x133050
  });
  const torus = new THREE.Mesh(new THREE.TorusKnotGeometry(1.2, 0.35, 180, 32), torusMaterial);
  group.add(torus);

  const orbMaterial = new THREE.MeshStandardMaterial({
    color: 0x8a6dff,
    metalness: 0.3,
    roughness: 0.25,
    emissive: 0x1c0f40
  });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), orbMaterial);
  orb.position.set(-2.9, 1.2, -1.2);
  group.add(orb);

  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xb1f5ff,
    metalness: 0.6,
    roughness: 0.2
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.08, 20, 80), ringMaterial);
  ring.position.set(2.9, -1.1, -1.8);
  ring.rotation.x = Math.PI / 2.8;
  group.add(ring);

  const starGeo = new THREE.BufferGeometry();
  const starCount = 900;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const i3 = i * 3;
    starPositions[i3] = (Math.random() - 0.5) * 45;
    starPositions[i3 + 1] = (Math.random() - 0.5) * 30;
    starPositions[i3 + 2] = -Math.random() * 35;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xd7e6ff,
      size: 0.03,
      transparent: true,
      opacity: 0.9
    })
  );
  scene.add(stars);

  const clock = new THREE.Clock();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return {
    scene,
    camera,
    renderer,
    clock,
    torus,
    orb,
    ring,
    group,
    stars
  };
}

function updateDebugStatus(isOnline, is3DRunning) {
  if (!debugStatus) {
    return;
  }

  const internetState = isOnline ? "Online" : "Offline";
  const preferenceLabelMap = {
    auto: "Auto",
    "force-online": "Force Online",
    "force-offline": "Force Offline"
  };
  const preferenceState = preferenceLabelMap[modePreference] || "Auto";
  const renderState = is3DRunning ? "Running" : "Stopped";

  debugStatus.textContent = `Internet: ${internetState} | Preference: ${preferenceState} | 3D: ${renderState}`;
}

function getQuestionsByDifficulty(level) {
  const pool = questionBank[level] || questionBank.easy;
  const copy = [...pool];
  shuffle(copy);
  return copy.slice(0, Math.min(QUESTION_LIMIT, copy.length));
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
}

function saveScore() {
  const entry = {
    name: user.name,
    rollNo: user.rollNo,
    difficulty: user.difficulty,
    score,
    total: currentQuestions.length,
    createdAt: Date.now()
  };

  const list = getScoreboard();
  list.push(entry);
  list.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return b.createdAt - a.createdAt;
  });

  const trimmed = list.slice(0, 20);
  localStorage.setItem(SCOREBOARD_KEY, JSON.stringify(trimmed));
}

function getScoreboard() {
  try {
    const raw = localStorage.getItem(SCOREBOARD_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function renderScoreboard() {
  if (!scoreboardBody) {
    return;
  }

  const list = getScoreboard();
  scoreboardBody.innerHTML = "";

  if (!list.length) {
    const row = document.createElement("tr");
    row.innerHTML = "<td colspan=\"6\">No scores yet.</td>";
    scoreboardBody.appendChild(row);
    return;
  }

  list.slice(0, 10).forEach((entry, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(entry.name)}</td>
      <td>${escapeHtml(entry.rollNo)}</td>
      <td>${toTitleCase(entry.difficulty)}</td>
      <td>${entry.score}/${entry.total}</td>
      <td>${formatTime(entry.createdAt)}</td>
    `;
    scoreboardBody.appendChild(row);
  });
}

function clearScoreboard() {
  const shouldClear = window.confirm("Are you sure you want to clear the scoreboard?");
  if (!shouldClear) {
    return;
  }
  localStorage.removeItem(SCOREBOARD_KEY);
  renderScoreboard();
}

function formatTime(ms) {
  try {
    return new Date(ms).toLocaleString();
  } catch (error) {
    return "-";
  }
}

function toTitleCase(text) {
  if (!text) {
    return "";
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

renderScoreboard();
