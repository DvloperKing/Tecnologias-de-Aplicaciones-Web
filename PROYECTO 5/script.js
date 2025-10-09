document.addEventListener("DOMContentLoaded", () => {
  // References to DOM elements
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskGrid = document.getElementById("task-grid"); // Changed from taskList
  const editModalElement = document.getElementById("editModal");
  const editModal = new bootstrap.Modal(editModalElement);
  const modalTaskInput = document.getElementById("modal-task-input");
  const modalTaskId = document.getElementById("modal-task-id");
  const saveTaskButton = document.getElementById("save-task-button");

  // --- DATA MANAGEMENT (LOCAL STORAGE) ---

  // Function to get tasks from localStorage
  const getTasks = () => {
    const tasks = localStorage.getItem("tasks");
    return tasks ? JSON.parse(tasks) : [];
  };

  // Function to save tasks to localStorage
  const saveTasks = (tasks) => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  };

  // --- CORE LOGIC ---

  // Function to render tasks to the DOM as cards
  const renderTasks = () => {
    const tasks = getTasks();
    taskGrid.innerHTML = ""; // Clear the grid before rendering
    if (tasks.length === 0) {
      // Optional: You can add a placeholder message here
      return;
    }
    tasks.forEach((task) => {
      const card = document.createElement("div");
      card.className = `task-card ${task.completed ? "completed" : ""}`;
      card.dataset.id = task.id;

      card.innerHTML = `
                <div class="task-card-content">
                    <input class="form-check-input" type="checkbox" ${
                      task.completed ? "checked" : ""
                    }>
                    <span class="task-text">${task.text}</span>
                </div>
                <div class="task-actions">
                    <button class="btn-edit" title="Editar">
                        <i class="fas fa-pencil-alt"></i>
                    </button>
                    <button class="btn-delete" title="Eliminar">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
      taskGrid.appendChild(card);
    });
  };

  // Function to add a new task (logic remains the same)
  const addTask = (text) => {
    const tasks = getTasks();
    const newTask = {
      id: Date.now(),
      text: text,
      completed: false,
    };
    tasks.push(newTask);
    saveTasks(tasks);
    renderTasks();
  };

  // Function to toggle task completion status (logic remains the same)
  const toggleComplete = (id) => {
    const tasks = getTasks();
    const task = tasks.find((t) => t.id == id);
    if (task) {
      task.completed = !task.completed;
      saveTasks(tasks);
      renderTasks();
    }
  };

  // Function to delete a task (logic remains the same)
  const deleteTask = (id) => {
    let tasks = getTasks();
    tasks = tasks.filter((t) => t.id != id);
    saveTasks(tasks);
    renderTasks();
  };

  // Function to open the edit modal (logic remains the same)
  const openEditModal = (id) => {
    const tasks = getTasks();
    const task = tasks.find((t) => t.id == id);
    if (task) {
      modalTaskInput.value = task.text;
      modalTaskId.value = task.id;
      editModal.show();
    }
  };

  // Function to save the edited task (logic remains the same)
  const saveEditedTask = () => {
    const id = modalTaskId.value;
    const newText = modalTaskInput.value.trim();
    if (newText) {
      const tasks = getTasks();
      const task = tasks.find((t) => t.id == id);
      if (task) {
        task.text = newText;
        saveTasks(tasks);
        renderTasks();
        editModal.hide();
      }
    }
  };

  // --- EVENT LISTENERS ---

  // Handle form submission to add a new task (logic remains the same)
  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const taskText = taskInput.value.trim();
    if (taskText) {
      addTask(taskText);
      taskInput.value = "";
    }
  });

  // Handle clicks on the task grid (for completing, editing, or deleting)
  taskGrid.addEventListener("click", (e) => {
    const target = e.target;
    const card = target.closest(".task-card"); // Changed from li to .task-card
    if (!card) return;

    const id = card.dataset.id;

    // Toggle complete
    if (target.matches(".form-check-input") || target.matches(".task-text")) {
      toggleComplete(id);
    }

    // Delete task
    if (target.closest(".btn-delete")) {
      deleteTask(id);
    }

    // Edit task
    if (target.closest(".btn-edit")) {
      openEditModal(id);
    }
  });

  // Handle save button click in the modal (logic remains the same)
  saveTaskButton.addEventListener("click", saveEditedTask);

  // Initial render of tasks when the page loads
  renderTasks();
});
