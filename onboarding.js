// ============================================================
// onboarding.js — Tutoriel de démarrage en 3 étapes
// Ajouter dans index.html : <script src="onboarding.js"></script>
// S'affiche uniquement à la première visite
// ============================================================

(function () {
  'use strict';

  const STORAGE_KEY = 'caladmin-onboarding-done';

  // Ne pas afficher si déjà vu
  if (localStorage.getItem(STORAGE_KEY)) return;

  const steps = [
    {
      icon: '📅',
      title: 'Votre calendrier administratif',
      description:
        'Toutes les dates importantes sont déjà pré-remplies : échéances DGFIP, jours de paie 2026, jours fériés. Naviguez avec les flèches ou les onglets en haut.',
      tip: 'Astuce : Cliquez sur un jour pour voir ses événements en détail.',
    },
    {
      icon: '📝',
      title: 'Notes et alarmes',
      description:
        'Créez des notes avec 3 niveaux de priorité (faible, normal, urgent) et programmez des alarmes pour ne rien oublier. Glissez-déposez vos notes pour les réordonner.',
      tip: 'Astuce : Utilisez le micro 🎙️ pour dicter vos notes à la voix.',
    },
    {
      icon: '📱',
      title: 'Installez l\'application',
      description:
        'Ce calendrier est installable sur votre téléphone ! Cliquez sur "Installer" quand la bannière apparaît, ou allez dans le menu de votre navigateur > "Ajouter à l\'écran d\'accueil".',
      tip: 'Astuce : L\'app fonctionne même sans connexion Internet.',
    },
  ];

  let currentStep = 0;

  function createOnboarding() {
    const overlay = document.createElement('div');
    overlay.id = 'onboarding-overlay';
    overlay.innerHTML = `
      <style>
        #onboarding-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .onb-card {
          background: #1b263b;
          border: 1px solid rgba(255, 215, 0, 0.2);
          border-radius: 20px;
          padding: 40px 36px 32px;
          max-width: 440px;
          width: 100%;
          text-align: center;
          position: relative;
          box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        }
        .onb-icon { font-size: 3.5rem; margin-bottom: 16px; }
        .onb-title {
          font-size: 1.3rem;
          font-weight: 700;
          color: #fff;
          margin-bottom: 12px;
        }
        .onb-desc {
          font-size: 0.95rem;
          color: #94a3b8;
          line-height: 1.6;
          margin-bottom: 16px;
        }
        .onb-tip {
          background: rgba(255, 215, 0, 0.08);
          border: 1px solid rgba(255, 215, 0, 0.15);
          border-radius: 10px;
          padding: 10px 16px;
          font-size: 0.82rem;
          color: #ffd700;
          margin-bottom: 24px;
        }
        .onb-dots {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-bottom: 20px;
        }
        .onb-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.15);
          transition: all 0.3s;
        }
        .onb-dot.active {
          background: #ffd700;
          width: 28px;
          border-radius: 5px;
        }
        .onb-buttons {
          display: flex;
          gap: 10px;
          justify-content: center;
        }
        .onb-btn {
          padding: 11px 24px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
        }
        .onb-btn-skip {
          background: transparent;
          color: #94a3b8;
          border: 1px solid rgba(255,255,255,0.1);
        }
        .onb-btn-skip:hover { background: rgba(255,255,255,0.05); }
        .onb-btn-next {
          background: #ffd700;
          color: #0d1b2a;
        }
        .onb-btn-next:hover {
          background: #ffed4a;
          transform: translateY(-1px);
        }
        .onb-step-counter {
          position: absolute;
          top: 16px;
          right: 20px;
          font-size: 0.75rem;
          color: #64748b;
        }
      </style>
      <div class="onb-card">
        <div class="onb-step-counter" id="onb-counter"></div>
        <div class="onb-icon" id="onb-icon"></div>
        <div class="onb-title" id="onb-title"></div>
        <div class="onb-desc" id="onb-desc"></div>
        <div class="onb-tip" id="onb-tip"></div>
        <div class="onb-dots" id="onb-dots"></div>
        <div class="onb-buttons">
          <button class="onb-btn onb-btn-skip" id="onb-skip">Passer</button>
          <button class="onb-btn onb-btn-next" id="onb-next">Suivant</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('onb-skip').addEventListener('click', closeOnboarding);
    document.getElementById('onb-next').addEventListener('click', nextStep);

    renderStep();
  }

  function renderStep() {
    const step = steps[currentStep];
    document.getElementById('onb-icon').textContent = step.icon;
    document.getElementById('onb-title').textContent = step.title;
    document.getElementById('onb-desc').textContent = step.description;
    document.getElementById('onb-tip').textContent = step.tip;
    document.getElementById('onb-counter').textContent = `${currentStep + 1} / ${steps.length}`;

    // Dots
    const dotsHtml = steps
      .map((_, i) => `<div class="onb-dot ${i === currentStep ? 'active' : ''}"></div>`)
      .join('');
    document.getElementById('onb-dots').innerHTML = dotsHtml;

    // Bouton
    const nextBtn = document.getElementById('onb-next');
    if (currentStep === steps.length - 1) {
      nextBtn.textContent = 'C\'est parti !';
    } else {
      nextBtn.textContent = 'Suivant';
    }
  }

  function nextStep() {
    if (currentStep < steps.length - 1) {
      currentStep++;
      renderStep();
    } else {
      closeOnboarding();
    }
  }

  function closeOnboarding() {
    localStorage.setItem(STORAGE_KEY, 'true');
    const overlay = document.getElementById('onboarding-overlay');
    if (overlay) {
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.3s';
      setTimeout(() => overlay.remove(), 300);
    }
  }

  // Lancer après le chargement de la page
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(createOnboarding, 500));
  } else {
    setTimeout(createOnboarding, 500);
  }
})();
