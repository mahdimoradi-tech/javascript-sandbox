// cart
const cartBtn = document.querySelector(".cart-btns");
const cartTotal = document.querySelector("#cart-badge-counter"); // => badge for counting add carts
const cartContent = document.querySelector(".cart-products");
const clearCart = document.querySelector(".clear-cart-btn");
const totalPrice = document.querySelector(".total-price");
// modal
const cartModal = document.querySelector(".modal");
const backdrop = document.querySelector(".backdrop");
const closeModal = document.querySelector(".close-modal");
// products container
const productsDom = document.querySelector(".products-grid");
// nav desktop
const desktopNav = document.querySelector(".desktop-nav");
// category tags
const categoryTags = document.querySelector(".category-tags");
// size options
const sizeOptions = document.querySelector(".size-options");
// sidebar
const mobileFilterToggle = document.querySelector(".mobile-filter-toggle");
const sidebar = document.querySelector(".sidebar");
const toggleGroups = document.querySelectorAll(".toggle-group");
// loading toast
const toast = document.querySelector(".toast");
// search input
const searchInput = document.getElementById("search-input");

let carts = [];
let buttonsDOM = [];

//1. get products
class Products {
  async getProducts() {
    try {
      const res = await fetch("https://fakestoreapi.com/products");
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      return data;
    } catch (err) {
      console.log(err.message);

      return [];
    }
  }
}

//2. display products
class UI {
  displayProducts(products) {
    let result = "";
    products.forEach((product) => {
      result += `<article class="product-card">
              <div class="product-card__image-wrapper">
                <img
                  src="${product.image}"
                  alt="Basic Slim Fit T-Shirt"
                />
              </div>

              <div class="product-card__info">
                <div class="info-top">
                  <span class="brand"
                    >${product.title}</span
                  >
                </div>
                <div class="info-bottom">
                  <h3 class="product-name">${product.description}</h3>
                  <span class="product-price">$ ${product.price}</span>
                </div>
                 <div class="rating">
                    <span class="rate-count"><i class="fa-solid fa-user"></i> ${product.rating.count}</span>
                    <span class="rate"><i class="fa-solid fa-star"></i> ${product.rating.rate}</span>
                  </div>
                <button class="add-to-cart-btn" data-id=${product.id}>
                  <i class="fa-solid fa-bag-shopping"></i> Add to Cart
                </button>
              </div>
            </article>`;
    });

    productsDom.innerHTML = result;
  }

  displayLoading(isLoading) {
    if (isLoading) {
      toast.classList.add("show");
    } else {
      toast.classList.remove("show");
    }
  }

  displaySidebarCategory(products) {
    const categoryDropdown = document.querySelector(".category-dropdown");
    const makeSetProducts = new Set(products.map((p) => p.category));
    let result = "";

    makeSetProducts.forEach((category) => {
      result += `<label class="dropdown-item">
                  <input type="checkbox" value="${category}" />
                  <span>${category}</span>
                </label>`;
    });

    categoryDropdown.innerHTML = result;
  }

  getAddToCartId() {
    const addToCartbtns = [...document.querySelectorAll(".add-to-cart-btn")];
    buttonsDOM = addToCartbtns;

    addToCartbtns.forEach((btn) => {
      const id = btn.dataset.id;

      //check if this product id is in cart or not
      const isInCarts = carts.find((p) => p.id === parseInt(id));
      if (isInCarts) {
        btn.innerText = "This card added!";
        btn.disabled = true;
      }

      btn.addEventListener("click", (event) => {
        event.target.innerText = "This card added!";
        event.target.disabled = true;
        // get product from products
        const addedProduct = { ...Storage.getProduct(id), quantity: 1 };

        // add to carts
        carts = [...carts, addedProduct];

        // save cart to local storage
        Storage.saveCarts(carts);

        // set cart values
        this.setCartValue(carts);

        // display cart items
        this.displayCartItem(addedProduct);
      });
    });
  }

  setCartValue(carts) {
    let itemsTotal = 0;
    const tempTotal = carts.reduce((acc, curr) => {
      itemsTotal += curr.quantity;
      return acc + curr.price * curr.quantity;
    }, 0);
    cartTotal.innerText = itemsTotal;
    totalPrice.innerText = parseFloat(tempTotal.toFixed(2));

    this.checkEmptyCart(carts);
  }

  displayCartItem(product) {
    cartContent.innerHTML += `<article class="cart-product">
            <div class="cart-product__image">
              <img
                src=${product.image}
                alt="Basic Slim Fit T-Shirt"
              />
            </div>

            <div class="cart-product__info">
              <div class="info-top">
                <span class="brand">${product.title}</span>
              </div>
              <div class="info-bottom">
                <h3 class="product-name">${product.description}</h3>
                <span class="product-price">$ ${product.price}</span>
              </div>
            </div>

            <div class="cart-product__quantity-manage">
              <div class="cart-product__btns">
            <button class="increment" aria-label="Remove from cart" data-id=${product.id}>
              <i class="fa-solid fa-plus" data-id=${product.id}></i>
            </button>
            <button class="cart-product__remove" aria-label="Remove from cart" data-id=${product.id}>
              <i class="fa-regular fa-trash-can" data-id=${product.id}></i>
            </button>
            <button class="decrement" aria-label="Remove from cart" data-id=${product.id}>
              <i class="fa-solid fa-minus" data-id=${product.id}></i>
            </button>
            </div>

            <span class="cart-product__quantity">${product.quantity}</span>
            </div>

          </article>`;
  }

  setUpApp() {
    // get carts and update carts array from storage
    carts = Storage.getCarts() || [];

    // display carts array in modal
    carts.forEach((cartItem) => this.displayCartItem(cartItem));

    // set cart values
    this.setCartValue(carts);
  }

  cartLogic() {
    // clear cart
    clearCart.addEventListener("click", () => this.clearCart());

    // cart functionality
    cartContent.addEventListener("click", (event) => {
      if (
        event.target.classList.contains("fa-plus") ||
        event.target.classList.contains("increment")
      ) {
        const addQuantity = event.target;
        const id = addQuantity.dataset.id;

        const addedItem = carts.find(
          (cartItem) => parseInt(cartItem.id) === parseInt(id),
        );
        addedItem.quantity++;

        this.setCartValue(carts);

        Storage.saveCarts(carts);

        addQuantity
          .closest(".cart-product__quantity-manage")
          .querySelector(".cart-product__quantity").innerText =
          addedItem.quantity;
      } else if (
        event.target.classList.contains("fa-trash-can") ||
        event.target.classList.contains("cart-product__remove")
      ) {
        const removeQuantity = event.target.closest(".cart-product__remove");
        const id = removeQuantity.dataset.id;

        this.removeItem(parseInt(id));

        Storage.saveCarts(carts);

        event.target.closest(".cart-product").remove();
      } else if (
        event.target.classList.contains("fa-minus") ||
        event.target.classList.contains("decrement")
      ) {
        const lowerQuantity = event.target;
        const id = lowerQuantity.dataset.id;

        const lowerItem = carts.find(
          (cartItem) => parseInt(cartItem.id) === parseInt(id),
        );

        if (lowerItem.quantity === 1) {
          this.removeItem(parseInt(id));
          event.target.closest(".cart-product").remove();
          return;
        }
        lowerItem.quantity--;
        this.setCartValue(carts);
        Storage.saveCarts(carts);
        lowerQuantity
          .closest(".cart-product__quantity-manage")
          .querySelector(".cart-product__quantity").innerText =
          lowerItem.quantity;

        if (lowerItem.quantity < 1) {
        }
      }
    });
  }

  clearCart() {
    // remove all items from cartContent
    carts.forEach((cartItem) => this.removeItem(cartItem.id));

    while (cartContent.children.length > 0) {
      cartContent.removeChild(cartContent.children[0]);
    }

    // closeModalFunction();
    this.checkEmptyCart(carts);
  }

  removeItem(id) {
    // update carts array
    carts = carts.filter((cartItem) => cartItem.id !== id);

    // set cart values and total price
    this.setCartValue(carts);

    // save updated carts array to local storage
    Storage.saveCarts(carts);

    // enable the "add to cart" button again
    const button = this.getSingleButton(id);

    button.innerText = "add cart";
    button.disabled = false;
  }

  getSingleButton(id) {
    return buttonsDOM.find((btn) => parseInt(btn.dataset.id) === parseInt(id));
  }

  filterCategory() {
    const checkboxItems = document.querySelectorAll(
      ".dropdown-item input[type='checkbox']",
    );

    let categories = [];

    checkboxItems.forEach((checkbox) => {
      checkbox.addEventListener("change", (e) => {
        const selectedCategory = e.target.value;

        if (categories.includes(selectedCategory)) {
          categories = categories.filter((c) => c !== selectedCategory);
        } else {
          categories.push(selectedCategory);
        }

        const productsFilteredByCategory = Storage.getProduct().filter((p) =>
          categories.includes(p.category),
        );

        if (productsFilteredByCategory.length > 0) {
          this.displayProducts(productsFilteredByCategory);
          this.getAddToCartId();
        } else {
          this.displayProducts(Storage.getProduct());
          this.getAddToCartId();
        }
      });
    });
  }

  checkEmptyCart(carts) {
    const cartFooter = document.querySelector(".cart-modal__footer");
    const existingEmptyMessage = document.querySelector(".empty-cart-message");

    if (carts.length === 0) {
      cartFooter.classList.add("hidden");

      if (!existingEmptyMessage) {
        cartContent.innerHTML = `
          <div class="empty-cart-message ">
            <i class="fa-solid fa-cart-arrow-down"></i>
            <h3>Your Cart is Empty!</h3>
            <p>Looks like you haven't added anything yet.</p>
          </div>
        `;
      }
    } else {
      cartFooter.classList.remove("hidden");

      if (existingEmptyMessage) {
        existingEmptyMessage.remove();
      }
    }
  }

  searchLogic(e, productsData) {
    const inputValue = e.target.value.trim().toLowerCase();

    const filteredProducts = productsData.filter((p) =>
      p.title.toLowerCase().includes(inputValue) || p.description.toLowerCase().includes(inputValue)
    );
    
    this.displayProducts(filteredProducts)

    this.getAddToCartId()
  }
}

//3. storage => local
class Storage {
  static saveData(products) {
    localStorage.setItem("products", JSON.stringify(products));
  }

  static getProduct(id) {
    if (id) {
      const _products = JSON.parse(localStorage.getItem("products"));
      return _products.find((p) => p.id === parseInt(id));
    } else {
      return JSON.parse(localStorage.getItem("products"));
    }
  }

  static saveCarts(carts) {
    localStorage.setItem("carts", JSON.stringify(carts));
  }

  static getCarts() {
    return JSON.parse(localStorage.getItem("carts"));
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const products = new Products();
  const ui = new UI();

  ui.displayLoading(true);

  const productsData = await products.getProducts();

  ui.displayLoading(false);

  searchInput.addEventListener("input", (e) => ui.searchLogic(e, productsData));

  //display products
  if (productsData.length > 0) {
    ui.displayProducts(productsData);
    ui.displaySidebarCategory(productsData);
    //setUpApp function for reloading and keep modal closed
    ui.setUpApp();
    ui.getAddToCartId();
    ui.filterCategory();
    Storage.saveData(productsData);
  } else {
    productsDom.innerHTML =
      "<h2>Failed to load products. Please try again later.</h2>";
  }

  //cart logic
  ui.cartLogic();
});

// toggle sidebar on mobile
if (mobileFilterToggle && sidebar) {
  mobileFilterToggle.addEventListener("click", () => {
    sidebar.classList.toggle("show-sidebar");
  });
}

// rotate filter titles chevron icons
toggleGroups.forEach((group) => {
  group.addEventListener("click", () => {
    const icon = group.querySelector("i");

    if (icon) {
      icon.classList.toggle("rotate-up-90");

      // const dropDown = document.querySelector(".filter-dropdown")
      // dropDown.classList.toggle('open')

      const dropDown = group.nextElementSibling;

      if (dropDown && dropDown.classList.contains("filter-dropdown"))
        dropDown.classList.toggle("open");
    }
  });
});

//cart item modal
function showModalFunction() {
  backdrop.classList.remove("hidden");
  cartModal.classList.remove("hidden");
}

function closeModalFunction() {
  backdrop.classList.add("hidden");
  cartModal.classList.add("hidden");
}

// toggel active class
function setupActiveToggle(container, targetSelector) {
  if (!container) return;

  container.addEventListener("click", (e) => {
    const clickedItem = e.target.closest(targetSelector);
    if (!clickedItem) return;

    if (clickedItem.tagName === "A") {
      e.preventDefault();
    }

    if (clickedItem.classList.contains("active")) {
      clickedItem.classList.remove("active");
      return;
    }

    const currentActive = container.querySelector(".active");
    if (currentActive) {
      currentActive.classList.remove("active");
    }

    clickedItem.classList.add("active");
  });
}

cartBtn.addEventListener("click", showModalFunction);
backdrop.addEventListener("click", closeModalFunction);
closeModal.addEventListener("click", closeModalFunction);
setupActiveToggle(desktopNav, "a");
setupActiveToggle(categoryTags, ".tag-btn");
setupActiveToggle(sizeOptions, ".size-btn");
