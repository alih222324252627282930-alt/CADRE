
// ============================================
// ALAQ APP - CORRECTED MAIN JAVASCRIPT
// Phase 1 - Functional Frontend
// ============================================

document.addEventListener("DOMContentLoaded", () => {

  // ---------- HELPERS ----------
  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const readData = (key, fallback = []) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };

  const saveData = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      notify("Storage is full or unavailable.");
    }
  };

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);

  let cart = readData("alaq_cart");
  let wishlist = readData("alaq_wishlist");
  let messages = readData("alaq_messages");
  let complaints = readData("alaq_complaints");
  let orders = readData("alaq_orders");

  if (!Array.isArray(cart)) cart = [];
  if (!Array.isArray(wishlist)) wishlist = [];
  if (!Array.isArray(messages)) messages = [];
  if (!Array.isArray(complaints)) complaints = [];
  if (!Array.isArray(orders)) orders = [];

  // ---------- NOTIFICATION ----------
  function notify(message) {
    let notice = $("#alaqNotice");

    if (!notice) {
      notice = document.createElement("div");
      notice.id = "alaqNotice";
      notice.style.cssText =
        "position:fixed;left:50%;bottom:85px;" +
        "transform:translateX(-50%);background:#222;color:white;" +
        "padding:12px 18px;border-radius:20px;z-index:99999;" +
        "font-size:14px;max-width:85%;text-align:center;";
      document.body.appendChild(notice);
    }

    notice.textContent = message;
    notice.style.display = "block";

    clearTimeout(notice.timer);
    notice.timer = setTimeout(() => {
      notice.style.display = "none";
    }, 2500);
  }

  // ---------- PRODUCT HELPERS ----------
  function getProduct(card) {
    return {
      name: $("h3", card)?.textContent.trim() || "ALAQ Product",
      price: $(".price", card)?.textContent.trim() || "Price unavailable",
      image: $(".product-image", card)?.textContent.trim() || "🛍️"
    };
  }

  // ---------- CART ----------
  function renderCart() {
    const section = $("#cart");
    const box = $(".empty-state", section);
    if (!box) return;

    if (!cart.length) {
      box.innerHTML = `
        <span>🛍️</span>
        <h3>Your cart is waiting</h3>
        <p>Add your favourite products to get started.</p>
        <a href="#home" class="primary-button">Start Shopping</a>
      `;
      return;
    }

    box.innerHTML = `
      <h3>Your Cart (${cart.length} items)</h3>

      ${cart.map((item, index) => `
        <div style="padding:12px;border-bottom:1px solid #eee;text-align:left">
          <strong>${escapeHTML(item.image)} ${escapeHTML(item.name)}</strong>
          <p>${escapeHTML(item.price)}</p>
          <button class="remove-cart" data-index="${index}">
            Remove
          </button>
        </div>
      `).join("")}

      <p><strong>Total items: ${cart.length}</strong></p>
      <a href="#checkout" class="primary-button">Continue to Checkout</a>
    `;
  }

  function addToCart(product) {
    cart.push(product);
    saveData("alaq_cart", cart);
    renderCart();
    notify(product.name + " added to cart!");
  }

  // ---------- WISHLIST ----------
  function renderWishlist() {
    const box = $(".empty-state", $("#wishlist"));
    if (!box) return;

    if (!wishlist.length) {
      box.innerHTML = `
        <span>♡</span>
        <h3>Your favourite things</h3>
        <p>Products you save will appear here.</p>
        <a href="#home" class="primary-button">Explore Products</a>
      `;
      return;
    }

    box.innerHTML = `
      <h3>Saved Products (${wishlist.length})</h3>

      ${wishlist.map((item, index) => `
        <div style="padding:12px;border-bottom:1px solid #eee;text-align:left">
          <strong>${escapeHTML(item.image)} ${escapeHTML(item.name)}</strong>
          <p>${escapeHTML(item.price)}</p>
          <button class="remove-wishlist" data-index="${index}">
            Remove
          </button>
          <button class="wishlist-add-cart" data-index="${index}">
            Add to Cart
          </button>
        </div>
      `).join("")}
    `;
  }

  function toggleWishlist(product) {
    const exists = wishlist.some(item => item.name === product.name);

    if (exists) {
      wishlist = wishlist.filter(item => item.name !== product.name);
      notify("Removed from Wishlist");
    } else {
      wishlist.push(product);
      notify("Added to Wishlist ♡");
    }

    saveData("alaq_wishlist", wishlist);
    renderWishlist();
  }

  renderCart();
  renderWishlist();

  // ---------- PRODUCT BUTTONS ----------
  document.addEventListener("click", event => {
    const target = event.target;

    const removeCart = target.closest(".remove-cart");
    if (removeCart) {
      const index = Number(removeCart.dataset.index);
      if (index >= 0 && index < cart.length) {
        cart.splice(index, 1);
        saveData("alaq_cart", cart);
        renderCart();
        notify("Cart item removed");
      }
      return;
    }

    const removeWish = target.closest(".remove-wishlist");
    if (removeWish) {
      const index = Number(removeWish.dataset.index);
      if (index >= 0 && index < wishlist.length) {
        wishlist.splice(index, 1);
        saveData("alaq_wishlist", wishlist);
        renderWishlist();
        notify("Wishlist item removed");
      }
      return;
    }

    const wishCart = target.closest(".wishlist-add-cart");
    if (wishCart) {
      const item = wishlist[Number(wishCart.dataset.index)];
      if (item) addToCart(item);
      return;
    }

    const card = target.closest(".product-card");
    if (!card) return;

    const product = getProduct(card);

    if (target.closest(".friend-button")) {
      location.hash = "inbox";
      const input = $("#inbox textarea");
      if (input) input.value = "I want to discuss: " + product.name;
      notify("Product discussion started");
      return;
    }

    const button = target.closest("button");
    if (!button) return;

    if (button.getAttribute("aria-label") === "Wishlist") {
      toggleWishlist(product);
    } else if (button.textContent.includes("Add to Cart")) {
      addToCart(product);
    }
  });

  // ---------- PRODUCT SEARCH ----------
  const searchInput = $(".search-box input");
  const searchButton = $(".search-box button");

  function searchProducts() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    let count = 0;

    $$(".product-card").forEach(card => {
      const match = card.textContent.toLowerCase().includes(query);
      card.style.display = match ? "" : "none";
      if (match) count++;
    });

    location.hash = "home";
    notify(query ? count + " product(s) found" : "Showing all products");
  }

  searchButton?.addEventListener("click", searchProducts);

  searchInput?.addEventListener("keydown", event => {
    if (event.key === "Enter") searchProducts();
  });

  $(".header-actions .icon-btn")?.addEventListener("click", () => {
    location.hash = "home";
    searchInput?.focus();
  });

  // ---------- FILE PREVIEW ----------
  function previewFiles(input) {
    const files = [...(input.files || [])];
    if (!files.length) return;

    const panel = input.closest(".upload-panel") ||
      input.closest(".feed-card") ||
      input.parentElement;

    if (!panel) return;

    let preview = $(".alaq-file-preview", panel);

    if (!preview) {
      preview = document.createElement("div");
      preview.className = "alaq-file-preview";
      preview.style.cssText =
        "display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;";
      panel.appendChild(preview);
    }

    files.forEach(file => {
      if (!file.type.startsWith("image/") &&
          !file.type.startsWith("video/")) return;

      const url = URL.createObjectURL(file);
      let element;

      if (file.type.startsWith("image/")) {
        element = document.createElement("img");
        element.alt = file.name;
        element.style.cssText =
          "width:110px;height:110px;object-fit:cover;border-radius:12px;";
      } else {
        element = document.createElement("video");
        element.controls = true;
        element.style.cssText =
          "width:180px;max-height:150px;border-radius:12px;";
      }

      element.src = url;
      preview.appendChild(element);
    });

    notify("Preview ready. Files are not uploaded online.");
  }

  $$('input[type="file"]').forEach(input => {
    input.addEventListener("change", () => previewFiles(input));
  });

  // ---------- FEED UPLOAD ----------
  const feedUpload = $("#feed .section-heading .primary-button");
  const feedInput = $('#feed input[type="file"]');

  feedUpload?.addEventListener("click", () => feedInput?.click());

  // ---------- FEED LIKE / COMMENT / SHARE ----------
  $$("#feed .feed-actions button").forEach(button => {
    button.addEventListener("click", () => {
      if (button.textContent.includes("Like") ||
          button.textContent.includes("Liked")) {
        const liked = button.dataset.liked === "yes";
        button.dataset.liked = liked ? "no" : "yes";
        button.textContent = liked ? "♡ Like" : "♥ Liked";
      } else if (button.textContent.includes("Comment")) {
        const comment = prompt("Write your comment:");
        if (comment?.trim()) notify("Comment saved as a local demo");
      } else {
        if (navigator.share) {
          navigator.share({
            title: "ALAQ",
            text: "Check out ALAQ!"
          }).catch(() => {});
        } else {
          notify("Share is not supported by this browser.");
        }
      }
    });
  });

  // ---------- CAMERA ----------
  $("#feed .upload-panel .secondary-button")?.addEventListener(
    "click",
    async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        notify("Camera is unavailable. Use HTTPS or a supported browser.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });

        const overlay = document.createElement("div");
        overlay.style.cssText =
          "position:fixed;inset:5%;background:#222;z-index:99999;" +
          "padding:12px;border-radius:18px;";

        const video = document.createElement("video");
        video.srcObject = stream;
        video.autoplay = true;
        video.playsInline = true;
        video.style.cssText =
          "width:100%;height:80%;object-fit:contain;";

        const close = document.createElement("button");
        close.textContent = "Close Camera";
        close.style.cssText = "padding:12px;margin-top:10px;";

        close.onclick = () => {
          stream.getTracks().forEach(track => track.stop());
          overlay.remove();
        };

        overlay.append(video, close);
        document.body.appendChild(overlay);

      } catch {
        notify("Camera permission denied or unavailable.");
      }
    }
  );

  // ---------- INBOX ----------
  const inbox = $("#inbox");
  const messageInput = $("textarea", inbox);
  const sendButton = [...$$("button", inbox)].find(button =>
    button.textContent.includes("Send")
  );

  function renderMessages() {
    let box = $("#alaqMessageHistory");

    if (!box && inbox) {
      box = document.createElement("div");
      box.id = "alaqMessageHistory";
      box.style.cssText =
        "padding:12px;margin:12px 0;background:#fff;border-radius:12px;";

      const panels = $$(".upload-panel", inbox);
      panels[panels.length - 1]?.prepend(box);
    }

    if (!box) return;

    box.innerHTML = messages.map(message => `
      <p style="padding:8px;background:#fce7ef;border-radius:10px;margin:6px 0">
        ${escapeHTML(message)}
      </p>
    `).join("");
  }

  sendButton?.addEventListener("click", () => {
    const message = messageInput?.value.trim();

    if (!message) {
      notify("Please write a message first.");
      return;
    }

    messages.push(message);
    saveData("alaq_messages", messages);

    messageInput.value = "";
    renderMessages();
    notify("Message saved on this device (demo).");
  });

  renderMessages();

  const newChatButton = [...$$("button", inbox)].find(button =>
    button.textContent.includes("New Chat")
  );

  newChatButton?.addEventListener("click", () => {
    const name = prompt("Enter friend's name:");
    if (name?.trim()) {
      notify("Chat with " + name.trim() + " needs a real chat backend.");
    }
  });

  const groupButton = [...$$("button", inbox)].find(button =>
    button.textContent.includes("Create Shopping Group")
  );

  groupButton?.addEventListener("click", () => {
    const name = prompt("Enter shopping group name:");
    if (name?.trim()) notify("Group created as a local demo: " + name);
  });

  const voiceButton = [...$$("button", inbox)].find(button =>
    button.textContent.includes("Start Voice Room")
  );

  voiceButton?.addEventListener("click", () => {
    notify("Voice rooms need a server connection.");
  });

  // ---------- BUSINESS PRODUCT PUBLISH ----------
  const businessPanel = $("#business .upload-panel");

  if (businessPanel) {
    const nameInput = $('input[type="text"]', businessPanel);
    const priceInput = $('input[type="number"]', businessPanel);
    const descriptionInput = $("textarea", businessPanel);
    const publishButton = $(".full-button", businessPanel);

    publishButton?.addEventListener("click", () => {
      const name = nameInput?.value.trim();
      const price = priceInput?.value.trim();
      const description = descriptionInput?.value.trim();

      if (!name || !price || Number(price) <= 0) {
        notify("Enter a valid product name and price.");
        return;
      }

      const grid = $(".product-grid");

      if (!grid) {
        notify("Product grid not found.");
        return;
      }

      const card = document.createElement("article");
      card.className = "product-card";

      card.innerHTML = `
        <div class="product-image">🛍️</div>
        <div class="product-info">
          <span class="tag">NEW</span>
          <h3>${escapeHTML(name)}</h3>
          <p class="price">Rs. ${escapeHTML(price)}</p>
          <p>${escapeHTML(description)}</p>
          <div class="product-actions">
            <button>Add to Cart</button>
            <button aria-label="Wishlist">♡</button>
          </div>
          <button class="friend-button">♡ Talk with Friend</button>
        </div>
      `;

      grid.prepend(card);

      nameInput.value = "";
      priceInput.value = "";
      descriptionInput.value = "";

      notify("Product added to this page!");
    });
  }

  // ---------- CHECKOUT & ORDERS ----------
  const orderButton = $("#placeOrderButton");
  const orderMessage = $("#orderMessage");
  const ordersList = $("#myOrdersList");

  function displayOrders() {
    if (!ordersList) return;

    if (!orders.length) {
      ordersList.textContent = "No orders placed yet.";
      return;
    }

    ordersList.innerHTML = orders.map(order => `
      <div style="padding:12px;margin:10px 0;background:#fce7ef;border-radius:12px;">
        <strong>Order #${escapeHTML(order.id)}</strong>
        <p>${escapeHTML(order.name)}</p>
        <p>${escapeHTML(order.city)}</p>
        <p>Items: ${Number(order.items) || 0}</p>
        <p>Status: ${escapeHTML(order.status)}</p>
        <p>${escapeHTML(order.date)}</p>
      </div>
    `).join("");
  }

  orderButton?.addEventListener("click", () => {
    if (!cart.length) {
      if (orderMessage) {
        orderMessage.textContent = "Your cart is empty. Add products first.";
      }
      return;
    }

    const name = $("#orderName")?.value.trim();
    const phone = $("#orderPhone")?.value.trim();
    const city = $("#orderCity")?.value.trim();
    const address = $("#orderAddress")?.value.trim();
    const screenshot = $("#orderPaymentScreenshot");

    if (!name || !phone || !city || !address) {
      orderMessage.textContent = "Complete all delivery details.";
      return;
    }

    if (!/^[0-9+\-\s]{10,16}$/.test(phone)) {
      orderMessage.textContent = "Enter a valid mobile number.";
      return;
    }

    if (!screenshot?.files?.length) {
      orderMessage.textContent = "Please select your payment screenshot.";
      return;
    }

    const order = {
      id: Date.now().toString().slice(-8),
      name,
      phone,
      city,
      address,
      items: cart.length,
      products: cart.map(item => item.name),
      status: "Pending payment verification",
      date: new Date().toLocaleString()
    };

    orders.push(order);
    saveData("alaq_orders", orders);

    cart = [];
    saveData("alaq_cart", cart);

    renderCart();
    displayOrders();

    orderMessage.textContent =
      "Demo order saved on this device. Screenshot was not uploaded.";

    notify("Order saved successfully!");

    $("#orderName").value = "";
    $("#orderPhone").value = "";
    $("#orderCity").value = "";
    $("#orderAddress").value = "";
    screenshot.value = "";
  });

  displayOrders();

  // Cart payment button opens checkout
  $("#cart .upload-panel .primary-button")?.addEventListener("click", () => {
    if (!cart.length) {
      notify("Add products to your cart first.");
      return;
    }
    location.hash = "checkout";
  });

  // ---------- ALKU AI DEMO ----------
  const alku = $("#alku");

  if (alku) {
    const alkuInput = $("textarea", alku);
    const alkuSend = [...$$("button", alku)].find(button =>
      button.textContent.includes("Send Message")
    );
    const aiBox = $(".ai-message", alku);

    function askAlku(question) {
      const q = question.toLowerCase();

      if (q.includes("product") || q.includes("find")) {
        return "Explore products in the Home section and use Search.";
      }

      if (q.includes("order") || q.includes("buy")) {
        return "Add a product to your cart and continue to Checkout.";
      }

      if (q.includes("payment") || q.includes("easypaisa")) {
        return "Payment verification is not connected yet. Verify payments through official records.";
      }

      if (q.includes("complaint") || q.includes("problem")) {
        return "Please submit your details in the Customer Complaint form.";
      }

      return "I'm ALKU, your ALAQ helper demo. Ask me about products, orders, payments or complaints.";
    }

    alkuSend?.addEventListener("click", () => {
      const question = alkuInput?.value.trim();

      if (!question) {
        notify("Write a question for ALKU.");
        return;
      }

      const reply = document.createElement("div");
      reply.className = "ai-message";

      const strong = document.createElement("strong");
      strong.textContent = "ALKU";

      const paragraph = document.createElement("p");
      paragraph.textContent = askAlku(question);

      reply.append(strong, paragraph);
      aiBox?.parentNode?.insertBefore(reply, aiBox.nextSibling);

      alkuInput.value = "";
    });

    $$(".ai-suggestions button", alku).forEach(button => {
      button.addEventListener("click", () => {
        alkuInput.value = button.textContent;
        alkuSend?.click();
      });
    });

    // Complaint form
    const panels = $$(".upload-panel", alku);
    const complaintPanel = panels[panels.length - 1];

    const inputs = complaintPanel
      ? $$('input[type="text"]', complaintPanel)
      : [];

    const complaintText = complaintPanel
      ? $("textarea", complaintPanel)
      : null;

    const complaintButton = complaintPanel
      ? $(".primary-button", complaintPanel)
      : null;

    complaintButton?.addEventListener("click", () => {
      const name = inputs[0]?.value.trim();
      const order = inputs[1]?.value.trim();
      const detail = complaintText?.value.trim();

      if (!name || !detail) {
        notify("Enter your name and complaint.");
        return;
      }

      complaints.push({
        name,
        order,
        detail,
        date: new Date().toLocaleString()
      });

      saveData("alaq_complaints", complaints);

      inputs.forEach(input => input.value = "");
      complaintText.value = "";

      notify("Complaint saved on this device (demo).");
    });
  }

  // ---------- CATCH THE STARS GAME ----------
  const game = $("#game");

  if (game) {
    const startButton = $(".game-card .primary-button", game);
    const area = $(".game-area", game);
    const scoreDisplay = $("#gameScore");

    let score = 0;
    let gameTimer = null;
    let endTimer = null;

    startButton?.addEventListener("click", () => {
      clearInterval(gameTimer);
      clearTimeout(endTimer);

      score = 0;
      scoreDisplay.textContent = "0";
      startButton.disabled = true;
      startButton.textContent = "Game Running...";

      area.innerHTML = "";

      const instruction = document.createElement("p");
      instruction.textContent = "Tap the stars to catch them!";
      area.appendChild(instruction);

      function addStar() {
        const star = document.createElement("button");

        star.textContent = ["⭐", "✦", "🌟"][
          Math.floor(Math.random() * 3)
        ];

        star.style.cssText =
          "font-size:28px;margin:8px;border:0;" +
          "background:#fce7ef;border-radius:50%;" +
          "padding:12px;cursor:pointer;";

        star.addEventListener("click", () => {
          score++;
          scoreDisplay.textContent = score;
          star.remove();
        });

        area.appendChild(star);
      }

      addStar();
      gameTimer = setInterval(addStar, 1100);

      endTimer = setTimeout(() => {
        clearInterval(gameTimer);
        startButton.disabled = false;
        startButton.textContent = "Play Again";
        instruction.textContent = "Game over! Your score: " + score;
        notify("Great game! Your score: " + score);
      }, 20000);
    });
  }

  // ---------- ACCOUNT SYSTEM DEMO ----------
  const accountArea = $("#accountArea");
  const accountForm = $("#accountForm");
  const accountTitle = $("#accountTitle");
  const accountName = $("#accountName");
  const accountEmail = $("#accountEmail");
  const accountPassword = $("#accountPassword");
  const accountSubmit = $("#accountSubmit");
  const accountMessage = $("#accountMessage");

  let accountMode = "signup";

  function showAccountForm(mode) {
    if (!accountForm) return;

    accountMode = mode;
    accountForm.style.display = "block";

    accountTitle.textContent = mode === "signup"
      ? "Create Your ALAQ Account"
      : "Sign In to ALAQ";

    accountName.style.display =
      mode === "signup" ? "block" : "none";

    accountSubmit.textContent =
      mode === "signup" ? "Create Account" : "Sign In";

    accountMessage.textContent = "";
  }

  function updateAccountDisplay() {
    if (!accountArea) return;

    const user = readData("alaq_demo_user", null);

    if (!user) {
      accountArea.innerHTML = `
        <button class="primary-button" id="showSignup">Create Account</button>
        <button class="secondary-button" id="showLogin">Sign In</button>
      `;
      return;
    }

    accountArea.innerHTML = `
      <h3>Welcome, ${escapeHTML(user.name)}! 💗</h3>
      <p>${escapeHTML(user.email)}</p>
      <button class="secondary-button" id="accountLogout">Logout</button>
    `;
  }

  async function passwordHash(password) {
    if (!crypto?.subtle) {
      throw new Error("Secure password hashing is unavailable. Open the app over HTTPS.");
    }

    const data = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return [...new Uint8Array(hash)]
      .map(byte => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  accountArea?.addEventListener("click", event => {
    if (event.target.id === "showSignup") {
      showAccountForm("signup");
    }

    if (event.target.id === "showLogin") {
      showAccountForm("login");
    }

    if (event.target.id === "accountLogout") {
      localStorage.removeItem("alaq_demo_user");
      updateAccountDisplay();
      notify("You have logged out.");
    }
  });

  $("#accountCancel")?.addEventListener("click", () => {
    accountForm.style.display = "none";
  });

  accountSubmit?.addEventListener("click", async () => {
    const name = accountName.value.trim();
    const email = accountEmail.value.trim().toLowerCase();
    const password = accountPassword.value;

    if (!email || !password || (accountMode === "signup" && !name)) {
      accountMessage.textContent = "Complete all required fields.";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      accountMessage.textContent = "Enter a valid email address.";
      return;
    }

    if (password.length < 6) {
      accountMessage.textContent = "Password must be at least 6 characters.";
      return;
    }

    accountSubmit.disabled = true;

    try {
      const users = readData("alaq_demo_users", []);
      const hash = await passwordHash(password);

      if (accountMode === "signup") {
        if (users.some(user => user.email === email)) {
          accountMessage.textContent = "This email is already registered.";
          return;
        }

        users.push({
          name,
          email,
          passwordHash: hash
        });

        saveData("alaq_demo_users", users);
        saveData("alaq_demo_user", { name, email });

        accountMessage.textContent = "Account created successfully!";

      } else {
        const user = users.find(item =>
          item.email === email && item.passwordHash === hash
        );

        if (!user) {
          accountMessage.textContent = "Incorrect email or password.";
          return;
        }

        saveData("alaq_demo_user", {
          name: user.name,
          email: user.email
        });

        accountMessage.textContent = "Login successful!";
      }

      accountPassword.value = "";
      updateAccountDisplay();

      setTimeout(() => {
        accountForm.style.display = "none";
        notify("Welcome to ALAQ!");
      }, 700);

    } catch (error) {
      accountMessage.textContent = error.message ||
        "Account operation failed.";
    } finally {
      accountSubmit.disabled = false;
    }
  });

  updateAccountDisplay();

  // ---------- NAVIGATION ----------
  function updateNavigation() {
    const current = location.hash || "#home";

    $$(".bottom-nav a").forEach(link => {
      const active = link.getAttribute("href") === current;

      link.style.fontWeight = active ? "800" : "400";
      link.setAttribute("aria-current", active ? "page" : "false");
    });
  }

  window.addEventListener("hashchange", updateNavigation);
  updateNavigation();

  // ---------- SERVICE WORKER ----------
  if ("serviceWorker" in navigator &&
      location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js")
        .catch(error => {
          console.error("Service Worker registration failed:", error);
        });
    });
  }

  console.log("ALAQ App Phase 1 JavaScript loaded successfully!");

});
