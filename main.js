const inputCreateElement = document.querySelector("#todo-input");
const buttonCreateElement = document.querySelector("#todo-form button");
const todoListElement = document.querySelector("#todo-list");
const inputSearchElement = document.querySelector("#search");
const filterButtonsElements = document.querySelectorAll(".filters button");
const themeToggleButton = document.querySelector("#theme-toggle");
const bodyEl = document.body;

const TASKS_KEY = "todo_tasks";
const THEME_KEY = "todo_theme";

let tasks = [];
let searchValue = "";
let filterBy = "all";

const saveTasks = () => {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
};

const loadTasks = () => {
  const saved = localStorage.getItem(TASKS_KEY);
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      tasks = parsed.map((item) => ({
        id: item.id || `${Date.now()}-${Math.random()}`,
        name: item.name || "",
        isCompleted: Boolean(item.isCompleted),
      }));
    }
  } catch (error) {
    console.warn("Не удалось загрузить задачи из localStorage", error);
  }
};

const saveTheme = (theme) => {
  localStorage.setItem(THEME_KEY, theme);
};

const applyTheme = (theme) => {
  if (theme === "dark") {
    bodyEl.classList.add("dark");
    themeToggleButton.innerText = "🌙";
  } else {
    bodyEl.classList.remove("dark");
    themeToggleButton.innerText = "☀️";
  }
  saveTheme(theme);
};

const loadTheme = () => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark" || saved === "light") {
    applyTheme(saved);
  } else {
    applyTheme(bodyEl.classList.contains("dark") ? "dark" : "light");
  }
};

const renderTasks = () => {
  todoListElement.innerHTML = "";

  let customedTasks = tasks.filter((task) =>
    task.name.toLowerCase().includes(searchValue.toLowerCase()),
  );

  if (filterBy === "active")
    customedTasks = customedTasks.filter((task) => !task.isCompleted);
  else if (filterBy === "completed")
    customedTasks = customedTasks.filter((task) => task.isCompleted);

  customedTasks.forEach((task) => {
    const taskElement = document.createElement("li");
    todoListElement.append(taskElement);
    taskElement.classList.add("task");

    const checkboxElement = document.createElement("input");
    checkboxElement.setAttribute("type", "checkbox");
    checkboxElement.checked = task.isCompleted;
    taskElement.append(checkboxElement);

    const nameElement = document.createElement("span");
    nameElement.innerText = task.name;
    taskElement.append(nameElement);

    if (task.isCompleted) {
      taskElement.classList.add("completed");
    }

    checkboxElement.addEventListener("change", (event) => {
      task.isCompleted = event.target.checked;
      saveTasks();
      if (task.isCompleted)
        alert("Задача '" + nameElement.innerText + "' выполнено");
      renderTasks();
    });

    const deleteElement = document.createElement("button");
    deleteElement.innerText = "x";
    taskElement.append(deleteElement);

    deleteElement.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks();
      renderTasks();
    });
  });
};

const createTask = (event) => {
  event.preventDefault();

  const taskName = inputCreateElement.value.trim();
  if (!taskName) return alert("Введите название задачи");

  tasks.push({
    id: `${Date.now()}-${Math.random()}`,
    name: taskName,
    isCompleted: false,
  });
  inputCreateElement.value = "";

  saveTasks();
  renderTasks();
};

buttonCreateElement.addEventListener("click", createTask);

inputSearchElement.addEventListener("input", ({ target: { value } }) => {
  searchValue = value;
  renderTasks();
});

filterButtonsElements.forEach((button) => {
  button.addEventListener("click", ({ target }) => {
    filterButtonsElements.forEach((button) => button.classList.remove("active"));
    target.classList.add("active");

    filterBy = target.dataset.filter;
    renderTasks();
  });
});

themeToggleButton.addEventListener("click", () => {
  const nextTheme = bodyEl.classList.contains("dark") ? "light" : "dark";
  applyTheme(nextTheme);
});

loadTasks();
loadTheme();
renderTasks();
