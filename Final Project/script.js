// Task Manager Application
class TaskManager {
  constructor() {
    this.tasks = this.loadTasks()
    this.currentFilter = "all"
    this.init()
  }

  init() {
    this.cacheDOMElements()
    this.attachEventListeners()
    this.renderTasks()
    this.updateProgress()
  }

  cacheDOMElements() {
    this.taskInput = document.getElementById("taskInput")
    this.addTaskBtn = document.getElementById("addTaskBtn")
    this.taskList = document.getElementById("taskList")
    this.emptyState = document.getElementById("emptyState")
    this.progressBar = document.getElementById("progressBar")
    this.progressPercentage = document.getElementById("progressPercentage")
    this.completedCount = document.getElementById("completedCount")
    this.totalCount = document.getElementById("totalCount")
    this.filterBtns = document.querySelectorAll(".filter-btn")
  }

  attachEventListeners() {
    this.addTaskBtn.addEventListener("click", () => this.addTask())
    this.taskInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.addTask()
    })

    this.filterBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        this.filterBtns.forEach((b) => b.classList.remove("active"))
        e.target.classList.add("active")
        this.currentFilter = e.target.dataset.filter
        this.renderTasks()
      })
    })
  }

  loadTasks() {
    const tasks = localStorage.getItem("tasks")
    return tasks ? JSON.parse(tasks) : []
  }

  saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(this.tasks))
  }

  addTask() {
    const taskText = this.taskInput.value.trim()

    if (taskText === "") {
      this.taskInput.focus()
      this.taskInput.style.borderColor = "var(--danger)"
      setTimeout(() => {
        this.taskInput.style.borderColor = ""
      }, 500)
      return
    }

    const task = {
      id: Date.now(),
      text: taskText,
      completed: false,
      createdAt: new Date().toISOString(),
    }

    this.tasks.unshift(task)
    this.saveTasks()
    this.taskInput.value = ""
    this.renderTasks()
    this.updateProgress()
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter((task) => task.id !== id)
    this.saveTasks()
    this.renderTasks()
    this.updateProgress()
  }

  toggleTask(id) {
    const task = this.tasks.find((task) => task.id === id)
    if (task) {
      task.completed = !task.completed
      this.saveTasks()
      this.renderTasks()
      this.updateProgress()
    }
  }

  editTask(id, newText) {
    const task = this.tasks.find((task) => task.id === id)
    if (task && newText.trim() !== "") {
      task.text = newText.trim()
      this.saveTasks()
      this.renderTasks()
    }
  }

  getFilteredTasks() {
    switch (this.currentFilter) {
      case "completed":
        return this.tasks.filter((task) => task.completed)
      case "pending":
        return this.tasks.filter((task) => !task.completed)
      default:
        return this.tasks
    }
  }

  formatDate(dateString) {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      return `Today at ${date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`
    } else if (diffDays === 1) {
      return "Yesterday"
    } else if (diffDays < 7) {
      return `${diffDays} days ago`
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    }
  }

  renderTasks() {
    const filteredTasks = this.getFilteredTasks()

    if (filteredTasks.length === 0) {
      this.taskList.style.display = "none"
      this.emptyState.classList.add("show")
      return
    }

    this.taskList.style.display = "flex"
    this.emptyState.classList.remove("show")

    this.taskList.innerHTML = filteredTasks
      .map(
        (task) => `
            <div class="task-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
                <div class="task-checkbox ${task.completed ? "checked" : ""}" onclick="taskManager.toggleTask(${task.id})"></div>
                <div class="task-content">
                    <div class="task-text ${task.completed ? "completed" : ""}" id="text-${task.id}">${this.escapeHtml(task.text)}</div>
                    <input type="text" class="task-edit-input" id="edit-${task.id}" value="${this.escapeHtml(task.text)}" maxlength="200">
                    <div class="task-date">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M7 13C10.3137 13 13 10.3137 13 7C13 3.68629 10.3137 1 7 1C3.68629 1 1 3.68629 1 7C1 10.3137 3.68629 13 7 13Z" stroke="currentColor" stroke-width="1.5"/>
                            <path d="M7 3.5V7L9.5 8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                        </svg>
                        ${this.formatDate(task.createdAt)}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="taskManager.startEdit(${task.id})">Edit</button>
                    <button class="task-btn save-btn" id="save-${task.id}" onclick="taskManager.saveEdit(${task.id})">Save</button>
                    <button class="task-btn delete-btn" onclick="taskManager.deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `,
      )
      .join("")
  }

  startEdit(id) {
    const textElement = document.getElementById(`text-${id}`)
    const editInput = document.getElementById(`edit-${id}`)
    const saveBtn = document.getElementById(`save-${id}`)
    const editBtn = event.target

    textElement.classList.add("editing")
    editInput.classList.add("active")
    saveBtn.classList.add("active")
    editBtn.style.display = "none"
    editInput.focus()

    editInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.saveEdit(id)
      }
    })
  }

  saveEdit(id) {
    const editInput = document.getElementById(`edit-${id}`)
    const newText = editInput.value.trim()

    if (newText !== "") {
      this.editTask(id, newText)
    } else {
      this.renderTasks()
    }
  }

  updateProgress() {
    const total = this.tasks.length
    const completed = this.tasks.filter((task) => task.completed).length
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100)

    this.completedCount.textContent = completed
    this.totalCount.textContent = total
    this.progressPercentage.textContent = `${percentage}%`
    this.progressBar.style.width = `${percentage}%`
  }

  escapeHtml(text) {
    const div = document.createElement("div")
    div.textContent = text
    return div.innerHTML
  }
}

// Initialize the Task Manager
const taskManager = new TaskManager()
