
// ALAQ SHOPPING APP SYSTEM

let cart = JSON.parse(localStorage.getItem("alaqCart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("alaqWishlist") || "[]");

// PAGE NAVIGATION
const pages = ["home", "search", "cart", "wishlist", "account"];

function showPage(page) {
  pages.forEach(id => {
    const section = document.getElementById(id);
    if (section) {
      section.style.display = id === page ? "block" : "none";
    }
  });

  document.querySelectorAll(".bottom-nav a").forEach(link => {
    link.classList.toggle("active", link.dataset.page === page);
  });

  if (page === "cart") renderCart();
  if (page === "wishlist") renderWishlist();

  window.scrollTo(0, 0);
}

document.querySelectorAll(".bottom-nav a").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    showPage(link.dataset.page);
  });
});

// GET PRODUCTS
function getProducts() {
  return [...document.querySelectorAll(".product[data-name], .product .add-cart")]
    .map(button => {
      const card = button.classList.contains("add-cart")
        ? button.closest(".product")
        : button;

      const addButton = card.querySelector(".add-cart");
      if (!addButton) return null;

      return {
        name: addButton.dataset.name,
        price: Number(addButton.dataset.price),
        image: card.querySelector("img")?.src || ""
      };
    })
    .filter(Boolean)
    .filter((product, index, array) =>
      array.findIndex(item => item.name === product.name) === index
    );
}

// SAVE DATA
function saveData() {
  localStorage.setItem("alaqCart", JSON.stringify(cart));
  localStorage.setItem("alaqWishlist", JSON.stringify(wishlist));
  updateCartCount();
}

// CART COUNT
function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const element = document.getElementById("cartCount");
  if (element) element.textContent = count;
}

// ADD TO CART
document.addEventListener("click", event => {
  const button = event.target.closest(".add-cart");
  if (!button) return;

  const name = button.dataset.name;
  const price = Number(button.dataset.price);

  const existing = cart.find(item => item.name === name);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ name, price, quantity: 1 });
  }

  saveData();
  alert(name + " added to your cart!");
});

// DISPLAY CART
function renderCart() {
  const container = document.getElementById("cartItems");
  const totalElement = document.getElementById("cartTotal");

  if (!container || !totalElement) return;

  if (cart.length === 0) {
    container.innerHTML = "<p>Your cart is empty.</p>";
    totalElement.textContent = "0";
    return;
  }

  container.innerHTML = "";

  cart.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "product";
    row.style.marginBottom = "12px";

    const name = document.createElement("h3");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = "Rs. " + item.price;

    const quantity = document.createElement("p");
    quantity.textContent = "Quantity: " + item.quantity;

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.className = "btn";
    minus.onclick = () => changeQuantity(index, -1);

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.className = "btn";
    plus.onclick = () => changeQuantity(index, 1);

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.className = "btn";
    remove.onclick = () => removeItem(index);

    row.append(name, price, quantity, minus, plus, remove);
    container.appendChild(row);
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  totalElement.textContent = total.toLocaleString("en-PK");
}

// CHANGE QUANTITY
function changeQuantity(index, amount) {
  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveData();
  renderCart();
}

// REMOVE PRODUCT
function removeItem(index) {
  cart.splice(index, 1);
  saveData();
  renderCart();
}

// WISHLIST BUTTONS
function addWishlistButtons() {
  document.querySelectorAll(".product .add-cart").forEach(button => {
    const card = button.closest(".product");

    if (card.querySelector(".wishlist-button")) return;

    const wishButton = document.createElement("button");
    wishButton.className = "btn wishlist-button";
    wishButton.textContent = "♡ Wishlist";
    wishButton.dataset.name = button.dataset.name;

    button.insertAdjacentElement("afterend", wishButton);
  });
}

document.addEventListener("click", event => {
  const button = event.target.closest(".wishlist-button");
  if (!button) return;

  const name = button.dataset.name;

  if (wishlist.includes(name)) {
    wishlist = wishlist.filter(item => item !== name);
    button.textContent = "♡ Wishlist";
  } else {
    wishlist.push(name);
    button.textContent = "♥ Saved";
  }

  saveData();
});

// DISPLAY WISHLIST
function renderWishlist() {
  const container = document.getElementById("wishlistItems");
  if (!container) return;

  container.innerHTML = "";

  const products = getProducts();

  const saved = products.filter(product =>
    wishlist.includes(product.name)
  );

  if (saved.length === 0) {
    container.textContent = "Your wishlist is empty.";
    return;
  }

  saved.forEach(product => {
    const card = document.createElement("article");
    card.className = "product";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = "Rs. " + product.price;

    const add = document.createElement("button");
    add.className = "btn add-cart";
    add.dataset.name = product.name;
    add.dataset.price = product.price;
    add.textContent = "Add to Cart";

    card.append(image, name, price, add);
    container.appendChild(card);
  });
}

// PRODUCT SEARCH
const searchInput = document.getElementById("searchInput");

if (searchInput) {
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();
    const results = document.getElementById("searchResults");

    results.innerHTML = "";

    const matches = getProducts().filter(product =>
      product.name.toLowerCase().includes(query)
    );

    if (matches.length === 0) {
      results.textContent = "No products found.";
      return;
    }

    matches.forEach(product => {
      const original = [...document.querySelectorAll(".product")]
        .find(card => card.querySelector(".add-cart")?.dataset.name === product.name);

      if (original) {
        results.appendChild(original.cloneNode(true));
      }
    });
  });
}

// CHECKOUT BUTTON
const checkoutButton = document.getElementById("checkoutButton");

if (checkoutButton) {
  checkoutButton.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    alert("Checkout page will be connected in the next step.");
  });
}

// INITIALIZE APP
addWishlistButtons();
updateCartCount();
showPage("home");

console.log("ALAQ Shopping System Ready!");
