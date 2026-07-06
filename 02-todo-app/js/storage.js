import { showToast } from "./view.js";

function saveToLocalStorage(todos) {
  try {
    localStorage.setItem("todos", JSON.stringify(todos));
    return true;
  } catch (error) {
    console.error("Storage Error:", error);
    showToast("Storage Error", "Your storage is full or unavailable!");
    return false;
  }
}

function loadFormLocalStorage() {
  const data = localStorage.getItem("todos");

  if (!data) return [];

  try {
    return JSON.parse(data);
  } catch (error) {
    console.log("Data in Local Storage is corrupted!", error);
    return [];
  }
}

function saveThemeToLocalStorage(theme) {
  localStorage.setItem("theme", theme);
}

function loadThemeFromLocalStorage() {
  const theme = localStorage.getItem("theme");
  return theme ? theme : "light";
}

export {
  loadFormLocalStorage,
  saveToLocalStorage,
  loadThemeFromLocalStorage,
  saveThemeToLocalStorage,
};
