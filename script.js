
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const taskSubject = document.getElementById("taskSubject");
const addTaskBtn = document.getElementById("addTaskBtn");

const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const totalSubjects = document.getElementById("totalSubjects");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const subjectInput = document.getElementById("subjectInput");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectList = document.getElementById("subjectList");

const priorityFilter = document.getElementById("priorityFilter");
const statusFilter = document.getElementById("statusFilter");
const searchInput = document.getElementById("searchInput");

const calendarList = document.getElementById("calendarList");


// ==========================================
// 2. TASK STATISTICS
// ==========================================

function updateStats() {

    const allTasks = taskList.children.length;
    let completed = 0;

    for (let i = 0; i < allTasks; i++) {

        if (taskList.children[i].dataset.completed === "true") {
            completed++;
        }

    }

    const pending = allTasks - completed;

    totalTasks.textContent = allTasks;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    let percentage = 0;

    if (allTasks > 0) {
        percentage = Math.round((completed / allTasks) * 100);
    }

    progressFill.style.width = percentage + "%";
    progressText.textContent = percentage + "% completed";

}


// ==========================================
// 3. SAVE TASKS
// ==========================================

function saveTasks() {

    const tasks = [];

    for (let i = 0; i < taskList.children.length; i++) {

        const task = taskList.children[i];

        tasks.push({

            id: task.dataset.id,
            text: task.querySelector(".task-name").textContent,
            completed: task.dataset.completed === "true",
            priority: task.dataset.priority,
            dueDate: task.dataset.dueDate,
            subject: task.dataset.subject

        });

    }

    localStorage.setItem("tasks", JSON.stringify(tasks));

}


// ==========================================
// 4. DISPLAY A TASK
// ==========================================

function displayTask(taskData) {

    const newTask = document.createElement("div");

    newTask.classList.add("task-card");

    newTask.dataset.id = taskData.id;
    newTask.dataset.completed = String(taskData.completed);
    newTask.dataset.priority = taskData.priority || "Medium";
    newTask.dataset.dueDate = taskData.dueDate || "";
    newTask.dataset.subject = taskData.subject || "";


    // Task name

    const taskName = document.createElement("p");

    taskName.classList.add("task-name");
    taskName.textContent = taskData.text;


    // Priority label

    const priorityLabel = document.createElement("span");

    const priority = taskData.priority || "Medium";

    priorityLabel.classList.add("priority", priority.toLowerCase());
    priorityLabel.textContent = priority + " Priority";


    // Due date label

    const dueDateLabel = document.createElement("span");

    dueDateLabel.classList.add("due-date");

    if (taskData.dueDate) {

        dueDateLabel.textContent = "Due: " + taskData.dueDate;

    } else {

        dueDateLabel.textContent = "No due date";

    }


    // Subject label

    const subjectLabel = document.createElement("span");

    subjectLabel.classList.add("task-subject");

    subjectLabel.textContent = taskData.subject || "No Subject";


    // Complete button

    const completeBtn = document.createElement("button");

    completeBtn.textContent = taskData.completed
        ? "Completed"
        : "Complete";

    if (taskData.completed) {

        taskName.style.textDecoration = "line-through";
        taskName.style.color = "#94a3b8";

        completeBtn.disabled = true;

    }

    completeBtn.addEventListener("click", function() {

        newTask.dataset.completed = "true";

        taskName.style.textDecoration = "line-through";
        taskName.style.color = "#94a3b8";

        completeBtn.textContent = "Completed";
        completeBtn.disabled = true;

        updateStats();
        saveTasks();
        filterTasks();
        updateCalendar();

    });


    // Edit button

    const editBtn = document.createElement("button");

    editBtn.textContent = "Edit";

    editBtn.addEventListener("click", function() {

        const updatedText = prompt("Edit your task:", taskName.textContent);

        if (updatedText === null) {
            return;
        }

        if (updatedText.trim() === "") {
            alert("Task name cannot be empty!");
            return;
        }

        taskName.textContent = updatedText.trim();

        saveTasks();
        filterTasks();
        updateCalendar();

    });


    // Delete button

    const deleteBtn = document.createElement("button");

    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", function() {

        newTask.remove();

        updateStats();
        saveTasks();
        updateCalendar();

    });


    // Add everything to task card

    newTask.appendChild(taskName);
    newTask.appendChild(priorityLabel);
    newTask.appendChild(dueDateLabel);
    newTask.appendChild(subjectLabel);
    newTask.appendChild(completeBtn);
    newTask.appendChild(editBtn);
    newTask.appendChild(deleteBtn);

    taskList.appendChild(newTask);

}


// ==========================================
// 5. ADD A NEW TASK
// ==========================================

addTaskBtn.addEventListener("click", function() {

    const taskText = taskInput.value.trim();

    if (taskText === "") {

        alert("Please enter a task!");
        return;

    }

    const taskData = {

        id: Date.now().toString() + Math.random().toString(16).slice(2),
        text: taskText,
        completed: false,
        priority: taskPriority.value,
        dueDate: taskDueDate.value,
        subject: taskSubject.value

    };

    displayTask(taskData);

    taskInput.value = "";
    taskDueDate.value = "";
    taskPriority.value = "Medium";
    taskSubject.value = "";

    updateStats();
    saveTasks();
    filterTasks();
    updateCalendar();

});


// ==========================================
// 6. LOAD SAVED TASKS
// ==========================================

function loadTasks() {

    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks !== null) {

        const tasks = JSON.parse(savedTasks);

        for (let i = 0; i < tasks.length; i++) {

            // Support tasks saved by older versions

            if (!tasks[i].id) {
                tasks[i].id = Date.now().toString() + i;
            }

            displayTask(tasks[i]);

        }

    }

    updateStats();

}


// ==========================================
// 7. FILTER AND SEARCH TASKS
// ==========================================

function filterTasks() {

    const selectedPriority = priorityFilter.value;
    const selectedStatus = statusFilter.value;
    const searchText = searchInput.value.toLowerCase().trim();

    for (let i = 0; i < taskList.children.length; i++) {

        const task = taskList.children[i];

        const taskPriorityValue = task.dataset.priority;
        const isCompleted = task.dataset.completed === "true";

        const taskName = task.querySelector(".task-name")
            .textContent.toLowerCase();

        let priorityMatch = true;
        let statusMatch = true;

        // Priority filter

        if (selectedPriority !== "All") {

            priorityMatch = taskPriorityValue === selectedPriority;

        }

        // Status filter

        if (selectedStatus === "Completed") {

            statusMatch = isCompleted;

        } else if (selectedStatus === "Pending") {

            statusMatch = !isCompleted;

        }

        // Search filter

        const searchMatch = taskName.includes(searchText);

        if (priorityMatch && statusMatch && searchMatch) {

            task.style.display = "flex";

        } else {

            task.style.display = "none";

        }

    }

}

priorityFilter.addEventListener("change", filterTasks);
statusFilter.addEventListener("change", filterTasks);
searchInput.addEventListener("input", filterTasks);


// ==========================================
// 8. SUBJECT STATISTICS
// ==========================================

function updateSubjectStats() {

    totalSubjects.textContent = subjectList.children.length;

}


// ==========================================
// 9. UPDATE SUBJECT DROPDOWN
// ==========================================

function updateSubjectDropdown() {

    const selectedValue = taskSubject.value;

    taskSubject.innerHTML = '<option value="">No Subject</option>';

    for (let i = 0; i < subjectList.children.length; i++) {

        const subjectName = subjectList.children[i]
            .querySelector("p").textContent;

        const option = document.createElement("option");

        option.value = subjectName;
        option.textContent = subjectName;

        taskSubject.appendChild(option);

    }

    taskSubject.value = selectedValue;

}


// ==========================================
// 10. SAVE SUBJECTS
// ==========================================

function saveSubjects() {

    const subjects = [];

    for (let i = 0; i < subjectList.children.length; i++) {

        subjects.push(
            subjectList.children[i].querySelector("p").textContent
        );

    }

    localStorage.setItem("subjects", JSON.stringify(subjects));

}


// ==========================================
// 11. DISPLAY A SUBJECT
// ==========================================

function displaySubject(subjectName) {

    const subjectCard = document.createElement("div");

    subjectCard.classList.add("subject-card");

    const subjectText = document.createElement("p");

    subjectText.textContent = subjectName;

    const deleteBtn = document.createElement("button");

    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", function() {

        const confirmDelete = confirm(
            "Delete this subject? Tasks associated with it will become unassigned."
        );

        if (!confirmDelete) {
            return;
        }

        // Remove subject association from its tasks

        for (let i = 0; i < taskList.children.length; i++) {

            const task = taskList.children[i];

            if (task.dataset.subject === subjectName) {

                task.dataset.subject = "";

                task.querySelector(".task-subject").textContent = "No Subject";

            }

        }

        subjectCard.remove();

        saveSubjects();
        saveTasks();
        updateSubjectStats();
        updateSubjectDropdown();

    });

    subjectCard.appendChild(subjectText);
    subjectCard.appendChild(deleteBtn);

    subjectList.appendChild(subjectCard);

    updateSubjectStats();
    updateSubjectDropdown();

}


// ==========================================
// 12. ADD A SUBJECT
// ==========================================

addSubjectBtn.addEventListener("click", function() {

    const subjectName = subjectInput.value.trim();

    if (subjectName === "") {

        alert("Please enter a subject name!");
        return;

    }

    // Prevent duplicate subjects

    for (let i = 0; i < subjectList.children.length; i++) {

        const existingName = subjectList.children[i]
            .querySelector("p").textContent.toLowerCase();

        if (existingName === subjectName.toLowerCase()) {

            alert("This subject already exists!");
            return;

        }

    }

    displaySubject(subjectName);

    subjectInput.value = "";

    saveSubjects();

});


// ==========================================
// 13. LOAD SAVED SUBJECTS
// ==========================================

function loadSubjects() {

    const savedSubjects = localStorage.getItem("subjects");

    if (savedSubjects !== null) {

        const subjects = JSON.parse(savedSubjects);

        for (let i = 0; i < subjects.length; i++) {

            displaySubject(subjects[i]);

        }

    }

    updateSubjectStats();
    updateSubjectDropdown();

}


// ==========================================
// 14. UPDATE CALENDAR
// ==========================================

function updateCalendar() {

    calendarList.innerHTML = "";

    const tasksWithDates = [];

    for (let i = 0; i < taskList.children.length; i++) {

        const task = taskList.children[i];

        if (task.dataset.dueDate !== "") {

            tasksWithDates.push({

                text: task.querySelector(".task-name").textContent,
                dueDate: task.dataset.dueDate,
                completed: task.dataset.completed === "true",
                priority: task.dataset.priority

            });

        }

    }

    // Sort tasks by due date

    tasksWithDates.sort(function(a, b) {

        return a.dueDate.localeCompare(b.dueDate);

    });

    if (tasksWithDates.length === 0) {

        calendarList.textContent = "No upcoming deadlines. Add a due date to a task!";

        return;

    }

    for (let i = 0; i < tasksWithDates.length; i++) {

        const item = document.createElement("div");

        item.classList.add("calendar-item");

        const taskText = document.createElement("p");

        taskText.textContent = tasksWithDates[i].text;

        const dateText = document.createElement("p");

        dateText.textContent = "Due: " + tasksWithDates[i].dueDate;

        const statusText = document.createElement("p");

        statusText.textContent = tasksWithDates[i].completed
            ? "Completed"
            : "Pending";

        if (tasksWithDates[i].completed) {

            item.classList.add("calendar-completed");

        }

        item.appendChild(taskText);
        item.appendChild(dateText);
        item.appendChild(statusText);

        calendarList.appendChild(item);

    }

}


// ==========================================
// 15. STUDY TIMER
// ==========================================

let timerSeconds = 25 * 60;
let timerInterval = null;

const timerDisplay = document.getElementById("timerDisplay");
const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");
const timerStatus = document.getElementById("timerStatus");


// Display timer

function updateTimerDisplay() {

    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

}


// Start timer

startTimerBtn.addEventListener("click", function() {

    if (timerInterval !== null) {
        return;
    }

    if (timerSeconds === 0) {
        timerSeconds = 25 * 60;
    }

    timerStatus.textContent = "Focus session in progress!";

    timerInterval = setInterval(function() {

        timerSeconds--;

        updateTimerDisplay();

        if (timerSeconds <= 0) {

            clearInterval(timerInterval);
            timerInterval = null;

            timerStatus.textContent = "Session complete! Great work!";

            alert("Your 25-minute study session is complete!");

        }

    }, 1000);

});


// Pause timer

pauseTimerBtn.addEventListener("click", function() {

    clearInterval(timerInterval);

    timerInterval = null;

    timerStatus.textContent = "Timer paused.";

});


// Reset timer

resetTimerBtn.addEventListener("click", function() {

    clearInterval(timerInterval);

    timerInterval = null;

    timerSeconds = 25 * 60;

    updateTimerDisplay();

    timerStatus.textContent = "Ready to focus?";

});


// ==========================================
// 16. INITIALISE WEBSITE
// ==========================================

loadTasks();
loadSubjects();

filterTasks();
updateCalendar();
updateTimerDisplay();
