const userInput = document.querySelector(".todo-input");
const todoList = document.querySelector(".todolist");
const editModal = document.querySelector(".modal");
const backdrop = document.querySelector(".backdrop");
const confirmationModal = document.querySelector(".modal--confirmation");
const clearAllBtn = document.querySelector(".clear-all");
const todoContainer = document.querySelector(".todo-container");
const themeIcon = document.querySelector(".moon-icon");

export function todoRenderList(todos) {
  let result = "";
  todos.forEach((todo) => {
    result += `<li class="todo">
          <p class="todo__title ${todo.isCompleted && "completed"}" >${
            todo.title
          }</p>
          <span class="todo__createdAt">${new Date(
            todo.createdAt,
          ).toLocaleDateString("fa-IR")}</span>
          <button class="todo__check" data-todo-id=${
            todo.id
          }><i class="far fa-check-square"></i></button>
          <button class="todo__edit" data-todo-id=${
            todo.id
          }><i class="fa-solid fa-pen"></i></button>
          <button class="todo__remove" data-todo-id=${
            todo.id
          }><i class="far fa-trash-alt"></i></button>
        </li>`;
  });

  todoList.innerHTML = result;
  userInput.value = "";
}

export function showToast(title, message) {
  let result = `<div class="toast-alert">
      <h2 class="toast-header">${title}</h2>
      <p class="toast-desc">${message}</p>
    </div>`;

  document.body.insertAdjacentHTML("beforeend", result);

  setTimeout(() => {
    const toast = document.querySelector(".toast-alert");

    if (toast) {
      toast.classList.add("toast-hidden");

      toast.addEventListener("transitionend", () => {
        toast.remove();
      });
    }
  }, 2000);

  userInput.focus();
}

export function showEditModal() {
  editModal.classList.remove("hidden");
  backdrop.classList.remove("hidden");
}

export function addHiddenClassToModal() {
  editModal.classList.add("hidden");
  confirmationModal.classList.add("hidden");
  backdrop.classList.add("hidden");
}

export function showConfirmationModal() {
  confirmationModal.classList.remove("hidden");
  backdrop.classList.remove("hidden");
}

export function toggleClearAllVisibility(todos) {
  if (todos.length > 0) {
    clearAllBtn.classList.remove("hidden");
  } else {
    clearAllBtn.classList.add("hidden");
  }
}

export function ifTodoListEmpty(todos) {
  const existingEmptyBox = document.querySelector(".empty-box");

  if (todos.length < 1) {
    if (!existingEmptyBox) {
      const result = `<div class="empty-box">
          <i class="fa-solid fa-inbox box-icon"></i>
          <h3 class="box-title">Your List is Empty!</h3>
          <p class="box-desc">you can make your list by adding a new task.</p>
        </div>`;

      todoContainer.insertAdjacentHTML("beforeend", result);
    }
  } else {
    if (existingEmptyBox) existingEmptyBox.remove();
  }
}

export function darkThemeClassHandle() {
  document.body.classList.add("dark-mode");
  themeIcon.classList.remove("fa-moon");
  themeIcon.classList.add("fa-sun");
}

export function lightThemeClassHandle() {
  themeIcon.classList.remove("fa-sun");
  themeIcon.classList.add("fa-moon");
}
