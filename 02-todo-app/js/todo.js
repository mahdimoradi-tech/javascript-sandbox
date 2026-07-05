let todos = loadFormLocalStorage();
let filterValue = "all";
let currentEditTodoId = null;

//Selecting:
const submitForm = document.querySelector(".todo-form");
const userInput = document.querySelector(".todo-input");
const todoList = document.querySelector(".todolist");
const filterBtn = document.querySelector(".filter-todos");
const modal = document.querySelector(".modal");
const closeModalBtn = document.querySelector(".modal__close");
const modalSubmitForm = document.querySelector(".modal__content");
const modalUserInput = document.querySelector(".edit-input");
const backdrop = document.querySelector(".backdrop");
const todoContainer = document.querySelector(".todo-container");
const clearAllBtn = document.querySelector(".clear-all");
const confirmationModal = document.querySelector(".modal--confirmation");
const deleteAllTodosBtn = document.querySelector(".modal__delete");
const cancelDeleteAllBtn = document.querySelector(".cancel-confirmation");
const themeToggleBtn = document.getElementById("theme-toggle");
const themeIcon = themeToggleBtn.querySelector(".moon-icon");

//Events:
submitForm.addEventListener("submit", addNewTodo);

filterBtn.addEventListener("change", (e) => {
  filterValue = e.target.value;
  filterTodos();
});

document.addEventListener("DOMContentLoaded", () => {
  todos = loadFormLocalStorage();
  filterTodos();
  ifTodoListEmpty();
  toggleClearAllVisibility();

  const savedTheme = localStorage.getItem("theme");

  if(savedTheme === 'dark'){
    document.body.classList.add("dark-mode");
    themeIcon.classList.remove("fa-moon");
    themeIcon.classList.add("fa-sun");
  }
});

modalSubmitForm.addEventListener("submit", modalSubmitFormEvent);
closeModalBtn.addEventListener("click", addHiddenClassToModal);
backdrop.addEventListener("click", addHiddenClassToModal);
clearAllBtn.addEventListener("click", showConfirmationModal);
deleteAllTodosBtn.addEventListener("click", (e) => {
  e.preventDefault();
  todos = [];

  saveToLocalStorage(todos);
  filterTodos();
  toggleClearAllVisibility();
  ifTodoListEmpty();
  confirmationModal.classList.add("hidden");
  backdrop.classList.add("hidden");
});

cancelDeleteAllBtn.addEventListener("click", (e) => {
  e.preventDefault();

  confirmationModal.classList.add("hidden");
  backdrop.classList.add("hidden");
});

themeToggleBtn.addEventListener("click", () => {

  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    themeIcon.classList.remove("fa-moon");
    themeIcon.classList.add("fa-sun");

    localStorage.setItem("theme", "dark");
  } else {
    themeIcon.classList.remove("fa-sun");
    themeIcon.classList.add("fa-moon");

    localStorage.setItem("theme", "light");
  }
});

//Functions:
function createTodoList(todos) {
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

  const removeBtns = [...document.querySelectorAll(".todo__remove")];
  removeBtns.forEach((btn) => btn.addEventListener("click", removeTodo));

  const editBtns = [...document.querySelectorAll(".todo__edit")];
  editBtns.forEach((btn) => btn.addEventListener("click", todoEditBtn));

  const checkBtns = [...document.querySelectorAll(".todo__check")];
  checkBtns.forEach((btn) => btn.addEventListener("click", checkTodo));
}

function addNewTodo(e) {
  e.preventDefault();

  const todoTitle = userInput.value;
  if (!todoTitle) {
    const title = "Your Input is Empty!";
    const message = "please write a task...";
    showToast(title, message);

    return;
  }

  const isDuplicated = todos.find(
    (todo) => todo.title.toLowerCase() === userInput.value.trim().toLowerCase(),
  );
  if (isDuplicated) {
    const title = "This is a Repeated Task";
    const message = "please write another task...";
    showToast(title, message);

    return;
  }

  const newTodo = {
    id: Date.now(),
    title: userInput.value.trim(),
    createdAt: new Date().toISOString(),
    isCompleted: false,
  };
  todos = [newTodo, ...todos];
  saveToLocalStorage(todos);

  filterTodos();
  userInput.focus();
  toggleClearAllVisibility();
  ifTodoListEmpty();
}

function filterTodos() {
  switch (filterValue) {
    case "all": {
      createTodoList(todos);
      break;
    }
    case "completed": {
      const completedFilter = todos.filter((todo) => todo.isCompleted);
      createTodoList(completedFilter);
      break;
    }
    case "uncompleted": {
      const unCompletedFilter = todos.filter((todo) => !todo.isCompleted);
      createTodoList(unCompletedFilter);
      break;
    }
    default:
      createTodoList(todos);
  }
}

function removeTodo(e) {
  const todoId = Number(e.target.dataset.todoId);
  todos = todos.filter((todo) => todo.id !== todoId);
  saveToLocalStorage(todos);
  filterTodos();
  toggleClearAllVisibility();
  ifTodoListEmpty();
}

function todoEditBtn(e) {
  currentEditTodoId = Number(e.target.dataset.todoId);
  const todo = todos.find((todo) => todo.id === currentEditTodoId);
  modalUserInput.value = todo.title;
  modal.classList.remove("hidden");
  backdrop.classList.remove("hidden");
}

function checkTodo(e) {
  const todoId = Number(e.target.dataset.todoId);
  const todo = todos.find((todo) => todo.id === todoId);
  todo.isCompleted = !todo.isCompleted;
  saveToLocalStorage(todos);
  filterTodos();
}

function saveToLocalStorage(todos) {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function loadFormLocalStorage() {
  const data = localStorage.getItem("todos");
  return data ? JSON.parse(data) : [];
}

function addHiddenClassToModal() {
  modal.classList.add("hidden");
  confirmationModal.classList.add("hidden");
  backdrop.classList.add("hidden");
}

function modalSubmitFormEvent(e) {
  e.preventDefault();
  const todo = todos.find((todo) => todo.id === currentEditTodoId);
  if (!todo) return;
  todo.title = modalUserInput.value.trim();
  saveToLocalStorage(todos);
  filterTodos();
  addHiddenClassToModal();
}

function showToast(title, message) {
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

function showConfirmationModal() {
  confirmationModal.classList.remove("hidden");
  backdrop.classList.remove("hidden");
}

function toggleClearAllVisibility() {
  if (todos.length > 0) {
    clearAllBtn.classList.remove("hidden");
  } else {
    clearAllBtn.classList.add("hidden");
  }
}

function ifTodoListEmpty() {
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
