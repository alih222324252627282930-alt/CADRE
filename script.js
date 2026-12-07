
// ======================================
// ALAQ APP - MAIN JAVASCRIPT
// ======================================

document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  const readData = (key, fallback = []) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  };

  const saveData = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  };

  let cart = readData("alaq_cart");
  let wishlist = readData("alaq_wishlist");
  let complaints = readData("alaq_complaints");
  let messages = readData("alaq_messages");

  // ---------- SMALL NOTIFICATION ----------
  function notify(message) {
    let notice = $("#alaqNotice");

    if (!notice) {
      notice = document.createElement("div");
      notice.id = "alaqNotice";
      notice.style.cssText =
        "position:fixed;left:50%;bottom:85px;transform:translateX(-50%);" +
        "background:#222;color:white;padding:12px 18px;border-radius:20px;" +
        "z-index:9999;font-size:14px;max-width:85%;text-align:center;";
      document.body.appendChild(notice);
    }

    notice.textContent = message;
    notice.style.display = "block";

    clearTimeout(notice.timer);
    notice.timer = setTimeout(() => {
      notice.style.display = "none";
    }, 2400);
  }

  // ---------- PRODUCT INFORMATION ----------
  function getProduct(card) {
    return {
      name: $("h3", card)?.textContent.trim() || "ALAQ Product",
      price: $(".price", card)?.textContent.trim() || "Price not available",
      image: $(".product-image", card)?.textContent.trim() || "🛍️"
    };
  }

  function renderCart() {
    const section = $("#cart");
    if (!section) return;

    const empty = $(".empty-state", section);
    if (!empty) return;

    if (cart.length === 0) {
      empty.innerHTML = `
        <span>🛍️</span>
        <h3>Your cart is waiting</h3>
        <p>Add your favourite products to get started.</p>
        <a href="#home" class="primary-button">Start Shopping</a>
      `;
      return;
    }

    empty.innerHTML = `
      <h3>Your Cart (${cart.length} items)</h3>
      ${cart.map((item, index) => `
        <div style="padding:12px;border-bottom:1px solid #eee;text-align:left">
          <strong>${escapeHTML(item.image)} ${escapeHTML(item.name)}</strong>
          <p>${escapeHTML(item.price)}</p>
          <button class="remove-cart" data-index="${index}">Remove</button>
        </div>
      `).join("")}
      <p><strong>Items: ${cart.length}</strong></p>
      <button class="primary-button" id="alaqCheckout">Continue to Payment</button>
    `;
  }

  function renderWishlist() {
    const section = $("#wishlist");
    if (!section) return;

    const empty = $(".empty-state", section);
    if (!empty) return;

    if (wishlist.length === 0) {
      empty.innerHTML = `
        <span>♡</span>
        <h3>Your favourite things</h3>
        <p>Products you save will appear here.</p>
        <a href="#home" class="primary-button">Explore Products</a>
      `;
      return;
    }

    empty.innerHTML = `
      <h3>Saved Products (${wishlist.length})</h3>
      ${wishlist.map((item, index) => `
        <div style="padding:12px;border-bottom:1px solid #eee;text-align:left">
          <strong>${escapeHTML(item.image)} ${escapeHTML(item.name)}</strong>
          <p>${escapeHTML(item.price)}</p>
          <button class="remove-wishlist" data-index="${index}">Remove</button>
        </div>
      `).join("")}
    `;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  // ---------- ADD TO CART / WISHLIST ----------
  $$(".product-card").forEach(card => {
    const buttons = $$("button", card);

    buttons.forEach(button => {
      button.addEventListener("click", () => {
        const product = getProduct(card);

        if (button.textContent.includes("Add to Cart")) {
          cart.push(product);
          saveData("alaq_cart", cart);
          renderCart();
          notify(product.name + " added to cart!");
        }

        if (button.getAttribute("aria-label") === "Wishlist") {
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

        if (button.classList.contains("friend-button")) {
          location.hash = "inbox";
          const messageBox = $("#inbox textarea");
          if (messageBox) {
            messageBox.value = "I want to discuss: " + product.name;
          }
          notify("Product discussion started");
        }
      });
    });
  });

  renderCart();
  renderWishlist();

  // Remove cart items
  document.addEventListener("click", event => {
    const button = event.target.closest(".remove-cart");
    if (!button) return;

    cart.splice(Number(button.dataset.index), 1);
    saveData("alaq_cart", cart);
    renderCart();
    notify("Item removed from cart");
  });

  // Remove wishlist items
  document.addEventListener("click", event => {
    const button = event.target.closest(".remove-wishlist");
    if (!button) return;

    wishlist.splice(Number(button.dataset.index), 1);
    saveData("alaq_wishlist", wishlist);
    renderWishlist();
    notify("Item removed from Wishlist");
  });

  // ---------- PRODUCT SEARCH ----------
  const searchInput = $('.search-box input');
  const searchButton = $(".search-box button");

  function searchProducts() {
    const query = (searchInput?.value || "").toLowerCase().trim();
    let found = 0;

    $$(".product-card").forEach(card => {
      const text = card.textContent.toLowerCase();
      const match = text.includes(query);

      card.style.display = match ? "" : "none";
      if (match) found++;
    });

    location.hash = "home";
    notify(query ? `${found} product(s) found` : "Showing all products");
  }

  searchButton?.addEventListener("click", searchProducts);

  searchInput?.addEventListener("keydown", event => {
    if (event.key === "Enter") searchProducts();
  });

  // Header search button
  $(".header-actions .icon-btn")?.addEventListener("click", () => {
    location.hash = "home";
    searchInput?.focus();
  });

  // ---------- FILE PREVIEWS ----------
  function previewFiles(input) {
    const files = [...(input.files || [])];
    if (!files.length) return;

    const panel = input.closest(".upload-panel") || input.closest(".feed-card") || input.parentElement;
    if (!panel) return;

    let preview = $(".alaq-file-preview", panel);

    if (!preview) {
      preview = document.createElement("div");
      preview.className = "alaq-file-preview";
      preview.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;";
      panel.appendChild(preview);
    }

    files.forEach(file => {
      const url = URL.createObjectURL(file);
      let element;

      if (file.type.startsWith("image/")) {
        element = document.createElement("img");
        element.src = url;
        element.alt = file.name;
        element.style.cssText = "width:110px;height:110px;object-fit:cover;border-radius:12px;";
      } else if (file.type.startsWith("video/")) {
        element = document.createElement("video");
        element.src = url;
        element.controls = true;
        element.style.cssText = "width:180px;max-height:150px;border-radius:12px;";
      } else {
        return;
      }

      preview.appendChild(element);
    });

    notify("Preview ready. File is not uploaded to a server.");
  }

  $$('input[type="file"]').forEach(input => {
    input.addEventListener("change", () => previewFiles(input));
  });

  // ---------- FEED UPLOAD ----------
  const feedUploadButton = $("#feed .section-heading .primary-button");
  const feedFileInput = $('#feed input[type="file"]');

  feedUploadButton?.addEventListener("click", () => {
    feedFileInput?.click();
  });

  // ---------- FEED LIKE ----------
  $$("#feed .feed-actions button").forEach(button => {
    button.addEventListener("click", () => {
      if (button.textContent.includes("Like")) {
        const liked = button.dataset.liked === "yes";
        button.dataset.liked = liked ? "no" : "yes";
        button.textContent = liked ? "♡ Like" : "♥ Liked";
      } else if (button.textContent.includes("Comment")) {
        const comment = prompt("Write your comment:");
        if (comment?.trim()) notify("Comment saved on this device (demo)");
      } else {
        notify("Share this page using your browser's share option.");
        if (navigator.share) {
          navigator.share({ title: "ALAQ", text: "Check out ALAQ!" }).catch(() => {});
        }
      }
    });
  });

  // ---------- CAMERA ----------
  $("#feed .secondary-button")?.addEventListener("click", async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      notify("Camera is not available in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const cameraBox = document.createElement("div");
      cameraBox.style.cssText = "position:fixed;inset:10%;background:#222;z-index:9998;padding:12px;border-radius:18px;";

      const video = document.createElement("video");
      video.srcObject = stream;
      video.autoplay = true;
      video.playsInline = true;
      video.style.cssText = "width:100%;height:80%;object-fit:contain;";

      const close = document.createElement("button");
      close.textContent = "Close Camera";
      close.style.cssText = "padding:12px;margin-top:10px;";
      close.onclick = () => {
        stream.getTracks().forEach(track => track.stop());
        cameraBox.remove();
      };

      cameraBox.append(video, close);
      document.body.appendChild(cameraBox);
    } catch {
      notify("Camera permission denied or unavailable.");
    }
  });

  // ---------- CHAT DEMO ----------
  const inbox = $("#inbox");
  const messageInput = inbox ? $("textarea", inbox) : null;
  const sendButton = inbox ? [...$$("button", inbox)].find(button => button.textContent.includes("Send")) : null;

  function renderMessages() {
    let box = $("#alaqMessageHistory");

    if (!box && inbox) {
      box = document.createElement("div");
      box.id = "alaqMessageHistory";
      box.style.cssText = "padding:12px;margin:12px 0;background:#fff;border-radius:12px;";
      const panel = [...$$(".upload-panel", inbox)].pop();
      panel?.prepend(box);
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
      notify("Please write a message first");
      return;
    }

    messages.push(message);
    saveData("alaq_messages", messages);
    messageInput.value = "";
    renderMessages();
    notify("Message saved on this device (demo)");
  });

  renderMessages();

  // New Chat demo
  const newChatButton = [...$$("#inbox button")].find(button => button.textContent.includes("New Chat"));
  newChatButton?.addEventListener("click", () => {
    const name = prompt("Enter friend's name:");
    if (name?.trim()) notify("Chat with " + name.trim() + " is a demo. Backend needed for real chat.");
  });

  // Group shopping demo
  const groupButton = [...$$("#inbox button")].find(button => button.textContent.includes("Create Shopping Group"));
  groupButton?.addEventListener("click", () => {
    const groupName = prompt("Enter shopping group name:");
    if (groupName?.trim()) notify("Group '" + groupName.trim() + "' created as a local demo.");
  });

  // Voice room demo
  const voiceButton = [...$$("#inbox button")].find(button => button.textContent.includes("Start Voice Room"));
  voiceButton?.addEventListener("click", () => {
    notify("Live voice rooms will need a server connection.");
  });

  // ---------- BUSINESS PRODUCT DEMO ----------
  const businessPanel = $("#business .upload-panel");

  if (businessPanel) {
    const inputs = $$("input", businessPanel);
    const description = $("textarea", businessPanel);
    const publishButton = $(".full-button", businessPanel);

    publishButton?.addEventListener("click", () => {
      const name = inputs[0]?.value.trim();
      const price = inputs[1]?.value.trim();

      if (!name || !price) {
        notify("Enter product name and price first.");
        return;
      }

      const grid = $(".product-grid");
      if (grid) {
        const card = document.createElement("article");
        card.className = "product-card";
        card.innerHTML = `
          <div class="product-image">🛍️</div>
          <div class="product-info">
            <span class="tag">NEW</span>
            <h3>${escapeHTML(name)}</h3>
            <p class="price">Rs. ${escapeHTML(price)}</p>
            <div class="product-actions">
              <button>Add to Cart</button>
              <button aria-label="Wishlist">♡</button>
            </div>
            <button class="friend-button">♡ Talk with Friend</button>
          </div>
        `;
        grid.prepend(card);

        // Activate the new product's buttons
        const buttons = $$("button", card);
        buttons.forEach(button => {
          button.addEventListener("click", () => {
            const product = getProduct(card);

            if (button.textContent.includes("Add to Cart")) {
              cart.push(product);
              saveData("alaq_cart", cart);
              renderCart();
              notify("Added to cart!");
            } else if (button.getAttribute("aria-label") === "Wishlist") {
              wishlist.push(product);
              saveData("alaq_wishlist", wishlist);
              renderWishlist();
              notify("Added to Wishlist!");
            } else {
              location.hash = "inbox";
              if (messageInput) messageInput.value = "I want to discuss: " + product.name;
            }
          });
        });
      }

      inputs[0].value = "";
      description.value = "";
      inputs[1].value = "";
      notify("Product added to this page as a demo.");
    });
  }

  // ---------- PAYMENT DEMO ----------
  const checkoutButton = $("#alaqCheckout") || [...$$("button", $("#cart"))].find(button => button.textContent.includes("Continue to Payment"));

  document.addEventListener("click", event => {
    if (event.target.closest("#alaqCheckout") || event.target.closest("#cart .primary-button")?.textContent.includes("Continue to Payment")) {
      notify("Payment setup will be connected after official payment details and backend.");
    }
  });

  // ---------- ALKU BASIC DEMO ----------
  const alku = $("#alku");
  if (alku) {
    const alkuInput = $("textarea", alku);
    const alkuSend = [...$$("button", alku)].find(button => button.textContent.includes("Send Message"));
    const aiBox = $(".ai-message", alku);

    function askAlku(question) {
      const q = question.toLowerCase();
      if (q.includes("product") || q.includes("find")) return "You can explore products from the Home section and use the search bar.";
      if (q.includes("order") || q.includes("buy")) return "Add a product to your cart. Payment and order confirmation will be enabled after backend setup.";
      if (q.includes("payment") || q.includes("easypaisa")) return "ALAQ plans to support Easypaisa advance payment. Always verify payment through the official transaction record.";
      if (q.includes("complaint") || q.includes("problem")) return "Please submit your details in the Customer Complaint form below.";
      return "I'm ALKU, your ALAQ helper demo. Ask me about products, orders, payments or complaints.";
    }

    alkuSend?.addEventListener("click", () => {
      const question = alkuInput?.value.trim();
      if (!question) return notify("Write a question for ALKU.");

      const answer = askAlku(question);
      const reply = document.createElement("div");
      reply.className = "ai-message";
      reply.innerHTML = `<strong>ALKU</strong><p>${escapeHTML(answer)}</p>`;
      aiBox?.after(reply);
      alkuInput.value = "";
    });

    $$(".ai-suggestions button", alku).forEach(button => {
      button.addEventListener("click", () => {
        if (alkuInput) alkuInput.value = button.textContent;
        alkuSend?.click();
      });
    });

    // Complaint form
    const complaintPanel = [...$$(".upload-panel", alku)].pop();
    const complaintInputs = complaintPanel ? $$("input", complaintPanel) : [];
    const complaintText = complaintPanel ? $("textarea", complaintPanel) : null;
    const complaintButton = complaintPanel ? $(".primary-button", complaintPanel) : null;

    complaintButton?.addEventListener("click", () => {
      const name = complaintInputs[0]?.value.trim();
      const order = complaintInputs[1]?.value.trim();
      const detail = complaintText?.value.trim();

      if (!name || !detail) return notify("Please enter your name and complaint.");

      complaints.push({
        name,
        order,
        detail,
        date: new Date().toLocaleString()
      });

      saveData("alaq_complaints", complaints);
      complaintInputs[0].value = "";
      complaintInputs[1].value = "";
      complaintText.value = "";
      notify("Complaint saved on this device. Owner dashboard backend is still needed.");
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

    startButton?.addEventListener("click", () => {
      clearInterval(gameTimer);
      score = 0;
      scoreDisplay.textContent = score;
      startButton.disabled = true;
      startButton.textContent = "Game Running...";

      area.innerHTML = "";
      const instruction = document.createElement("p");
      instruction.textContent = "Tap the stars to catch them!";
      area.appendChild(instruction);

      function addStar() {
        const star = document.createElement("button");
        star.textContent = ["⭐", "✦", "🌟"][Math.floor(Math.random() * 3)];
        star.style.cssText =
          "font-size:28px;margin:8px;border:0;background:#fce7ef;" +
          "border-radius:50%;padding:12px;cursor:pointer;";

        star.onclick = () => {
          score++;
          scoreDisplay.textContent = score;
          star.remove();
        };

        area.appendChild(star);
      }

      addStar();
      gameTimer = setInterval(addStar, 1100);

      setTimeout(() => {
        clearInterval(gameTimer);
        startButton.disabled = false;
        startButton.textContent = "Play Again";
        instruction.textContent = "Game over! Your score: " + score;
        notify("Great game! Your score: " + score);
      }, 20000);
  
  // ---------- ALAQ ACCOUNT DEMO ----------

  const accountArea = document.getElementById("accountArea");
  const accountForm = document.getElementById("accountForm");
  const accountTitle = document.getElementById("accountTitle");
  const accountName = document.getElementById("accountName");
  const accountEmail = document.getElementById("accountEmail");
  const accountPassword = document.getElementById("accountPassword");
  const accountSubmit = document.getElementById("accountSubmit");
  const accountMessage = document.getElementById("accountMessage");

  let accountMode = "signup";

  function showAccountForm(mode) {
    accountMode = mode;
    accountForm.style.display = "block";
    accountTitle.textContent =
      mode === "signup" ? "Create Your ALAQ Account" : "Sign In to ALAQ";

    accountName.style.display = mode === "signup" ? "block" : "none";
    accountSubmit.textContent =
      mode === "signup" ? "Create Account" : "Sign In";

    accountMessage.textContent = "";
  }

  function updateAccountDisplay() {
    const user = JSON.parse(localStorage.getItem("alaq_demo_user") || "null");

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

  document.getElementById("showSignup")?.addEventListener("click", () => {
    showAccountForm("signup");
  });

  document.getElementById("showLogin")?.addEventListener("click", () => {
    showAccountForm("login");
  });

  document.getElementById("accountCancel")?.addEventListener("click", () => {
    accountForm.style.display = "none";
  });

  accountSubmit?.addEventListener("click", () => {
    const name = accountName.value.trim();
    const email = accountEmail.value.trim().toLowerCase();
    const password = accountPassword.value;

    if (!email || !password || (accountMode === "signup" && !name)) {
      accountMessage.textContent = "Please complete all required fields.";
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

    let users = JSON.parse(localStorage.getItem("alaq_demo_users") || "[]");

    if (accountMode === "signup") {
      if (users.some(user => user.email === email)) {
        accountMessage.textContent = "This email is already registered.";
        return;
      }

      // Demo only: never use this password storage in a real app.
      users.push({ name, email, password });
      localStorage.setItem("alaq_demo_users", JSON.stringify(users));

      localStorage.setItem("alaq_demo_user", JSON.stringify({ name, email }));
      accountMessage.textContent = "Account created successfully!";
    } else {
      const user = users.find(
        item => item.email === email && item.password === password
      );

      if (!user) {
        accountMessage.textContent = "Incorrect email or password.";
        return;
      }

      localStorage.setItem(
        "alaq_demo_user",
        JSON.stringify({ name: user.name, email: user.email })
      );

      accountMessage.textContent = "Login successful!";
    }

    accountPassword.value = "";
    updateAccountDisplay();

    setTimeout(() => {
      accountForm.style.display = "none";
      notify("Welcome to ALAQ!");
    }, 700);
  });

  accountArea?.addEventListener("click", event => {
    if (event.target.id === "accountLogout") {
      localStorage.removeItem("alaq_demo_user");
      updateAccountDisplay();
      notify("You have logged out.");
    }
  });

  updateAccountDisplay();
 
 });
  }

  // ---------- NAVIGATION ACTIVE STATE ----------
  function updateNavigation() {
    const current = location.hash || "#home";

    $$(".bottom-nav a").forEach(link => {
      link.style.fontWeight = link.getAttribute("href") === current ? "800" : "400";

  // ---------- ALAQ CHECKOUT & ORDERS ----------

  const orderButton = document.getElementById("placeOrderButton");
  const orderMessage = document.getElementById("orderMessage");
  const myOrdersList = document.getElementById("myOrdersList");

  let alaqOrders = JSON.parse(localStorage.getItem("alaq_orders") || "[]");

  function displayOrders() {
    if (!myOrdersList) return;

    if (alaqOrders.length === 0) {
      myOrdersList.textContent = "No orders placed yet.";
      return;
    }

    myOrdersList.innerHTML = alaqOrders.map(order => `
      <div style="padding:12px;margin:10px 0;background:#fce7ef;border-radius:12px;">
        <strong>Order #${escapeHTML(order.id)}</strong>
        <p>${escapeHTML(order.name)}</p>
        <p>${escapeHTML(order.city)}</p>
        <p>Items: ${order.items}</p>
        <p>Status: ${escapeHTML(order.status)}</p>
        <p>${escapeHTML(order.date)}</p>
      </div>
    `).join("");
  }

  orderButton?.addEventListener("click", () => {
    if (cart.length === 0) {
      orderMessage.textContent = "Your cart is empty. Add products first.";
      return;
    }

    const name = document.getElementById("orderName").value.trim();
    const phone = document.getElementById("orderPhone").value.trim();
    const city = document.getElementById("orderCity").value.trim();
    const address = document.getElementById("orderAddress").value.trim();
    const screenshot = document.getElementById("orderPaymentScreenshot");

    if (!name || !phone || !city || !address) {
      orderMessage.textContent = "Please complete all delivery details.";
      return;
    }

    if (!/^[0-9+\-\s]{10,16}$/.test(phone)) {
      orderMessage.textContent = "Please enter a valid mobile number.";
      return;
    }

    if (!screenshot.files.length) {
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
      status: "Pending payment verification",
      date: new Date().toLocaleString()
    };

    alaqOrders.push(order);

    localStorage.setItem("alaq_orders", JSON.stringify(alaqOrders));

    cart = [];
    localStorage.setItem("alaq_cart", JSON.stringify(cart));

    renderCart();
    displayOrders();

    orderMessage.textContent =
      "Your demo order has been saved on this device!";

    notify("ALAQ order saved successfully!");

    document.getElementById("orderName").value = "";
    document.getElementById("orderPhone").value = "";
    document.getElementById("orderCity").value = "";
    document.getElementById("orderAddress").value = "";
    screenshot.value = "";
  });

  displayOrders();

    });
  }

  window.addEventListener("hashchange", updateNavigation);
  updateNavigation();

  // ---------- OFFLINE SERVICE WORKER ----------
  if ("serviceWorker" in navigator && location.protocol.startsWith("ht