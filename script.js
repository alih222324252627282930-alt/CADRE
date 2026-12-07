
// ALAQ Install App Feature

let alaqInstallPrompt;

window.addEventListener("beforeinstallprompt", function(event) {
    event.preventDefault();
    alaqInstallPrompt = event;

    let installBtn = document.getElementById("alaqInstallBtn");

    if (!installBtn) {
        installBtn = document.createElement("button");
        installBtn.id = "alaqInstallBtn";
        installBtn.innerText = "📲 Install ALAQ";

        installBtn.style.cssText = `
            position: fixed;
            top: 15px;
            right: 15px;
            background: #222;
            color: white;
            padding: 12px 18px;
            border: none;
            border-radius: 25px;
            z-index: 9999;
            font-size: 14px;
        `;

        document.body.appendChild(installBtn);
    }

    installBtn.onclick = async function() {
        if (!alaqInstallPrompt) return;

        alaqInstallPrompt.prompt();

        await alaqInstallPrompt.userChoice;

        alaqInstallPrompt = null;
        installBtn.remove();
    };
});

window.addEventListener("appinstalled", function() {
    const installBtn = document.getElementById("alaqInstallBtn");
    if (installBtn) installBtn.remove();
});