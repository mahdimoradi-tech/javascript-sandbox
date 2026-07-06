// imports
import {
  loadFormLocalStorage,
  loadThemeFromLocalStorage,
  saveThemeToLocalStorage,
  saveToLocalStorage,
} from "./storage.js";
import {
  addHiddenClassToModal,
  darkThemeClassHandle,
  ifTodoListEmpty,
  lightThemeClassHandle,
  showConfirmationModal,
  showEditModal,
  showToast,
  todoRenderList,
  toggleClearAllVisibility,
} from "./view.js";

let todos = loadFormLocalStorage();
let filterValue = "all";
let currentEditTodoId = null;

//Selecting:
const todoList = document.querySelector(".todolist");
const submitForm = document.querySelector(".todo-form");
const userInput = document.querySelector(".todo-input");
const filterBtn = document.querySelector(".filter-todos");
const closeModalBtn = document.querySelector(".modal__close");
const modalSubmitForm = document.querySelector(".modal__content");
const modalUserInput = document.querySelector(".edit-input");
const backdrop = document.querySelector(".backdrop");
const clearAllBtn = document.querySelector(".clear-all");
const deleteAllTodosBtn = document.querySelector(".modal__delete");
const cancelDeleteAllBtn = document.querySelector(".cancel-confirmation");
const themeToggleBtn = document.getElementById("theme-toggle");

//Events:
submitForm.addEventListener("submit", addNewTodo);

todoList.addEventListener("click", (e) => {
  if (e.target.classList.contains("todo__remove")) {
    removeTodo(e);
  } else if (e.target.classList.contains("todo__edit")) {
    todoEditBtn(e);
  } else if (e.target.classList.contains("todo__check")) {
    checkTodo(e);
  }
});

filterBtn.addEventListener("change", (e) => {
  filterValue = e.target.value;
  filterTodos();
});

document.addEventListener("DOMContentLoaded", () => {
  todos = loadFormLocalStorage();
  filterTodos();
  ifTodoListEmpty(todos);
  toggleClearAllVisibility(todos);

  const savedTheme = loadThemeFromLocalStorage();

  if (savedTheme === "dark") {
    darkThemeClassHandle();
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
  toggleClearAllVisibility(todos);
  ifTodoListEmpty(todos);
  addHiddenClassToModal();
});

cancelDeleteAllBtn.addEventListener("click", (e) => {
  e.preventDefault();

  addHiddenClassToModal();
});

themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    darkThemeClassHandle();

    saveThemeToLocalStorage("dark");
  } else {
    lightThemeClassHandle();

    saveThemeToLocalStorage("light");
  }
});

//Functions:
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

  const previousTodos = [...todos];
  todos = [newTodo, ...todos];

  const isSaved = saveToLocalStorage(todos);
  if (!isSaved) {
    todos = previousTodos;
    return;
  }

  filterTodos();
  userInput.focus();
  toggleClearAllVisibility(todos);
  ifTodoListEmpty(todos);
}

function filterTodos() {
  switch (filterValue) {
    case "all": {
      todoRenderList(todos);
      break;
    }
    case "completed": {
      const completedFilter = todos.filter((todo) => todo.isCompleted);
      todoRenderList(completedFilter);
      break;
    }
    case "uncompleted": {
      const unCompletedFilter = todos.filter((todo) => !todo.isCompleted);
      todoRenderList(unCompletedFilter);
      break;
    }
    default:
      todoRenderList(todos);
  }
}

function removeTodo(e) {
  const todoId = Number(e.target.dataset.todoId);
  todos = todos.filter((todo) => todo.id !== todoId);
  saveToLocalStorage(todos);
  filterTodos();
  toggleClearAllVisibility(todos);
  ifTodoListEmpty(todos);
}

function todoEditBtn(e) {
  currentEditTodoId = Number(e.target.dataset.todoId);
  const todo = todos.find((todo) => todo.id === currentEditTodoId);
  modalUserInput.value = todo.title;
  showEditModal();
}

function checkTodo(e) {
  const todoId = Number(e.target.dataset.todoId);
  const todo = todos.find((todo) => todo.id === todoId);
  todo.isCompleted = !todo.isCompleted;
  saveToLocalStorage(todos);
  filterTodos();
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
