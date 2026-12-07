(function () {
  // Changez ce mot de passe selon votre besoin (ou hachez-le en SHA-256)
  const VALID_PASSWORDS = ["Amoussou2030"];
  const STORAGE_AUTH_KEY = "mcm3e_auth_ok_v1";
  const STORAGE_NAME_KEY = "mcm3e_student_name_v1";

  function injectStyles() {
    if (document.getElementById("mcm3e-auth-style")) return;
    const style = document.createElement("style");
    style.id = "mcm3e-auth-style";
    style.textContent = `
      #mcm3e-gate-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: #075E54;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      .mcm3e-gate-card {
        width: 100%;
        max-width: 380px;
        background: #ffffff;
        border-radius: 14px;
        padding: 24px 20px;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
        color: #111827;
      }
      .mcm3e-gate-card h2 {
        margin: 0 0 6px;
        font-size: 1.25rem;
        color: #075E54;
      }
      .mcm3e-gate-card p {
        margin: 0 0 16px;
        font-size: 0.9rem;
        color: #4b5563;
        line-height: 1.4;
      }
      .mcm3e-gate-input {
        width: 100%;
        box-sizing: border-box;
        padding: 12px 14px;
        border: 1.5px solid #cbd5e1;
        border-radius: 10px;
        font-size: 1rem;
        margin-bottom: 12px;
        outline: none;
      }
      .mcm3e-gate-input:focus {
        border-color: #128C7E;
      }
      .mcm3e-gate-btn {
        width: 100%;
        padding: 12px;
        border: none;
        border-radius: 10px;
        background: #128C7E;
        color: #ffffff;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
      }
      .mcm3e-gate-btn:active {
        background: #075E54;
      }
      .mcm3e-gate-error {
        color: #dc2626;
        font-size: 0.85rem;
        margin-bottom: 10px;
        min-height: 18px;
      }
      .mcm3e-header-student {
        margin-left: auto;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.18);
        font-size: 0.85rem;
        font-weight: 600;
        white-space: nowrap;
        pointer-events: none;
        user-select: none;
      }
    `;
    document.head.appendChild(style);
  }

  function renderStudentInHeader(studentName) {
    if (!studentName) return;
    let badge = document.getElementById("mcm3e-header-student");
    if (!badge) {
      badge = document.createElement("span");
      badge.id = "mcm3e-header-student";
      badge.className = "mcm3e-header-student";
      const header = document.querySelector("header") || document.querySelector(".app-header") || document.body.firstElementChild;
      if (header) {
        header.appendChild(badge);
      }
    }
    badge.textContent = studentName;
  }

  function removeOverlay() {
    const overlay = document.getElementById("mcm3e-gate-overlay");
    if (overlay) overlay.remove();
  }

  function showNameForm() {
    removeOverlay();
    const overlay = document.createElement("div");
    overlay.id = "mcm3e-gate-overlay";
    overlay.innerHTML = `
      <form class="mcm3e-gate-card" id="mcm3e-name-form">
        <h2>Bienvenue en 3e</h2>
        <p>Saisissez votre <strong>Nom et Prénom(s)</strong>. Ce nom sera affiché dans l'en-tête et <strong>ne pourra plus être modifié</strong>.</p>
        <input
          type="text"
          id="mcm3e-student-input"
          class="mcm3e-gate-input"
          placeholder="Ex. : Koffi Mensah"
          autocomplete="name"
          required
        />
        <div class="mcm3e-gate-error" id="mcm3e-name-error"></div>
        <button type="submit" class="mcm3e-gate-btn">Valider mon nom</button>
      </form>
    `;
    document.body.appendChild(overlay);

    const form = document.getElementById("mcm3e-name-form");
    const input = document.getElementById("mcm3e-student-input");
    const errorEl = document.getElementById("mcm3e-name-error");
    input.focus();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const cleanName = input.value.trim().replace(/\s+/g, " ");
      if (cleanName.length < 2) {
        errorEl.textContent = "Veuillez entrer un nom valide (au moins 2 caractères).";
        return;
      }
      if (localStorage.getItem(STORAGE_NAME_KEY)) {
        renderStudentInHeader(localStorage.getItem(STORAGE_NAME_KEY));
        removeOverlay();
        return;
      }
      localStorage.setItem(STORAGE_NAME_KEY, cleanName);
      renderStudentInHeader(cleanName);
      removeOverlay();
    });
  }

  function showPasswordForm() {
    removeOverlay();
    const overlay = document.createElement("div");
    overlay.id = "mcm3e-gate-overlay";
    overlay.innerHTML = `
      <form class="mcm3e-gate-card" id="mcm3e-pass-form">
        <h2>Mon Coach Math 3e</h2>
        <p>Entrez le mot de passe d'accès pour débloquer l'application.</p>
        <input
          type="password"
          id="mcm3e-pass-input"
          class="mcm3e-gate-input"
          placeholder="Mot de passe"
          autocomplete="current-password"
          required
        />
        <div class="mcm3e-gate-error" id="mcm3e-pass-error"></div>
        <button type="submit" class="mcm3e-gate-btn">Débloquer</button>
      </form>
    `;
    document.body.appendChild(overlay);

    const form = document.getElementById("mcm3e-pass-form");
    const input = document.getElementById("mcm3e-pass-input");
    const errorEl = document.getElementById("mcm3e-pass-error");
    input.focus();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const attempt = input.value.trim();
      if (VALID_PASSWORDS.includes(attempt)) {
        localStorage.setItem(STORAGE_AUTH_KEY, "1");
        showNameForm();
      } else {
        errorEl.textContent = "Mot de passe incorrect. Réessayez.";
        input.value = "";
        input.focus();
      }
    });
  }

  function initGate() {
    injectStyles();
    const isAuth = localStorage.getItem(STORAGE_AUTH_KEY) === "1";
    const savedName = localStorage.getItem(STORAGE_NAME_KEY);

    if (savedName) {
      renderStudentInHeader(savedName);
    }

    if (!isAuth) {
      showPasswordForm();
    } else if (!savedName) {
      showNameForm();
    } else {
      removeOverlay();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGate);
  } else {
    initGate();
  }
})();
