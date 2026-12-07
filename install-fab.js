(() => {
  const DISMISS_KEY = 'mon_coach_math_3e_install_dismissed';

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const isIosSafari = () => {
    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
    return isIos && isSafari;
  };

  if (isStandalone()) return;

  let deferredPrompt = null;

  const createFab = () => {
    const fab = document.createElement('div');
    fab.id = 'pwa-install-fab';
    fab.className = 'pwa-install-fab';
    fab.hidden = true;
    fab.setAttribute('role', 'region');
    fab.setAttribute('aria-label', "Installation de l'application");

    const installBtn = document.createElement('button');
    installBtn.type = 'button';
    installBtn.className = 'pwa-install-fab__action';
    installBtn.style.cssText =
      'background:none;border:none;color:inherit;font:inherit;display:inline-flex;align-items:center;gap:8px;padding:0;cursor:pointer;';
    installBtn.innerHTML = `<span aria-hidden="true">⬇️</span><span>Installer l'appli</span>`;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'pwa-install-fab__close';
    closeBtn.setAttribute('aria-label', "Masquer le bouton d'installation");
    closeBtn.textContent = '×';

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fab.hidden = true;
      try {
        sessionStorage.setItem(DISMISS_KEY, '1');
      } catch (_) {}
    });

    installBtn.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (outcome === 'accepted') {
          fab.hidden = true;
        }
        return;
      }

      if (isIosSafari()) {
        alert(
          "Pour installer Mon Coach Maths 3e sur iPhone/iPad : appuyez sur le bouton Partager (icône carré avec flèche), puis choisissez « Sur l'écran d'accueil »."
        );
      }
    });

    fab.append(installBtn, closeBtn);
    document.body.appendChild(fab);
    return fab;
  };

  const init = () => {
    const fab = createFab();
    const dismissed = (() => {
      try {
        return sessionStorage.getItem(DISMISS_KEY) === '1';
      } catch (_) {
        return false;
      }
    })();

    if (dismissed) return;

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      fab.hidden = false;
    });

    if (isIosSafari()) {
      fab.hidden = false;
    }

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      fab.hidden = true;
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
