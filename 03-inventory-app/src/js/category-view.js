import Storage from "./storage.js";

let editCategoryId = null;

const categoryTitle = document.getElementById("category-title");
const categoryDescription = document.getElementById("category-description");
const addNewCategoryBtn = document.getElementById("add-new-category");
const toggleCategoryFormBtn = document.getElementById("toggle-add-category-form");
const categoryForm = document.getElementById("category-wrapper");
const cancelAddCategoryBtn = document.getElementById("cancel-add-category");
const editProductCategory = document.getElementById("edit-product-category");
const sortByCategory = document.getElementById("sort-products-by-category");
const emptyFieldToast = document.getElementById("empty-field-toast");
const toggleManageCategories = document.getElementById("toggle-manage-category");
const editCategoriesModal = document.getElementById("modal-edit-category");
const modalBackDrop = document.getElementById("modal-back-drop");
const closeModalBtn = document.getElementById("close-category-modal-btn");
const categoriesList = document.getElementById("categories-list");
const editCategoryForm = document.getElementById("edit-category-form");
const cancelEditCategoryBtn = document.getElementById("cancel-edit-category");
const editCategorySubmitForm = document.getElementById("edit-category-submit-form");
const editCategoryTitle = document.getElementById("edit-category-title");
const editCategoryDescription = document.getElementById("edit-category-description");

class CategoryView {
  constructor() {
    addNewCategoryBtn.addEventListener("click", (e) => this.addNewCategory(e));
    toggleCategoryFormBtn.addEventListener("click", (e) => this.toggleCategoryForm(e));
    cancelAddCategoryBtn.addEventListener("click", (e) => this.cancelAddCategory(e));
    toggleManageCategories.addEventListener("click", (e) => this.showModalManageCategories(e));
    modalBackDrop.addEventListener("click", () => this.closeModal());
    closeModalBtn.addEventListener("click", () => this.closeModal());
    categoriesList.addEventListener("click", (e) => this.showEditCategoryForm(e));
    cancelEditCategoryBtn.addEventListener("click", (e) => this.closeEditForm(e));
    editCategorySubmitForm.addEventListener("submit", (e) => this.updateEditCategory(e));
    this.categories = [];
  }

  addNewCategory(e) {
    e.preventDefault();

    const title = categoryTitle.value.trim().toLowerCase();
    const description = categoryDescription.value.trim().toLowerCase();

    if (this.showToast(title, description)) return;

    Storage.saveCategory({ title, description });

    this.categories = Storage.getCategories();

    this.createCategoriesList();
    this.createSortByCategoriesList();

    categoryTitle.value = "";
    categoryDescription.value = "";

    categoryForm.classList.add("hidden");
    toggleCategoryFormBtn.classList.remove("hidden");

    const event = new CustomEvent("categoryUpdated");
    document.dispatchEvent(event);
  }

  // refresh categories in localstorage
  setApp() {
    this.categories = Storage.getCategories();
  }

  createCategoriesList() {
    let result = `<option class="bg-slate-500 text-slate-300" value="">select a category</option>`;

    this.categories.forEach((category) => {
      result += `<option class="bg-slate-500 text-slate-300" value="${category.id}">${category.title}</option>`;
    });

    const productCategoriesList = document.getElementById("product-category");
    productCategoriesList.innerHTML = result;
    editProductCategory.innerHTML = result;
  }

  createSortByCategoriesList() {
    let result = `<option class="bg-slate-500 text-slate-300" value="all">All</option>`;

    this.categories.forEach((category) => {
      result += `<option class="bg-slate-500 text-slate-300" value="${category.id}">${category.title}</option>`;
    });

    sortByCategory.innerHTML = result;
  }

  toggleCategoryForm(e) {
    e.preventDefault();
    categoryForm.classList.remove("hidden");
    toggleCategoryFormBtn.classList.add("hidden");
  }

  cancelAddCategory(e) {
    e.preventDefault();
    categoryForm.classList.add("hidden");
    toggleCategoryFormBtn.classList.remove("hidden");

    categoryDescription.value = "";
    categoryTitle.value = "";
  }

  showToast(title, description) {
    if (!title || !description) {
      emptyFieldToast.classList.remove("hidden");
      emptyFieldToast.classList.add("animate-slildeDownToast");

      setTimeout(() => {
        emptyFieldToast.classList.remove("animate-slildeDownToast");
        emptyFieldToast.classList.add("hidden");
      }, 2700);

      return true;
    }
    return false;
  }

  showModalManageCategories(e) {
    e.preventDefault();
    editCategoriesModal.classList.remove("hidden");
    modalBackDrop.classList.remove("hidden");

    this.createCategoriesListInEditModal();
  }

  closeModal() {
    modalBackDrop.classList.add("hidden");
    editCategoriesModal.classList.add("hidden");
    editCategoryForm.classList.add("hidden");
    categoriesList.classList.remove("hidden");
  }

  createCategoriesListInEditModal() {
    const chekckCategories = this.checkIfCategoryAvailable();

    if (!chekckCategories) {
      categoriesList.innerHTML = `<div class="flex flex-col items-center justify-center py-10 px-4 text-center">
      <svg class="w-16 h-16 text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
      </svg>
      
      <h3 class="text-lg font-bold text-slate-400 mb-1">No Categories Found</h3>
      <p class="text-sm text-slate-500">Your inventory is empty. Add a new category to get started!</p>
      </div>`;

      return;
    }

    const result = this.categories
      .map((category) => {
        return `<div class="flex flex-col md:flex-row md:items-center justify-between mb-4 pb-2 border-b border-slate-600 gap-y-3">
  <div class="flex flex-col flex-1 overflow-hidden">
    <span class="text-slate-200 font-bold truncate text-lg" title="${category.title}">${category.title}</span>
    <span class="text-slate-400 text-sm truncate" title="${category.description}">${category.description}</span>
  </div>
  
  <div class="flex items-center justify-between md:justify-end gap-x-3 mt-2 md:mt-0">
    <span class="text-slate-500 text-sm">${new Date(category.createdAt).toLocaleDateString("fa-IR")}</span>
    <div class="flex items-center gap-x-2">
      <button
        class="edit-category-btn border-2 px-3 py-1 rounded-xl border-slate-400 text-slate-300 hover:bg-slate-600 transition-all"
        data-category-id="${category.id}"
      >
        edit
      </button>
      <button
        class="remove-category-btn border-2 px-3 py-1 rounded-xl border-red-500 text-red-400 hover:bg-red-500 hover:text-white transition-all"
        data-category-id="${category.id}"
      >
        delete
      </button>
    </div>
  </div>
</div>`;
      })
      .join("");

    categoriesList.innerHTML = result;
  }

  checkIfCategoryAvailable() {
    if (Storage.getCategories().length === 0) {
      console.log("nothing added");
      return false;
    } else {
      console.log("there is somthing");
      return true;
    }
  }

  showEditCategoryForm(e) {
    e.preventDefault();
    const clickedCategory = e.target;
    editCategoryId = clickedCategory.dataset.categoryId;

    this.setApp();

    if (clickedCategory.classList.contains("edit-category-btn")) {
      categoriesList.classList.add("hidden");
      editCategoryForm.classList.remove("hidden");

      const selectedCategory = this.categories.find(
        (c) => c.id === parseInt(editCategoryId),
      );

      editCategoryTitle.value = selectedCategory.title;
      editCategoryDescription.value = selectedCategory.description;
    }else if(clickedCategory.classList.contains('remove-category-btn')){
      this.removeCategory()
    }else return;
  }

  closeEditForm(e) {
    e.preventDefault();
    editCategoryForm.classList.add("hidden");
    categoriesList.classList.remove("hidden");
  }

  updateEditCategory(e) {
    e.preventDefault();

    const title = editCategoryTitle.value;
    const description = editCategoryDescription.value;
    const id = editCategoryId;

    Storage.saveCategory({ title, description, id });

    this.setApp();

    editCategoryForm.classList.add("hidden");
    categoriesList.classList.remove("hidden");

    this.createCategoriesListInEditModal();
    this.createCategoriesList()
    this.createSortByCategoriesList()
    
    document.dispatchEvent(new CustomEvent("categoryUpdated"));
  }

  removeCategory(){
    Storage.deleteCategory(editCategoryId)
    this.setApp()
    this.createCategoriesListInEditModal()
    this.createCategoriesList()
    this.createSortByCategoriesList()

    document.dispatchEvent(new CustomEvent("categoryUpdated"));
  }
}

export default new CategoryView();
