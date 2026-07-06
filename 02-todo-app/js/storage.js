function saveToLocalStorage(todos) {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function loadFormLocalStorage() {
  const data = localStorage.getItem("todos");
  return data ? JSON.parse(data) : [];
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
