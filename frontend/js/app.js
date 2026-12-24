import { checkHealth, request } from "./api.js";
import { login, logout, register,setSessionExpiredHandler, } from "./auth.js";

const statusText = document.querySelector("#connection-status");
const indicator = document.querySelector("#connection-indicator");
const errorMessage = document.querySelector("#error-message");
const retryButton = document.querySelector("#retry-health");
const loginForm = document.querySelector("#login-form");
const loginSubmit= document.querySelector("#login-submit")
const emailInput = document.querySelector("#login-email");
const passwordInput = document.querySelector("#login-password");
const loginError = document.querySelector("#login-error")
const loginSection = document.querySelector("#login-section")
const loginSuccess = document.querySelector("#login-success");
const dashboardSection = document.querySelector("#dashboard-section")
const welcomeMessage = document.querySelector("#welcome-message")
const logoutButton = document.querySelector("#logout-button")
const registerSection = document.querySelector("#register-section");
const registerForm = document.querySelector("#register-form");
const registerName = document.querySelector("#register-name");
const registerEmail = document.querySelector("#register-email");
const registerPassword = document.querySelector("#register-password");
const registerError = document.querySelector("#register-error");
const registerSuccess = document.querySelector("#register-success")
const registerSubmit = document.querySelector("#register-submit");
const showRegister = document.querySelector("#show-register");
const showLogin = document.querySelector("#show-login");
const projectsLoading = document.querySelector("#projects-loading");
const projectsError = document.querySelector("#projects-error");
const projectsEmpty = document.querySelector("#projects-empty");
const projectsList = document.querySelector("#projects-list");
const projectForm = document.querySelector("#project-form");
const projectName = document.querySelector("#project-name");
const projectDescription = document.querySelector("#project-description");
const projectSubmit = document.querySelector("#project-submit");
const projectFormError = document.querySelector("#project-form-error");
const projectFormSuccess = document.querySelector("#project-form-success");
const projectsSection = document.querySelector("#projects-section");
const projectDetailsSection = document.querySelector("#project-details-section");
const projectDetailsActions = document.querySelector("#project-detail-actions");
const backToProjects = document.querySelector("#back-to-projects");
const detailProjectName = document.querySelector("#detail-project-name");
const detailProjectDescription = document.querySelector("#detail-project-description");
const detailProjectId = document.querySelector("#detail-project-id");
const detailProjectCreated = document.querySelector("#detail-project-created");
const detailProjectUpdated = document.querySelector("#detail-project-updated");
const projectDetailsError = document.querySelector("#project-details-error");
const editProjectButton = document.querySelector("#edit-project-button");
const editProjectForm = document.querySelector("#edit-project-form");
const editProjectName = document.querySelector("#edit-project-name");
const editProjectDescription = document.querySelector("#edit-project-description");
const editProjectError = document.querySelector("#edit-project-error");
const editProjectSuccess = document.querySelector("#edit-project-success");
const editProjectSubmit = document.querySelector("#edit-project-submit");
const cancelEditProject = document.querySelector("#cancel-edit-project");
const deleteProjectButton = document.querySelector("#delete-project-button");
const projectsPagination = document.querySelector("#projects-pagination");
const previousProjectsButton = document.querySelector("#previous-projects");
const nextProjectsButton = document.querySelector("#next-projects");
const projectsPageInfo = document.querySelector("#projects-page-info")
const taskForm = document.querySelector("#task-form");
const taskTitle = document.querySelector("#task-title");
const taskDescription = document.querySelector("#task-description");
const taskSubmit = document.querySelector("#task-submit");
const taskFormError = document.querySelector("#task-form-error");
const taskFormSuccess = document.querySelector("#task-form-success");
const tasksLoading = document.querySelector("#tasks-loading");
const tasksError = document.querySelector("#tasks-error");
const tasksEmpty = document.querySelector("#tasks-empty");
const tasksBoard = document.querySelector("#tasks-board");
const todoTasks = document.querySelector("#todo-tasks");
const inProgressTasks = document.querySelector("#in-progress-tasks");
const doneTasks = document.querySelector("#done-tasks");
const todoCount = document.querySelector("#todo-count");
const inProgressCount = document.querySelector("#in-progress-count");
const doneCount = document.querySelector("#done-count");
const editTaskForm = document.querySelector("#edit-task-form");
const editTaskTitle = document.querySelector("#edit-task-title");
const editTaskDescription = document.querySelector("#edit-task-description");
const editTaskError = document.querySelector("#edit-task-error");
const editTaskSuccess = document.querySelector("#edit-task-success");
const editTaskSubmit = document.querySelector("#edit-task-submit");
const cancelEditTask = document.querySelector("#cancel-edit-task");


function returnToLoginScreen() {
  loginForm.reset();

  loginError.hidden = true;
  loginSuccess.hidden = true;

  dashboardSection.hidden = true;
  loginSection.hidden = false;
}

// Register the application's response to session expiry.
setSessionExpiredHandler(returnToLoginScreen);

let selectedProjectId = null;
const PROJECTS_PER_PAGE = 20;
let currentOffset = 0;
let hasMoreProjects = false;
let tasks = [];
let selectedTaskId = null;
const TASKS_PER_PAGE = 100;

loginForm.addEventListener("submit", async(event)=> {
  event.preventDefault();
  loginSuccess.hidden = true;
  loginError.hidden = true;
  loginSubmit.disabled = true;
  loginSubmit.textContent = "Logging in...";
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  try {
    const user = await login({
      email: email,
      password: password
  });
  welcomeMessage.textContent = `Welcome, ${user.display_name}!`;
  loginSection.hidden = true;
  dashboardSection.hidden = false;
  console.log("Login successful. About to load projects.");
  await loadProjects();
  } catch (error){
    loginError.textContent = error.message;
    loginError.hidden = false;
  } finally{
    loginSubmit.disabled = false;
    loginSubmit.textContent = "Login";
  }
});

registerForm.addEventListener("submit", async(event) => {
  event.preventDefault();
  registerSubmit.disabled = true;
  registerError.hidden = true;
  loginSuccess.hidden = true;
  registerSubmit.textContent = "Creating account...";
  const displayName = registerName.value.trim();
  const email = registerEmail.value.trim();
  const password = registerPassword.value;
  try{
    await register({
      display_name : displayName,
      email : email,
      password : password,
    })
    loginSuccess.textContent = "Account created successfully! Please log in.";
    loginSuccess.hidden = false;
    loginError.hidden = true;
    registerForm.reset()
    registerSection.hidden = true;
    loginSection.hidden = false;
  }catch (error){
    registerError.textContent = error.message;
    registerError.hidden = false;
  }finally{
    registerSubmit.disabled = false;
    registerSubmit.textContent = "Register User";
  }
})

//this brings all the projects of the user
async function loadProjects() {
  console.log("1. loadProjects started");
  projectsSection.hidden = false;
  projectDetailsSection.hidden = true;
  projectsLoading.hidden = false;
  projectsError.hidden = true;
  projectsEmpty.hidden = true;
  projectFormSuccess.hidden = true;
  projectsList.replaceChildren();
  try {
    console.log("2. Sending projects request");

    const result = await request(`/api/v1/projects?limit=${PROJECTS_PER_PAGE}&offset=${currentOffset}`);

    console.log("3. Projects API response:", result);
    
    if (!result || !Array.isArray(result.items)) {
      throw new Error("Unexpected projects API response format");
    }
    
    hasMoreProjects = result.has_more;
    const currentPage = Math.floor(currentOffset / PROJECTS_PER_PAGE) + 1;
    projectsPagination.hidden = false;
    previousProjectsButton.disabled = currentOffset === 0;
    nextProjectsButton.disabled = !hasMoreProjects;

    projectsPageInfo.textContent = `Page ${currentPage}`


    if (result.items.length === 0) {
      console.log("4. No projects found");
      projectsEmpty.hidden = false;
      projectsPagination.hidden = true;
      return;
    }

    for (const project of result.items) {
    const projectElement = document.createElement("article");
    const projectNameButton = document.createElement("button");
    const projectDescription = document.createElement("p");

  // Style the project card
    projectElement.classList.add("project-card");

  // Project name button
    projectNameButton.type = "button";
    projectNameButton.classList.add("project-card-title");
    projectNameButton.textContent = project.name;

    projectNameButton.setAttribute(
      "aria-label",
      `Open project: ${project.name}`
    );

    projectNameButton.addEventListener("click", () => {
      openProjectDetails(project.id);
    });

  // Project description
    projectDescription.classList.add("project-card-description");
    projectDescription.textContent =
      project.description || "No description provided.";

  // Assemble and render card
    projectElement.append(projectNameButton, projectDescription);
    projectsList.append(projectElement);
  }

    console.log("4. Projects rendered");
  } catch (error) {
    console.error("Projects loading failed:", error);
    projectsError.textContent = error.message;
    projectsError.hidden = false;
  } finally {
    projectsLoading.hidden = true;
    console.log("5. Projects loading finished");
  }
}

//this brings all the tasks of the projects of the user
async function loadTasks(projectId) {
  tasksLoading.hidden = false;
  tasksError.hidden = true;
  tasksEmpty.hidden = true;
  tasksBoard.hidden = true;

  tasks = [];
  const loadedTasks = [];
  let offset = 0;
  try {
    while(true) {
      const result = await request(
        `/api/v1/projects/${projectId}/tasks?limit=${TASKS_PER_PAGE}&offset=${offset}`
      );
      if (
        !result ||
        !Array.isArray(result.items) ||
        typeof result.has_more !== "boolean"
      ) {
        throw new Error("Unexpected tasks API response format");
      }
      loadedTasks.push(...result.items);
      if (!result.has_more) {
        break;
      }
      offset += TASKS_PER_PAGE;
      if (result.items.length === 0) {
        throw new Error("Unexpected empty task bacth");
      }
    }
    tasks = loadedTasks;
    console.log("Tasks loaded:", tasks.length);
    renderTasks()
  } catch (error) {
    console.error("Tasks loading failed", error);

    tasks = [];
    tasksError.textContent = error.message;
    tasksError.hidden = false;
  } finally {
    tasksLoading.hidden = true;
  }
}

function renderTasks() {
  todoTasks.replaceChildren();
  inProgressTasks.replaceChildren();
  doneTasks.replaceChildren();
  const todo = tasks.filter(task => task.status === "todo");
  const inProgress = tasks.filter(task => task.status === "in_progress");
  const done = tasks.filter(task => task.status === "done");
  todoCount.textContent = todo.length;
  inProgressCount.textContent = inProgress.length;
  doneCount.textContent = done.length;
  
  if (tasks.length === 0) {
    tasksBoard.hidden = true;
    tasksEmpty.hidden = false;
    return;
  }
  tasksBoard.hidden = false;
  tasksEmpty.hidden = true;

  renderTaskColumn(todo, todoTasks);
  renderTaskColumn(inProgress, inProgressTasks);
  renderTaskColumn(done, doneTasks);
}



function renderTaskColumn(taskItems, container) {
  for (const task of taskItems) {
    const card = document.createElement("article");
    card.classList.add("task-card");

    const title = document.createElement("h4");
    title.classList.add("task-card-title");
    title.textContent = task.title;

    const description = document.createElement("p");
    description.classList.add("task-card-description");
    description.textContent =
      task.description || "No description provided.";

    // Status control
    const statusGroup = document.createElement("div");
    statusGroup.classList.add("task-status-group");

    const statusLabel = document.createElement("label");
    statusLabel.textContent = "Status";
    statusLabel.classList.add("task-status-label");

    const statusSelect = document.createElement("select");
    statusSelect.classList.add("task-status-select");
    statusSelect.setAttribute(
      "aria-label",
      `Status for task: ${task.title}`
    );

    const statusOptions = [
      { value: "todo", label: "To Do" },
      { value: "in_progress", label: "In Progress" },
      { value: "done", label: "Done" }
    ];

    for (const option of statusOptions) {
      const optionElement = document.createElement("option");
      optionElement.value = option.value;
      optionElement.textContent = option.label;
      statusSelect.append(optionElement);
    }

    statusSelect.value = task.status;

    // Error feedback for status updates
    const statusError = document.createElement("p");
    statusError.classList.add("error-message");
    statusError.setAttribute("role", "alert");
    statusError.hidden = true;

    // Handle status changes
    statusSelect.addEventListener("change", async () => {
      await updateTaskStatus(task, statusSelect, statusError);
    });

    statusGroup.append(statusLabel, statusSelect, statusError);

    // Actions container
    const actions = document.createElement("div");
    actions.classList.add("task-card-actions");

    // Edit button
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.classList.add("button", "button-secondary");
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      openEditTaskForm(task);
    });

    actions.append(editButton);

    // Assemble task card
    card.append(title, description, statusGroup, actions);
    container.append(card);
  }
}

async function updateTaskStatus(task, statusSelect, statusError) {
  // Preserve the currently displayed status.
  const previousStatus = task.status;
  const newStatus = statusSelect.value;

  // Clear previous error.
  statusError.hidden = true;

  // Prevent duplicate requests.
  statusSelect.disabled = true;

  try {
    const updatedTask = await request(
      `/api/v1/projects/${selectedProjectId}/tasks/${task.id}`,
      {
        method: "PATCH",
        body: {
          status: newStatus
        }
      }
    );

    // Update local task state only after API success.
    task.status = updatedTask.status;

    // Re-render so the task moves to its new column.
    renderTasks();

  } catch (error) {
    console.error("Task status update failed:", error);

    // Restore the previously displayed status.
    statusSelect.value = previousStatus;

    statusError.textContent = error.message;
    statusError.hidden = false;

  } finally {
    statusSelect.disabled = false;
  }
}

function openEditTaskForm(task) {
  selectedTaskId = task.id;
  editTaskTitle.value = task.title;
  editTaskDescription.value = task.description || "";

  editTaskError.hidden = true;
  editTaskSuccess.hidden = true;
  taskForm.hidden = true;
  editTaskForm.hidden = false;
}

editTaskForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  editTaskError.hidden = true;
  editTaskSuccess.hidden = true;
  editTaskSubmit.disabled = true;
  editTaskSubmit.textContent = "Saving changes...";
  
  const title = editTaskTitle.value.trim();
  const description = editTaskDescription.value.trim();

  try {
    await request(
      `/api/v1/projects/${selectedProjectId}/tasks/${selectedTaskId}`,
      {
        method: "PATCH",
        body: {
          title: title,
          description: description || null
        }
      }
    );
    editTaskForm.hidden = true;
    taskForm.hidden = false;
    await loadTasks(selectedProjectId);
  } catch (error) {
    console.error("Task update failed");
    editTaskError.textContent = error.message;
    editTaskError.hidden = false;
  } finally {
    editTaskSubmit.disabled = false;
    editTaskSubmit.textContent = "Save Changes";
  }
});

taskForm.addEventListener("submit", async (event) => {
  console.log("TASK FORM SUBMITTED");
  event.preventDefault();
  console.log("TASK FORM SUBMITTED");
  console.log("Selected project ID:", selectedProjectId);
  console.log("Task title:", taskTitle.value);
  // Clear previous messages
  taskFormError.hidden = true;
  taskFormSuccess.hidden = true;

  // Read form values
  const title = taskTitle.value.trim();
  const description = taskDescription.value.trim();

  // Prevent duplicate submissions
  taskSubmit.disabled = true;
  taskSubmit.textContent = "Creating...";

  try {
    console.log("Sending POST request to create task...");
    const result = await request(
      `/api/v1/projects/${selectedProjectId}/tasks`,
      {
        method: "POST",
        body: {
          title: title,
          description: description || null
        }
      }
    );

    console.log("Task created:", result);

    taskForm.reset();

    taskFormSuccess.textContent = "Task created successfully.";
    taskFormSuccess.hidden = false;

    // Refresh the Kanban board
    await loadTasks(selectedProjectId);

  } catch (error) {
    console.error("Task creation failed:", error);

    taskFormError.textContent = error.message;
    taskFormError.hidden = false;

  } finally {
    taskSubmit.disabled = false;
    taskSubmit.textContent = "Create task";
  }
});


//this brings out the details of the project when a project is selected
async function openProjectDetails(projectID) {
  selectedProjectId = projectID
  projectDetailsError.hidden = true;
  //clear details from any previously selected proejcts
  detailProjectName.textContent = "";
  detailProjectDescription.textContent = "";
  detailProjectId.textContent = "";
  detailProjectCreated.textContent = "";
  detailProjectUpdated.textContent = "";

  projectsSection.hidden = true;
  projectDetailsSection.hidden = false;

  try {
    const project = await request(`/api/v1/projects/${projectID}`);
    
    detailProjectName.textContent = project.name;
    detailProjectDescription.textContent = project.description || "No description is provided";
    detailProjectId.textContent = project.id;
    detailProjectCreated.textContent = new Date(project.created_at).toLocaleString();
    detailProjectUpdated.textContent = new Date(project.updated_at).toLocaleString();
    await loadTasks(projectID);
  } catch (error){
    projectDetailsError.textContent = error.message;
    projectDetailsError.hidden = false;
  }
}

//this create the project form by POSTing the deatils
projectForm.addEventListener("submit", async(event)=> {
  console.log("CREATE PROJECT FORM SUBMITTED");
  event.preventDefault();

  projectFormError.hidden = true;
  projectFormSuccess.hidden = true;

  projectSubmit.disabled = true;
  projectSubmit.textContent = "Creating Project....";

  const name = projectName.value.trim();
  const description = projectDescription.value.trim();

  try{
    await request("/api/v1/projects",{
      method: "POST",
      body:{
        name: name,
        description: description || null,
      },
  });
    projectForm.reset();
    projectFormSuccess.textContent = "Project created successfully!";
    projectFormSuccess.hidden = false;
    currentOffset = 0;
    await loadProjects();
  }catch (error){
    projectFormError.textContent = error.message;
    projectFormError.hidden = false;
  }finally{
    projectSubmit.disabled = false;
    projectSubmit.textContent = "Create Project";
  }
});

// Manual logout
logoutButton.addEventListener("click", () => {
  logout();
  returnToLoginScreen();
});

//for create account
showRegister.addEventListener("click", (event) => {
  event.preventDefault();
  loginForm.reset()
  loginError.hidden = true;
  loginSuccess.hidden = true;
  loginSection.hidden = true;
  registerSection.hidden = false;
  registerError.hidden = true;
});
//for login
showLogin.addEventListener("click", (event) => {
  event.preventDefault();
  registerForm.reset()
  registerError.hidden = true;
  registerSection.hidden = true;
  registerSuccess.hidden = true;
  loginSection.hidden = false;
  loginError.hidden = true;
  loginSuccess.hidden = true;
})

//back to projects
backToProjects.addEventListener("click", () => {
  projectDetailsSection.hidden = true;
  projectsSection.hidden = false;
  projectDetailsError.hidden = true;
});

// Edit project button
editProjectButton.addEventListener("click", () => {
  // Populate the form with current project details
  editProjectName.value = detailProjectName.textContent;

  editProjectDescription.value =
    detailProjectDescription.textContent === "No description provided."
      ? ""
      : detailProjectDescription.textContent;

  // Hide project actions while editing
  projectDetailsActions.hidden = true;

  // Clear previous messages
  editProjectError.hidden = true;
  editProjectSuccess.hidden = true;

  // Show edit form
  editProjectForm.hidden = false;
}); 

// Submit edited project details
editProjectForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  editProjectError.hidden = true;

  editProjectSubmit.disabled = true;
  editProjectSubmit.textContent = "Saving changes...";

  const name = editProjectName.value.trim();
  const description = editProjectDescription.value.trim();

  try {
    await request(`/api/v1/projects/${selectedProjectId}`, {
      method: "PATCH",
      body: {
        name: name,
        description: description || null,
      },
    });

    editProjectForm.hidden = true;
    projectDetailsActions.hidden = false;

    await openProjectDetails(selectedProjectId);

  } catch (error) {
    editProjectError.textContent = error.message;
    editProjectError.hidden = false;

  } finally {
    editProjectSubmit.disabled = false;
    editProjectSubmit.textContent = "Save Changes";
  }
});


// Cancel project changes
cancelEditProject.addEventListener("click", () => {
  editProjectForm.hidden = true;
  editProjectForm.reset();

  projectDetailsActions.hidden = false;

  editProjectError.hidden = true;
  editProjectSuccess.hidden = true;
});

// Delete project
deleteProjectButton.addEventListener("click", async () => {
  projectDetailsError.hidden = true;

  const confirmed = window.confirm(
    "Are you sure you want to delete this project? This will also delete all its tasks."
  );

  if (!confirmed) {
    return;
  }

  deleteProjectButton.disabled = true;
  deleteProjectButton.textContent = "Deleting...";

  try {
    await request(`/api/v1/projects/${selectedProjectId}`, {
      method: "DELETE",
    });

    selectedProjectId = null;

    projectDetailsSection.hidden = true;
    projectsSection.hidden = false;

    currentOffset = 0;
    await loadProjects();

  } catch (error) {
    projectDetailsError.textContent = error.message;
    projectDetailsError.hidden = false;

  } finally {
    deleteProjectButton.disabled = false;
    deleteProjectButton.textContent = "Delete Project";
  }
});

//pagination eventlisteners
previousProjectsButton.addEventListener("click", async () => {
  if (currentOffset === 0) {
    return;
  }
  currentOffset -= PROJECTS_PER_PAGE;
  await loadProjects();
});

nextProjectsButton.addEventListener("click", async () => {
  if (!hasMoreProjects) {
    return;
  }
  currentOffset += PROJECTS_PER_PAGE;
  await loadProjects();
});

//api checkpoint
async function verifyConnection() {
  retryButton.disabled = true;
  errorMessage.hidden = true;
  statusText.textContent = "Checking API connection…";
  indicator.classList.remove("is-online", "is-offline");

  try {
    const result = await checkHealth();
    statusText.textContent = `API is reachable (${result?.status ?? "healthy"}).`;
    indicator.classList.add("is-online");
  } catch (error) {
    statusText.textContent = "API connection unavailable.";
    indicator.classList.add("is-offline");
    errorMessage.textContent = error.message;
    errorMessage.hidden = false;
  } finally {
    retryButton.disabled = false;
  }
}

retryButton.addEventListener("click", verifyConnection);
verifyConnection();
