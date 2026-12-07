
function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const selectedPage = document.getElementById(pageId);

  if (selectedPage) {
    selectedPage.classList.add("active");
    window.scrollTo(0, 0);
  }
}

function uploadContent() {
  document.getElementById("mediaUpload").click();
}

document.getElementById("mediaUpload").addEventListener("change", function() {
  const file = this.files[0];

  if (file) {
    alert("Your file is selected: " + file.name +
      ". Upload service will be connected in the next phase.");
  }
});

function openSearch() {
  showPage("home");
  document.querySelector(".search-box input").focus();
}

function openNotifications() {
  alert("ALAQ Notifications coming soon!");
}
