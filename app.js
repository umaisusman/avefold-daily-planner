"use strict";

const STORAGE_KEY = "avefold-daily-planner.tasks.v1";
const PRIORITIES = new Set(["low", "normal", "high"]);

const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const timeInput = document.querySelector("#task-time");
const priorityInput = document.querySelector("#task-priority");
const formError = document.querySelector("#form-error");
const taskList = document.querySelector("#task-list");
const template = document.querySelector("#task-template");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyMessage = document.querySelector("#empty-message");
const remainingCount = document.querySelector("#remaining-count");
const clearCompletedButton = document.querySelector("#clear-completed");
const progressBar = document.querySelector("#progress-bar");
const storageStatus = document.querySelector("#storage-status");
const filterButtons = [...document.querySelectorAll(".filter-button")];

let tasks = loadTasks();
let activeFilter = "all";

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeTask(task) {
  if (!task || typeof task !== "object") return null;
  const title = typeof task.title === "string" ? task.title.trim().slice(0, 120) : "";
  if (!title) return null;
  return {
    id: typeof task.id === "string" && task.id ? task.id : createId(),
    title,
    time: /^\d{2}:\d{2}$/.test(task.time || "") ? task.time : "",
    priority: PRIORITIES.has(task.priority) ? task.priority : "normal",
    completed: Boolean(task.completed),
    createdAt: Number.isFinite(task.createdAt) ? task.createdAt : Date.now()
  };
}

function loadTasks() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.map(normalizeTask).filter(Boolean) : [];
  } catch (error) {
    storageStatus.textContent = "Saved tasks could not be loaded";
    return [];
  }
}

function saveTasks() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    storageStatus.textContent = "Saved in this browser";
    return true;
  } catch (error) {
    storageStatus.textContent = "Could not save in this browser";
    return false;
  }
}

function sortedTasks() {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.time && b.time && a.time !== b.time) return a.time.localeCompare(b.time);
    if (a.time && !b.time) return -1;
    if (!a.time && b.time) return 1;
    return a.createdAt - b.createdAt;
  });
}

function visibleTasks() {
  const sorted = sortedTasks();
  if (activeFilter === "active") return sorted.filter((task) => !task.completed);
  if (activeFilter === "completed") return sorted.filter((task) => task.completed);
  return sorted;
}

function formatTime(time) {
  if (!time) return "Any time";
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function setEmptyState() {
  const hasVisible = visibleTasks().length > 0;
  emptyState.hidden = hasVisible;
  if (hasVisible) return;

  if (tasks.length === 0) {
    emptyTitle.textContent = "No tasks yet";
    emptyMessage.textContent = "Add your first task above to start planning your day.";
  } else if (activeFilter === "active") {
    emptyTitle.textContent = "Everything is done";
    emptyMessage.textContent = "There are no active tasks left. Nice work.";
  } else if (activeFilter === "completed") {
    emptyTitle.textContent = "Nothing completed yet";
    emptyMessage.textContent = "Completed tasks will appear here when you check them off.";
  } else {
    emptyTitle.textContent = "No tasks to show";
    emptyMessage.textContent = "Try another filter or add a new task.";
  }
}

function render() {
  taskList.replaceChildren();

  for (const task of visibleTasks()) {
    const item = template.content.firstElementChild.cloneNode(true);
    item.dataset.id = task.id;
    item.classList.toggle("is-completed", task.completed);

    const toggle = item.querySelector(".task-toggle");
    toggle.checked = task.completed;
    toggle.setAttribute("aria-label", `${task.completed ? "Mark incomplete" : "Mark complete"}: ${task.title}`);

    item.querySelector(".task-title").textContent = task.title;
    item.querySelector(".task-time").textContent = formatTime(task.time);

    const badge = item.querySelector(".priority-badge");
    badge.textContent = task.priority === "normal" ? "" : `${task.priority} priority`;
    badge.className = `priority-badge priority-${task.priority}`;

    item.querySelector(".edit-button").setAttribute("aria-label", `Edit task: ${task.title}`);
    item.querySelector(".delete-button").setAttribute("aria-label", `Delete task: ${task.title}`);

    taskList.append(item);
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  remainingCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining`;
  clearCompletedButton.hidden = !tasks.some((task) => task.completed);
  progressBar.style.width = tasks.length
    ? `${Math.round(((tasks.length - remaining) / tasks.length) * 100)}%`
    : "0%";

  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  setEmptyState();
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = !message;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (!title) {
    showError("Please enter a task title.");
    titleInput.focus();
    return;
  }

  tasks.push({
    id: createId(),
    title: title.slice(0, 120),
    time: timeInput.value,
    priority: PRIORITIES.has(priorityInput.value) ? priorityInput.value : "normal",
    completed: false,
    createdAt: Date.now()
  });

  saveTasks();
  form.reset();
  priorityInput.value = "normal";
  showError("");
  activeFilter = "all";
  render();
  titleInput.focus();
});

titleInput.addEventListener("input", () => showError(""));

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
});

taskList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-toggle")) return;
  const item = event.target.closest(".task-item");
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;
  task.completed = event.target.checked;
  saveTasks();
  render();
});

taskList.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");
  if (!item) return;
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;

  if (event.target.closest(".delete-button")) {
    tasks = tasks.filter((entry) => entry.id !== task.id);
    saveTasks();
    render();
    titleInput.focus();
    return;
  }

  if (event.target.closest(".edit-button")) {
    const editForm = item.querySelector(".edit-form");
    editForm.hidden = false;
    item.querySelector(".edit-title").value = task.title;
    item.querySelector(".edit-time").value = task.time;
    item.querySelector(".edit-priority").value = task.priority;
    item.querySelector(".edit-title").focus();
    item.querySelector(".edit-title").select();
    return;
  }

  if (event.target.closest(".cancel-button")) {
    item.querySelector(".edit-form").hidden = true;
  }
});

taskList.addEventListener("submit", (event) => {
  if (!event.target.matches(".edit-form")) return;
  event.preventDefault();

  const item = event.target.closest(".task-item");
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  const title = item.querySelector(".edit-title").value.trim();
  if (!task || !title) {
    item.querySelector(".edit-title").focus();
    return;
  }

  task.title = title.slice(0, 120);
  task.time = item.querySelector(".edit-time").value;
  task.priority = PRIORITIES.has(item.querySelector(".edit-priority").value)
    ? item.querySelector(".edit-priority").value
    : "normal";

  saveTasks();
  render();
});

function renderToday() {
  const now = new Date();
  document.querySelector("#today-weekday").textContent =
    new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(now);
  document.querySelector("#today-date").textContent =
    new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(now);
}

renderToday();
render();
