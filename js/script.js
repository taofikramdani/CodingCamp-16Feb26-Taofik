const form = document.getElementById("todo-form");
const taskInput = document.getElementById("task-input");
const dateInput = document.getElementById("date-input");
const taskError = document.getElementById("task-error");
const dateError = document.getElementById("date-error");
const todoList = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const taskCount = document.getElementById("task-count");
const filterButtons = document.querySelectorAll(".filter-btn");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let currentFilter = "all";

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getFilteredTodos() {
  if (currentFilter === "completed") {
    return todos.filter((t) => t.completed);
  }
  if (currentFilter === "incomplete") {
    return todos.filter((t) => !t.completed);
  }
  return todos;
}

function updateTaskCount() {
  const incomplete = todos.filter((t) => !t.completed).length;
  const total = todos.length;
  taskCount.textContent =
    total === 0
      ? ""
      : `${incomplete} of ${total} task${total !== 1 ? "s" : ""} remaining`;
}

function updateEmptyState() {
  const filtered = getFilteredTodos();
  if (filtered.length === 0) {
    emptyState.classList.add("visible");
    if (todos.length > 0) {
      emptyState.querySelector("p").textContent =
        "No tasks match the current filter.";
    } else {
      emptyState.querySelector("p").textContent =
        "No tasks yet. Add one above!";
    }
  } else {
    emptyState.classList.remove("visible");
  }
}

function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = `todo-item${todo.completed ? " completed" : ""}`;
  li.dataset.id = todo.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-checkbox";
  checkbox.checked = todo.completed;
  checkbox.setAttribute("aria-label", `Mark "${todo.text}" as ${todo.completed ? "incomplete" : "complete"}`);

  const content = document.createElement("div");
  content.className = "todo-content";

  const text = document.createElement("p");
  text.className = "todo-text";
  text.textContent = todo.text;

  const date = document.createElement("span");
  date.className = "todo-date";
  date.textContent = formatDate(todo.date);

  content.appendChild(text);
  content.appendChild(date);

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.setAttribute("aria-label", `Delete "${todo.text}"`);
  deleteBtn.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>';

  li.appendChild(checkbox);
  li.appendChild(content);
  li.appendChild(deleteBtn);

  return li;
}

function renderTodos() {
  todoList.innerHTML = "";
  const filtered = getFilteredTodos();

  filtered.forEach((todo) => {
    todoList.appendChild(createTodoElement(todo));
  });

  updateTaskCount();
  updateEmptyState();
}

function validateInputs() {
  let valid = true;
  const taskValue = taskInput.value.trim();
  const dateValue = dateInput.value;

  if (!taskValue) {
    taskError.textContent = "Please enter a task.";
    taskInput.classList.add("invalid");
    valid = false;
  } else {
    taskError.textContent = "";
    taskInput.classList.remove("invalid");
  }

  if (!dateValue) {
    dateError.textContent = "Please select a date.";
    dateInput.classList.add("invalid");
    valid = false;
  } else {
    dateError.textContent = "";
    dateInput.classList.remove("invalid");
  }

  return valid;
}

function addTodo(text, date) {
  const todo = {
    id: generateId(),
    text,
    date,
    completed: false,
  };
  todos.unshift(todo);
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  const item = todoList.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add("removing");
    item.addEventListener("animationend", () => {
      todos = todos.filter((t) => t.id !== id);
      saveTodos();
      renderTodos();
    });
  }
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    renderTodos();
  }
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
  renderTodos();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (validateInputs()) {
    addTodo(taskInput.value.trim(), dateInput.value);
    form.reset();
    taskInput.focus();
  }
});

taskInput.addEventListener("input", () => {
  if (taskInput.value.trim()) {
    taskError.textContent = "";
    taskInput.classList.remove("invalid");
  }
});

dateInput.addEventListener("input", () => {
  if (dateInput.value) {
    dateError.textContent = "";
    dateInput.classList.remove("invalid");
  }
});

todoList.addEventListener("click", (e) => {
  const item = e.target.closest(".todo-item");
  if (!item) return;
  const id = item.dataset.id;

  if (e.target.classList.contains("todo-checkbox")) {
    toggleTodo(id);
  } else if (e.target.closest(".delete-btn")) {
    deleteTodo(id);
  }
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

renderTodos();
