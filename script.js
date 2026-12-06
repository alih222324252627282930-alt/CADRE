
// ALAQ SHOPPING SYSTEM

let cart = JSON.parse(localStorage.getItem("alaqCart")) || [];

// SAVE CART
function saveCart() {
  localStorage.setItem("alaqCart", JSON.stringify(cart));
  displayCart();
}

// ADD TO CART
document.querySelectorAll(".add-cart").forEach(button => {
  button.addEventListener("click", () => {

    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    const existing = cart.find(item => item.name === name);

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        name: name,
        price: price,
        quantity: 1
      });
    }

    saveCart();
    alert(name + " added to your cart!");

  });
});

// DISPLAY CART
function displayCart() {

  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const cartTotal = document.getElementById("cartTotal");

  let total = 0;
  let count = 0;

  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
  }

  cart.forEach((item, index) => {

    total += item.price * item.quantity;
    count += item.quantity;

    const div = document.createElement("div");

    div.style.padding = "12px";
    div.style.borderBottom = "1px solid #f4dce7";

    const title = document.createElement("strong");
    title.textContent = item.name;

    const details = document.createElement("p");
    details.textContent =
      "Rs. " + item.price + " × " + item.quantity;

    const decrease = document.createElement("button");
    decrease.textContent = "−";
    decrease.type = "button";
    decrease.addEventListener("click", () => {
      changeQuantity(index, -1);
    });

    const increase = document.createElement("button");
    increase.textContent = "+";
    increase.type = "button";
    increase.addEventListener("click", () => {
      changeQuantity(index, 1);
    });

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.type = "button";
    remove.addEventListener("click", () => {
      cart.splice(index, 1);
      saveCart();
    });

    div.append(title, details, decrease, increase, remove);
    cartItems.appendChild(div);

  });

  cartCount.textContent = count;
  cartTotal.textContent = total.toLocaleString("en-PK");

}

// CHANGE QUANTITY
function changeQuantity(index, amount) {

  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveCart();

}

// OPEN CART
document.getElementById("cartButton").addEventListener("click", () => {
  document.getElementById("cart").scrollIntoView({
    behavior: "smooth"
  });
});

// OPEN CHECKOUT
document.getElementById("checkoutButton").addEventListener("click", () => {

  if (cart.length === 0) {
    alert("Please add a product to your cart first.");
    return;
  }

  document.getElementById("checkout").scrollIntoView({
    behavior: "smooth"
  });

});

// CHECKOUT FORM
document.getElementById("orderForm").addEventListener("submit", event => {

  event.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  alert(
    "Your checkout form is ready! " +
    "Online order submission will be activated after connecting ALAQ to its online database."
  );

});

// CUSTOMER REVIEWS
document.getElementById("reviewForm").addEventListener("submit", event => {

  event.preventDefault();

  const name = document.getElementById("reviewName").value;
  const rating = document.getElementById("rating").value;
  const feedback = document.getElementById("reviewText").value;

  const reviewList = document.getElementById("reviewList");

  const review = document.createElement("div");
  review.style.padding = "15px";
  review.style.margin = "10px 0";
  review.style.background = "#fff0f6";
  review.style.borderRadius = "12px";

  const heading = document.createElement("strong");
  heading.textContent = name;

  const stars = document.createElement("p");
  stars.textContent = "⭐".repeat(Number(rating));

  const message = document.createElement("p");
  message.textContent = feedback;

  review.append(heading, stars, message);
  reviewList.prepend(review);

  alert("Review added to this device's preview!");

  event.target.reset();

});

// INITIAL DISPLAY
displayCart();
