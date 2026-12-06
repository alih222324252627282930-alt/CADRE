
// ALAQ SHOPPING APP NAVIGATION

const pages = ["home", "search", "cart", "wishlist", "account"];

function showPage(page) {
  pages.forEach(id => {
    const section = document.getElementById(id);
    if (section) {
      section.style.display = id === page ? "block" : "none";
    }
  });

  document.querySelectorAll(".bottom-nav a").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === page
    );
  });

  window.scrollTo(0, 0);
}

// Navigation buttons
document.querySelectorAll(".bottom-nav a").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    showPage(link.dataset.page);
  });
});

// Initial page
showPage("home");

console.log("ALAQ navigation ready!");
