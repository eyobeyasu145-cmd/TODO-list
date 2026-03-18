$(document).ready(function () {
  // DOM elements with error checking
  const input = $("#taskInput");
  const taskList = $("#taskList");
  const addTaskBtn = $("#addTask");
  const completeAllBtn = $("#completeAll");
  const clearCompletedBtn = $("#clearCompleted");
  const filterAllBtn = $("#filterAll");
  const filterActiveBtn = $("#filterActive");
  const filterCompletedBtn = $("#filterCompleted");

  // Check if all elements exist
  if (!input.length || !taskList.length || !addTaskBtn.length) {
    console.error("Required DOM elements not found");
    return;
  }

  let tasks = [];
  let currentFilter = "all";

  // Load tasks from localStorage
  loadTasks();

  // Event listeners
  input.on("keypress", function (event) {
    if (event.key === "Enter") {
      addTask();
    }
  });

  addTaskBtn.on("click", addTask);
  completeAllBtn.on("click", completeAllTasks);
  clearCompletedBtn.on("click", clearCompletedTasks);
  filterAllBtn.on("click", () => filterTasks("all"));
  filterActiveBtn.on("click", () => filterTasks("active"));
  filterCompletedBtn.on("click", () => filterTasks("completed"));

  function addTask() {
    const taskText = input.val().trim();
    if (taskText === "") {
      showFeedback("Please enter a task", "warning");
      return;
    }

    if (taskText.length > 100) {
      showFeedback("Task is too long (max 100 characters)", "warning");
      return;
    }

    const task = {
      id: Date.now(),
      text: taskText,
      completed: false,
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    input.val("");
    showFeedback("Task added successfully", "success");
  }

  function completeAllTasks() {
    if (tasks.length === 0) {
      showFeedback("No tasks to complete", "info");
      return;
    }

    const activeTasks = tasks.filter((task) => !task.completed);
    if (activeTasks.length === 0) {
      showFeedback("All tasks are already completed", "info");
      return;
    }

    activeTasks.forEach((task) => (task.completed = true));
    saveTasks();
    renderTasks();
    showFeedback("All tasks marked as completed", "success");
  }

  function clearCompletedTasks() {
    const completedCount = tasks.filter((task) => task.completed).length;
    if (completedCount === 0) {
      showFeedback("No completed tasks to clear", "info");
      return;
    }

    if (
      confirm(
        `Are you sure you want to clear ${completedCount} completed task(s)?`,
      )
    ) {
      tasks = tasks.filter((task) => !task.completed);
      saveTasks();
      renderTasks();
      showFeedback("Completed tasks cleared", "success");
    }
  }

  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    }
  }

  function deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
      const taskElement = $(`#task-${id}`);
      taskElement.css({
        opacity: 0,
        transform: "translateX(20px)",
        transition: "all 0.3s ease-out",
      });

      setTimeout(() => {
        tasks = tasks.filter((t) => t.id !== id);
        saveTasks();
        renderTasks();
        showFeedback("Task deleted", "success");
      }, 300);
    }
  }

  function editTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const newText = prompt("Edit task:", task.text);
    if (newText !== null && newText.trim() !== "") {
      task.text = newText.trim();
      saveTasks();
      renderTasks();
      showFeedback("Task updated", "success");
    }
  }

  function filterTasks(filter) {
    currentFilter = filter;
    // Update button states
    $(".btn-outline-secondary").removeClass("active");
    $(`#filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`).addClass(
      "active",
    );
    renderTasks();
  }

  function renderTasks() {
    taskList.empty();

    const filteredTasks = tasks.filter((task) => {
      if (currentFilter === "active") return !task.completed;
      if (currentFilter === "completed") return task.completed;
      return true;
    });

    if (filteredTasks.length === 0) {
      taskList.append(
        '<li class="text-center text-muted py-4">No tasks found</li>',
      );
      return;
    }

    filteredTasks.forEach((task) => {
      const li = $("<li>")
        .addClass("d-flex align-items-center p-3")
        .attr("id", `task-${task.id}`)
        .attr("role", "listitem");

      if (task.completed) {
        li.addClass("completed");
      }

      // Custom Checkbox
      const checkbox = $("<input>")
        .attr("type", "checkbox")
        .addClass("custom-checkbox")
        .prop("checked", task.completed)
        .on("change", () => toggleTask(task.id));

      // Task text
      const span = $("<span>")
        .addClass("task-text flex-grow-1 ms-3")
        .text(task.text)
        .on("dblclick", () => editTask(task.id));

      // Delete button
      const deleteBtn = $("<button>")
        .addClass("btn-delete ms-2")
        .attr("aria-label", "Delete task")
        .html('<svg xmlns="http://www.w3.org/2003/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>')
        .on("click", () => deleteTask(task.id));

      li.append(checkbox, span, deleteBtn);
      taskList.append(li);
    });
  }

  function saveTasks() {
    try {
      localStorage.setItem("todoTasks", JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks to localStorage:", e);
      showFeedback("Failed to save tasks", "error");
    }
  }

  function loadTasks() {
    try {
      const saved = localStorage.getItem("todoTasks");
      if (saved) {
        tasks = JSON.parse(saved);
        renderTasks();
      }
    } catch (e) {
      console.error("Failed to load tasks from localStorage:", e);
      tasks = [];
    }
  }

  function showFeedback(message, type) {
    // Simple feedback - could be enhanced with toast notifications
    const alertClass =
      type === "success"
        ? "alert-success"
        : type === "warning"
          ? "alert-warning"
          : type === "error"
            ? "alert-danger"
            : "alert-info";

    const alert =
      $(`<div class="alert ${alertClass} alert-dismissible fade show mt-3" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`);

    $(".container").prepend(alert);

    // Auto-dismiss after 3 seconds
    setTimeout(() => {
      alert.alert("close");
    }, 3000);
  }

  // Initial render
  renderTasks();
  filterTasks("all"); // Set initial filter
});
