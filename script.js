const $ = id => document.getElementById(id);

let assignments = JSON.parse(
  localStorage.getItem("studyTrackAssignments") || "[]"
);

let filter = "all";
let timerDuration = 25 * 60;
let remaining = timerDuration;
let timerInterval = null;

const quotes = [
  ["The secret of getting ahead is getting started.", "Mark Twain"],
  ["It always seems impossible until it's done.", "Nelson Mandela"],
  ["Believe you can and you're halfway there.", "Theodore Roosevelt"],
  ["A little progress each day adds up to big results.", "Study Track"],
  ["Start where you are. Use what you have. Do what you can.", "Arthur Ashe"]
  ["Don't chase success. Chase excellence, and succes will chase you.","Aarish Mukherjee"]
  ["Be someone your younger self would look up to.", "Amay Bhardwaj"]

function save() {
  localStorage.setItem(
    "studyTrackAssignments",
    JSON.stringify(assignments)
  );
}

function updateProgress() {
  const total = assignments.length;
  const completed = assignments.filter(a => a.done).length;
  const remainingTasks = total - completed;
  const percent = total ? Math.round(completed / total * 100) : 0;

  $("total").textContent = total;
  $("completed").textContent = completed;
  $("remaining").textContent = remainingTasks;
  $("percentage").textContent = percent + "%";
  $("progressBar").style.width = percent + "%";

  $("progressMessage").textContent = total === 0
    ? "You're just getting started!"
    : percent === 100
      ? "All assignments complete. Amazing work!"
      : `${completed} of ${total} assignments completed.`;
}

function renderAssignments() {
  const list = $("assignmentList");

  const filtered = assignments.filter(task => {
    if (filter === "active") return !task.done;
    if (filter === "completed") return task.done;
    return true;
  });

  if (filtered.length === 0) {
    list.innerHTML = '<p class="empty">No assignments here yet. Add a task!</p>';
  } else {
    list.innerHTML = filtered.map(task => `
      <div class="task ${task.done ? "done" : ""}">
        <input type="checkbox" data-check="${task.id}" ${task.done ? "checked" : ""}>
        <div class="task-info">
          <strong>${escapeHTML(task.name)}</strong>
          <small>${escapeHTML(task.subject)} · Due ${escapeHTML(task.due)} · ${escapeHTML(task.priority)} priority</small>
        </div>
        <button data-delete="${task.id}" aria-label="Delete assignment">✕</button>
      </div>
    `).join("");
  }

  list.querySelectorAll("[data-check]").forEach(box => {
    box.addEventListener("change", () => {
      const task = assignments.find(t => t.id === box.dataset.check);
      task.done = box.checked;
      save();
      renderAll();
    });
  });

  list.querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", () => {
      assignments = assignments.filter(t => t.id !== button.dataset.delete);
      save();
      renderAll();
    });
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[char]));
}

function renderAll() {
  renderAssignments();
  updateProgress();
}

function openForm() {
  $("assignmentForm").classList.remove("hidden");
  $("taskName").focus();
}

function closeForm() {
  $("assignmentForm").classList.add("hidden");
  $("assignmentForm").reset();
}

$("addButton").addEventListener("click", openForm);
$("cancelButton").addEventListener("click", closeForm);

$("assignmentForm").addEventListener("submit", event => {
  event.preventDefault();

  assignments.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: $("taskName").value.trim(),
    subject: $("subject").value,
    due: $("dueDate").value,
    priority: $("priority").value,
    done: false
  });

  save();
  closeForm();
  renderAll();
});

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;

    document.querySelectorAll("[data-filter]").forEach(b =>
      b.classList.remove("selected")
    );

    button.classList.add("selected");
    renderAssignments();
  });
});

// Background presets
const themes = [
  "Cloud", "Ocean", "Cherry Red", "Sakura", "Mint",
  "Peach", "Lemon", "Sky", "Midnight", "Dark Purple"
];

function setTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem("studyTrackTheme", theme);
}

$("openSettings").addEventListener("click", () =>
  $("settings").classList.remove("hidden")
);

$("closeSettings").addEventListener("click", () =>
  $("settings").classList.add("hidden")
);

document.querySelectorAll("[data-theme]").forEach(button => {
  button.addEventListener("click", () => {
    setTheme(button.dataset.theme);
  });
});

$("customColor").addEventListener("input", event => {
  document.body.style.setProperty("--bg", event.target.value);
  document.body.dataset.theme = "Custom";
  localStorage.setItem("studyTrackCustomColor", event.target.value);
  localStorage.setItem("studyTrackTheme", "Custom");
});

// Restore saved background
const savedTheme = localStorage.getItem("studyTrackTheme") || "Cloud";
if (savedTheme === "Custom") {
  const savedColor = localStorage.getItem("studyTrackCustomColor") || "#F4F7FC";
  document.body.style.setProperty("--bg", savedColor);
  $("customColor").value = savedColor;
  document.body.dataset.theme = "Custom";
} else {
  setTheme(savedTheme);
}

// Timer
function updateTimer() {
  const minutes = Math.floor(remaining / 60).toString().padStart(2, "0");
  const seconds = (remaining % 60).toString().padStart(2, "0");
  $("timerDisplay").textContent = `${minutes}:${seconds}`;
}

document.querySelectorAll("[data-minutes]").forEach(button => {
  button.addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerDuration = Number(button.dataset.minutes) * 60;
    remaining = timerDuration;
    $("startTimer").textContent = "Start";
    updateTimer();
  });
});

$("startTimer").addEventListener("click", () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    $("startTimer").textContent = "Resume";
    return;
  }

  if (remaining <= 0) remaining = timerDuration;

  timerInterval = setInterval(() => {
    remaining--;
    updateTimer();

    if (remaining <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      $("startTimer").textContent = "Start again";
      alert("Timer complete! Great work!");
    }
  }, 1000);

  $("startTimer").textContent = "Pause";
});

$("resetTimer").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  remaining = timerDuration;
  $("startTimer").textContent = "Start";
  updateTimer();
});

// Inspirational quotes
$("newQuote").addEventListener("click", () => {
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  $("quoteText").textContent = '"' + quote[0] + '"';
  $("quoteAuthor").textContent = "— " + quote[1];
});

renderAll();
