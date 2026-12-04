/**
 * PORTFOLIO DAVIAN MBAYI — SCRIPT CLIENT
 * Thème clair/sombre, navigation, filtre des projets, copie de l'email,
 * calculateur de moyenne (fenêtre modale) et formulaire de contact.
 */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;

  // --- 1. THÈME CLAIR / SOMBRE ---
  // Le thème initial est posé par le petit script du <head> (réglage système
  // ou dernier choix mémorisé). Ici, on gère le bouton et le suivi du système.
  const themeToggle = document.getElementById('themeToggle');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  const THEME_COLORS = { dark: '#080b12', light: '#f5f6f8' };

  function readStoredTheme() {
    try {
      return localStorage.getItem('theme');
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (metaThemeColor) metaThemeColor.setAttribute('content', THEME_COLORS[theme]);
    if (themeToggle) {
      const label = theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
    }
  }

  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        // Stockage indisponible (navigation privée) : le choix vaut pour cette visite.
      }
    });
  }

  // Tant que le visiteur n'a rien choisi, on suit le réglage du système.
  const systemLight = window.matchMedia('(prefers-color-scheme: light)');
  const onSystemChange = (e) => {
    if (!readStoredTheme()) applyTheme(e.matches ? 'light' : 'dark');
  };
  if (systemLight.addEventListener) {
    systemLight.addEventListener('change', onSystemChange);
  } else if (systemLight.addListener) {
    systemLight.addListener(onSystemChange);
  }

  // --- 2. BARRE DE PROGRESSION ---
  const progressBar = document.getElementById('scrollProgressBar');
  const updateProgress = () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && totalHeight > 0) {
      progressBar.style.width = `${(window.scrollY / totalHeight) * 100}%`;
    }
  };

  // --- 3. NAVBAR & LIEN ACTIF ---
  const navbar = document.querySelector('.navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const onScroll = () => {
    updateProgress();
    navbar?.classList.toggle('scrolled', window.scrollY > 24);

    const scrollPosition = window.scrollY + 140;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPosition >= top && scrollPosition < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
        mobileNavLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- 4. MENU MOBILE ---
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileNav = document.getElementById('mobileNav');

  const setMobileNav = (open) => {
    if (!burgerBtn || !mobileNav) return;
    burgerBtn.classList.toggle('open', open);
    mobileNav.classList.toggle('open', open);
    burgerBtn.setAttribute('aria-expanded', open.toString());
    burgerBtn.setAttribute('aria-label', open ? 'Fermer le menu mobile' : 'Ouvrir le menu mobile');
  };

  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener('click', () => {
      setMobileNav(!burgerBtn.classList.contains('open'));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileNav(false));
    });

    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && !mobileNav.contains(e.target)) {
        setMobileNav(false);
      }
    });
  }

  // --- 5. RETOUR EN HAUT ---
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- 6. FILTRE DES PROJETS ---
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        if (filterValue === 'all' || categories.includes(filterValue)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 20);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 250);
        }
      });
    });
  });

  // --- 7. COPIE DE L'EMAIL & NOTIFICATION ---
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const toastNotice = document.getElementById('toastNotice');
  const toastMessage = document.getElementById('toastMessage');
  let toastTimer;

  function showToast(message = 'Email copié dans le presse-papier !') {
    if (!toastNotice) return;
    if (toastMessage) toastMessage.textContent = message;
    toastNotice.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotice.classList.remove('show');
    }, 3200);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'davianmbayi20@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
      } catch (err) {
        // Solution de repli pour les navigateurs sans API presse-papier
        const textarea = document.createElement('textarea');
        textarea.value = email;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      showToast('Email copié : ' + email);
    });
  }

  // --- 8. FENÊTRE MODALE ---
  const calcModal = document.getElementById('calcModal');
  const openCalcBtns = document.querySelectorAll('.open-calc-btn');
  const closeCalcBtn = document.getElementById('closeCalcBtn');
  let lastFocused = null;

  function openModal(modal) {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('calcInputNote')?.focus(), 50);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocused?.focus();
  }

  openCalcBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(calcModal);
    });
  });

  if (closeCalcBtn && calcModal) {
    closeCalcBtn.addEventListener('click', () => closeModal(calcModal));
    calcModal.addEventListener('click', (e) => {
      if (e.target === calcModal) closeModal(calcModal);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (calcModal?.classList.contains('active')) closeModal(calcModal);
      setMobileNav(false);
    }
  });

  // --- 9. CALCULATEUR DE MOYENNE ---
  let calcNotes = [
    { id: 1, valeur: 16, coef: 2 },
    { id: 2, valeur: 18, coef: 3 },
    { id: 3, valeur: 14.5, coef: 1 }
  ];
  let noteCounter = 4;

  const inputNote = document.getElementById('calcInputNote');
  const inputCoef = document.getElementById('calcInputCoef');
  const addNoteBtn = document.getElementById('calcAddBtn');
  const notesListEl = document.getElementById('calcNotesList');
  const calcComputeBtn = document.getElementById('calcComputeBtn');
  const calcClearBtn = document.getElementById('calcClearBtn');
  const calcResultEl = document.getElementById('calcResult');

  function resetResult() {
    if (!calcResultEl) return;
    calcResultEl.textContent = 'Moyenne : --/20';
    calcResultEl.classList.remove('is-pass', 'is-fail');
  }

  function renderCalcNotes() {
    if (!notesListEl) return;
    notesListEl.innerHTML = '';

    if (calcNotes.length === 0) {
      notesListEl.innerHTML = '<li class="calc-empty">Aucune note enregistrée.</li>';
      return;
    }

    calcNotes.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'calc-note-item';
      li.innerHTML = `
        <span>Note : <strong>${item.valeur}/20</strong> (coefficient ${item.coef})</span>
        <button class="calc-note-delete" type="button" title="Supprimer" aria-label="Supprimer la note ${item.valeur}/20" data-id="${item.id}">
          <svg class="icon" aria-hidden="true"><use href="#i-x"/></svg>
        </button>
      `;
      notesListEl.appendChild(li);
    });

    notesListEl.querySelectorAll('.calc-note-delete').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        // currentTarget : le bouton lui-même, même si le clic tombe sur l'icône
        const id = parseInt(e.currentTarget.getAttribute('data-id'), 10);
        calcNotes = calcNotes.filter((n) => n.id !== id);
        renderCalcNotes();
        resetResult();
      });
    });
  }

  function addNote() {
    if (!inputNote || !inputCoef) return;
    const val = parseFloat(inputNote.value);
    const coef = parseFloat(inputCoef.value);

    if (isNaN(val) || val < 0 || val > 20) {
      alert('Veuillez entrer une note valide entre 0 et 20.');
      inputNote.focus();
      return;
    }
    if (isNaN(coef) || coef <= 0) {
      alert('Veuillez entrer un coefficient supérieur à 0.');
      inputCoef.focus();
      return;
    }

    calcNotes.push({ id: noteCounter++, valeur: val, coef: coef });
    inputNote.value = '';
    inputCoef.value = '1';
    inputNote.focus();
    renderCalcNotes();
  }

  function computeMoyenne(silent = false) {
    if (!calcResultEl) return;
    if (calcNotes.length === 0) {
      if (!silent) alert('Veuillez d\'abord ajouter des notes.');
      return;
    }

    let sum = 0;
    let totalCoef = 0;
    calcNotes.forEach((n) => {
      sum += n.valeur * n.coef;
      totalCoef += n.coef;
    });

    const avg = sum / totalCoef;
    calcResultEl.textContent = `Moyenne : ${avg.toFixed(2)} / 20`;
    calcResultEl.classList.toggle('is-pass', avg >= 10);
    calcResultEl.classList.toggle('is-fail', avg < 10);
  }

  function clearAllNotes() {
    calcNotes = [];
    renderCalcNotes();
    resetResult();
  }

  if (addNoteBtn) addNoteBtn.addEventListener('click', addNote);
  [inputNote, inputCoef].forEach((input) => {
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addNote();
    });
  });
  if (calcComputeBtn) calcComputeBtn.addEventListener('click', () => computeMoyenne());
  if (calcClearBtn) calcClearBtn.addEventListener('click', clearAllNotes);

  renderCalcNotes();
  computeMoyenne(true);

  // --- 10. FORMULAIRE DE CONTACT (ouvre la messagerie du visiteur) ---
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('formName')?.value.trim();
      const email = document.getElementById('formEmail')?.value.trim();
      const subject = document.getElementById('formSubject')?.value.trim();
      const message = document.getElementById('formMessage')?.value.trim();

      if (!name || !email || !message) {
        alert('Veuillez renseigner tous les champs obligatoires.');
        return;
      }

      const mailSubject = '[Portfolio] ' + (subject || 'Prise de contact') + ' - ' + name;
      const mailBody = 'Nom: ' + name + '\nEmail: ' + email + '\n\nMessage:\n' + message;
      window.location.href = `mailto:davianmbayi20@gmail.com?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

      showToast('Ouverture de votre client mail...');
      contactForm.reset();
    });
  }
});
