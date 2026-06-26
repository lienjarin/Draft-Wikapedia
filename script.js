/* ============================================================
   WIKAPEDIA — script.js (SPA with Login Restriction)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Auth System
  initAuthModal();
  
  // ⭐ SPA Routing (MUST be called first)
  initSPARouting();
  
  // Core Features
  initNavigation();
  initLanguageSearchAndFilters();
  initContributionForm();
  initAudioButtons();
  initDatasetDownloads();
  initContributionTypeCards();
  initProgressBars();
  
  // Access restrictions
  initAccessRestrictions();
});

/* ──────────────────────────────────────────────────────────
   ⭐ SPA ROUTING — Show/hide sections on navigation
────────────────────────────────────────────────────────── */
function initSPARouting() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main > section.section');
  
  // ── Function to show a specific section ──
  function showSection(sectionId) {
    // Hide all sections
    sections.forEach(section => {
      section.classList.remove('page-active');
    });
    
    // Show the target section
    const target = document.getElementById(sectionId);
    if (target) {
      target.classList.add('page-active');
    }
    
    // Update nav links
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${sectionId}`) {
        link.classList.add('active');
      }
    });
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  
  // ── Get section from URL hash ──
  function getSectionFromHash() {
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(hash)) {
      return hash;
    }
    return 'home'; // Default to home
  }
  
  // ── Handle navigation click ──
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const href = this.getAttribute('href');
      const sectionId = href.replace('#', '');
      
      // Update URL hash without scrolling
      history.pushState(null, '', href);
      
      // Check if section is protected and user is not logged in
      const section = document.getElementById(sectionId);
      if (section && section.classList.contains('protected-section') && !window.isUserLoggedIn?.()) {
        window.showRestrictionOverlay?.(`#${sectionId}`);
        return;
      }
      
      showSection(sectionId);
    });
  });
  
  // ── Handle browser back/forward ──
  window.addEventListener('popstate', function() {
    const sectionId = getSectionFromHash();
    const section = document.getElementById(sectionId);
    if (section && section.classList.contains('protected-section') && !window.isUserLoggedIn?.()) {
      window.location.hash = '#home';
      showSection('home');
      return;
    }
    showSection(sectionId);
  });
  
  // ── Initial load ──
  const initialSection = getSectionFromHash();
  const section = document.getElementById(initialSection);
  if (section && section.classList.contains('protected-section') && !window.isUserLoggedIn?.()) {
    window.location.hash = '#home';
    showSection('home');
  } else {
    showSection(initialSection);
  }
  
  // ── Expose for other functions ──
  window.navigateTo = showSection;
}

/* ──────────────────────────────────────────────────────────
   AUTH SYSTEM — Login / Sign Up Modal
────────────────────────────────────────────────────────── */
function initAuthModal() {
  const modal = document.getElementById('authModal');
  const closeBtn = document.getElementById('authModalClose');
  const loginBtn = document.getElementById('navLoginBtn');
  const signupBtn = document.getElementById('navSignupBtn');
  const switchToSignup = document.getElementById('switchToSignup');
  const switchToLogin = document.getElementById('switchToLogin');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const loginTab = document.getElementById('tabLogin');
  const signupTab = document.getElementById('tabSignup');
  const heroContributeBtn = document.querySelector('.hero-contribute-btn');

  let isLoggedIn = false;
  let currentUser = null;

  // ── Open modal ──
  function openModal(tab = 'login', redirectTo = null) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setActiveTab(tab);
    
    if (redirectTo) {
      modal.dataset.redirect = redirectTo;
    }
  }

  // ── Close modal ──
  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    delete modal.dataset.redirect;
  }

  // ── Switch tabs ──
  function setActiveTab(tab) {
    if (tab === 'login') {
      loginTab.classList.add('active');
      loginTab.setAttribute('aria-selected', 'true');
      signupTab.classList.remove('active');
      signupTab.setAttribute('aria-selected', 'false');
      loginForm.classList.add('active');
      signupForm.classList.remove('active');
    } else {
      signupTab.classList.add('active');
      signupTab.setAttribute('aria-selected', 'true');
      loginTab.classList.remove('active');
      loginTab.setAttribute('aria-selected', 'false');
      signupForm.classList.add('active');
      loginForm.classList.remove('active');
    }
  }

  // ── Login handler ──
  function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
      alert('Please fill in all fields.');
      return;
    }

    isLoggedIn = true;
    currentUser = { email, name: email.split('@')[0] };
    closeModal();
    updateUIForLoggedInUser();
    showNotification(`Welcome back, ${currentUser.name}!`);
    
    const redirect = modal.dataset.redirect;
    if (redirect) {
      setTimeout(() => {
        window.navigateTo?.(redirect.replace('#', ''));
        document.getElementById('restrictionOverlay')?.classList.add('hidden');
      }, 300);
    }
  }

  // ── Signup handler ──
  function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    const language = document.getElementById('signupLanguage').value;
    const termsChecked = document.querySelector('#signupForm .auth-checkbox input').checked;

    if (!name || !email || !password || !language) {
      alert('Please fill in all required fields.');
      return;
    }

    if (!termsChecked) {
      alert('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }

    isLoggedIn = true;
    currentUser = { name, email, language };
    closeModal();
    updateUIForLoggedInUser();
    showNotification(`Welcome to Wikapedia, ${name}! 🎉`);
    
    const redirect = modal.dataset.redirect;
    if (redirect) {
      setTimeout(() => {
        window.navigateTo?.(redirect.replace('#', ''));
        document.getElementById('restrictionOverlay')?.classList.add('hidden');
      }, 300);
    }
  }

  // ── Update UI when logged in ──
  function updateUIForLoggedInUser() {
    const navAuth = document.querySelector('.nav-auth-buttons');
    
    if (navAuth) {
      navAuth.innerHTML = `
        <span class="user-greeting" style="color: var(--navy); font-weight: 600; font-size: .875rem; display: flex; align-items: center; gap: 8px;">
          <i class="fas fa-user-circle" style="font-size: 1.25rem; color: var(--gold);"></i>
          ${currentUser.name}
        </span>
        <button class="btn btn-outline btn-sm nav-auth-btn" id="logoutBtn">
          <i class="fas fa-sign-out-alt"></i> Logout
        </button>
      `;
      
      document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
    }

    // Update hero CTA
    const heroBtn = document.querySelector('.hero-contribute-btn');
    if (heroBtn) {
      heroBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Start Contributing';
      heroBtn.removeEventListener('click', openModal);
      heroBtn.addEventListener('click', () => {
        window.navigateTo?.('contribute');
      });
    }

    // Update Explore button
    const exploreBtn = document.querySelector('.hero-actions .btn-secondary');
    if (exploreBtn) {
      exploreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.navigateTo?.('explore');
      });
    }

    document.querySelectorAll('.protected-section').forEach(section => {
      section.classList.add('protected-unlocked');
    });

    document.querySelectorAll('.protected-content').forEach(el => {
      el.style.pointerEvents = 'auto';
      el.style.opacity = '1';
    });

    const submitBtn = document.getElementById('submitContribution');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit for AI Check';
    }

    document.getElementById('restrictionOverlay')?.classList.add('hidden');
    
    const currentHash = window.location.hash.replace('#', '') || 'home';
    const currentSection = document.getElementById(currentHash);
    if (currentSection && currentSection.classList.contains('protected-section')) {
      document.querySelectorAll('main > section.section').forEach(s => {
        s.classList.remove('page-active');
      });
      currentSection.classList.add('page-active');
    }
  }

  // ── Logout handler ──
  function handleLogout() {
    isLoggedIn = false;
    currentUser = null;
    sessionStorage.removeItem('wikapedia_session');
    
    const navAuth = document.querySelector('.nav-auth-buttons');
    if (navAuth) {
      navAuth.innerHTML = `
        <button class="btn btn-outline btn-sm nav-auth-btn" id="navLoginBtn">
          <i class="fas fa-sign-in-alt"></i> Login
        </button>
        <button class="btn btn-primary btn-sm nav-auth-btn" id="navSignupBtn">
          <i class="fas fa-user-plus"></i> Sign Up
        </button>
      `;
      
      document.getElementById('navLoginBtn')?.addEventListener('click', () => openModal('login'));
      document.getElementById('navSignupBtn')?.addEventListener('click', () => openModal('signup'));
    }

    const heroBtn = document.querySelector('.hero-contribute-btn');
    if (heroBtn) {
      heroBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Start Contributing';
      heroBtn.removeEventListener('click', () => {});
      heroBtn.addEventListener('click', () => openModal('login'));
    }

    document.querySelectorAll('.protected-section').forEach(section => {
      section.classList.remove('protected-unlocked');
    });

    document.querySelectorAll('.protected-content').forEach(el => {
      el.style.pointerEvents = 'none';
      el.style.opacity = '0.5';
    });

    const submitBtn = document.getElementById('submitContribution');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-lock"></i> Login to Contribute';
    }

    window.location.hash = '#home';
    document.querySelectorAll('main > section.section').forEach(s => {
      s.classList.remove('page-active');
    });
    document.getElementById('home')?.classList.add('page-active');

    showNotification('You have been logged out.');
  }

  // ── Notification system ──
  function showNotification(message) {
    const existing = document.querySelector('.custom-notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = 'custom-notification';
    notification.innerHTML = `
      <span>${message}</span>
      <button class="notif-close"><i class="fas fa-times"></i></button>
    `;
    notification.style.cssText = `
      position: fixed;
      bottom: 30px;
      right: 30px;
      background: var(--navy);
      color: var(--white);
      padding: 16px 24px;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      border-left: 4px solid var(--gold);
      display: flex;
      align-items: center;
      gap: 16px;
      z-index: 9998;
      max-width: 400px;
      animation: slideUp 0.3s ease;
      font-size: .9375rem;
    `;
    
    document.body.appendChild(notification);
    notification.querySelector('.notif-close').addEventListener('click', () => notification.remove());
    
    setTimeout(() => {
      if (notification.parentNode) notification.remove();
    }, 5000);
  }

  // ── Check if user is logged in ──
  window.isUserLoggedIn = () => isLoggedIn;
  window.getCurrentUser = () => currentUser;
  window.openAuthModal = openModal;
  window.closeAuthModal = closeModal;

  // ── Event Listeners ──
  loginBtn?.addEventListener('click', () => openModal('login'));
  signupBtn?.addEventListener('click', () => openModal('signup'));

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) closeModal();
  });

  loginTab?.addEventListener('click', () => setActiveTab('login'));
  signupTab?.addEventListener('click', () => setActiveTab('signup'));

  switchToSignup?.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveTab('signup');
  });
  switchToLogin?.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveTab('login');
  });

  loginForm?.addEventListener('submit', handleLogin);
  signupForm?.addEventListener('submit', handleSignup);

  heroContributeBtn?.addEventListener('click', () => {
    if (isLoggedIn) {
      window.navigateTo?.('contribute');
    } else {
      openModal('login', '#contribute');
    }
  });

  document.getElementById('restrictionLoginBtn')?.addEventListener('click', () => {
    const overlay = document.getElementById('restrictionOverlay');
    const redirect = overlay?.dataset.redirect || null;
    openModal('login', redirect);
  });
  
  document.getElementById('restrictionSignupBtn')?.addEventListener('click', () => {
    const overlay = document.getElementById('restrictionOverlay');
    const redirect = overlay?.dataset.redirect || null;
    openModal('signup', redirect);
  });

  const savedSession = sessionStorage.getItem('wikapedia_session');
  if (savedSession) {
    try {
      const data = JSON.parse(savedSession);
      isLoggedIn = true;
      currentUser = data;
      updateUIForLoggedInUser();
    } catch (e) {}
  }

  const originalLogin = handleLogin;
  handleLogin = function(e) {
    originalLogin(e);
    if (isLoggedIn) {
      sessionStorage.setItem('wikapedia_session', JSON.stringify(currentUser));
    }
  };

  const originalSignup = handleSignup;
  handleSignup = function(e) {
    originalSignup(e);
    if (isLoggedIn) {
      sessionStorage.setItem('wikapedia_session', JSON.stringify(currentUser));
    }
  };
}

/* ──────────────────────────────────────────────────────────
   ACCESS RESTRICTIONS
────────────────────────────────────────────────────────── */
function initAccessRestrictions() {
  const overlay = document.getElementById('restrictionOverlay');
  
  const protectedSections = ['#contribute', '#waray-pack', '#explore', '#developers'];

  protectedSections.forEach(selector => {
    const section = document.querySelector(selector);
    if (section) {
      section.classList.add('protected-section');
    }
  });

  const protectedElements = [
    '.contribution-types-grid', '.contribution-form', '.waray-export-actions',
    '.waray-phrase-table-wrapper', '.dev-cards-grid', '.api-preview-block',
    '.play-btn', '#downloadJSON', '#downloadCSV', '#downloadSampleData', '#viewAPI'
  ];

  protectedElements.forEach(selector => {
    document.querySelectorAll(selector).forEach(el => {
      el.classList.add('protected-content');
      el.style.pointerEvents = 'none';
      el.style.opacity = '0.5';
    });
  });

  document.querySelectorAll('.language-card .lang-card-cta, .explore-btn').forEach(el => {
    el.classList.add('protected-content');
    el.style.pointerEvents = 'none';
    el.style.opacity = '0.5';
  });

  document.querySelectorAll('.dev-card .dev-card-btn, .api-docs-btn').forEach(el => {
    el.classList.add('protected-content');
    el.style.pointerEvents = 'none';
    el.style.opacity = '0.5';
  });

  window.showRestrictionOverlay = function(redirect) {
    if (!overlay) return;
    overlay.classList.remove('hidden');
    if (redirect) {
      overlay.dataset.redirect = redirect;
    }
    document.body.style.overflow = 'hidden';
  };

  window.hideRestrictionOverlay = function() {
    if (!overlay) return;
    overlay.classList.add('hidden');
    delete overlay.dataset.redirect;
    document.body.style.overflow = '';
  };

  document.addEventListener('click', function(e) {
    const protectedElement = e.target.closest('.protected-content');
    if (protectedElement) {
      const isInteractive = e.target.closest('button, a, input, select, .btn, .play-btn, .export-btn, .lang-card-cta, .dev-card-btn');
      if (isInteractive) {
        e.preventDefault();
        e.stopPropagation();
        
        if (!window.isUserLoggedIn?.()) {
          const section = protectedElement.closest('section[id]');
          const targetId = section ? `#${section.id}` : null;
          window.showRestrictionOverlay(targetId);
        }
      }
    }
  }, true);

  if (window.isUserLoggedIn?.()) {
    document.querySelectorAll('.protected-content').forEach(el => {
      el.style.pointerEvents = 'auto';
      el.style.opacity = '1';
    });
    document.querySelectorAll('.protected-section').forEach(el => {
      el.classList.add('protected-unlocked');
    });
  }
}

/* ──────────────────────────────────────────────────────────
   NAVIGATION — Mobile menu only
────────────────────────────────────────────────────────── */
function initNavigation() {
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', e => {
      if (!header?.contains(e.target)) {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

/* ──────────────────────────────────────────────────────────
   LANGUAGE SEARCH + FILTERS
────────────────────────────────────────────────────────── */
function initLanguageSearchAndFilters() {
  const searchInput = document.getElementById('languageSearch');
  const languageGrid = document.getElementById('languageGrid');
  const noResults = document.getElementById('noResultsMessage');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = languageGrid ? Array.from(languageGrid.querySelectorAll('.language-card')) : [];

  if (!searchInput || !languageGrid || cards.length === 0) return;

  let activeFilter = 'all';

  function normalizeStatus(rawStatus) {
    if (!rawStatus) return '';
    const s = rawStatus.toLowerCase().replace(/\s+/g, '-');
    if (s.startsWith('needs')) return 'needs-contributors';
    return s;
  }

  function filterCards() {
    const query = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    cards.forEach(card => {
      const language = (card.dataset.language || '').toLowerCase();
      const region = (card.dataset.region || '').toLowerCase();
      const status = normalizeStatus(card.dataset.status);

      const matchesSearch = !query || language.includes(query) || region.includes(query) || status.includes(query);
      const matchesFilter = activeFilter === 'all' || status === activeFilter;

      const visible = matchesSearch && matchesFilter;
      card.style.display = visible ? '' : 'none';
      if (visible) visibleCount++;
    });

    if (noResults) {
      noResults.classList.toggle('hidden', visibleCount > 0);
    }
  }

  searchInput.addEventListener('input', filterCards);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter || 'all';
      filterCards();
    });
  });
}

/* ──────────────────────────────────────────────────────────
   PROGRESS BARS
────────────────────────────────────────────────────────── */
function initProgressBars() {
  const bars = document.querySelectorAll('.lang-progress-fill, .mockup-progress-fill');

  function animateBar(bar) {
    const target = bar.style.width || '0%';
    bar.style.width = '0%';
    void bar.offsetWidth;
    bar.style.transition = 'width .7s cubic-bezier(.4,0,.2,1)';
    bar.style.width = target;
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateBar(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    bars.forEach(bar => observer.observe(bar));
  } else {
    bars.forEach(animateBar);
  }
}

/* ──────────────────────────────────────────────────────────
   CONTRIBUTION FORM
────────────────────────────────────────────────────────── */
function initContributionForm() {
  const form = document.getElementById('contributionForm');
  const verificationResult = document.getElementById('verificationResult');
  const pipelineSteps = document.querySelectorAll('.pipeline-step');
  const submitBtn = document.getElementById('submitContribution');

  if (submitBtn && !window.isUserLoggedIn?.()) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-lock"></i> Login to Contribute';
  }

  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    if (!window.isUserLoggedIn?.()) {
      window.showRestrictionOverlay?.('#contribute');
      return;
    }

    const language = form.querySelector('#languageSelect')?.value?.trim() || '';
    const region = form.querySelector('#regionDialect')?.value?.trim() || '';
    const wordPhrase = form.querySelector('#wordPhrase')?.value?.trim() || '';
    const translation = form.querySelector('#englishTranslation')?.value?.trim() || '';
    const category = form.querySelector('#category')?.value?.trim() || '';
    const consent = form.querySelector('#consentCheckbox')?.checked;

    const missing = [];
    if (!language) missing.push('Language');
    if (!region) missing.push('Region or dialect');
    if (!wordPhrase) missing.push('Word or phrase');
    if (!translation) missing.push('English translation');
    if (!category) missing.push('Category');
    if (!consent) missing.push('Consent checkbox');

    if (missing.length > 0) {
      showVerificationResult(verificationResult, 'error',
        `<strong>Please complete the following required fields:</strong>
         <ul class="validation-list">${missing.map(f => `<li>${f}</li>`).join('')}</ul>`
      );
      return;
    }

    showVerificationResult(verificationResult, 'loading',
      `<span class="vr-loader" aria-live="polite">🤖 Running AI-assisted verification…</span>`
    );

    updatePipeline(pipelineSteps, 'submitted');

    setTimeout(() => {
      updatePipeline(pipelineSteps, 'ai-checking');

      setTimeout(() => {
        runMockVerification({
          phrase: wordPhrase,
          translation,
          language: capitalize(language),
          category,
          region,
        }, verificationResult);

        updatePipeline(pipelineSteps, 'community-review');
      }, 900);
    }, 1000);
  });
}

function runMockVerification(data, container) {
  if (!container) return;

  const confidences = [87, 91, 92, 94, 96];
  const confidence = confidences[Math.floor(Math.random() * confidences.length)];

  const html = `
    <div class="vr-card">
      <div class="vr-header">
        <span class="vr-badge ai-pill">AI Checked</span>
        <span class="vr-timestamp">${new Date().toLocaleTimeString()}</span>
      </div>

      <div class="vr-phrase-block">
        <p class="vr-phrase">"${escapeHtml(data.phrase)}"</p>
        <p class="vr-meta">${escapeHtml(data.language)} &nbsp;·&nbsp; ${escapeHtml(data.category)} &nbsp;·&nbsp; ${escapeHtml(data.region)}</p>
      </div>

      <ul class="vr-checks">
        <li class="vr-check vr-pass">
          <span class="vr-check-icon">✓</span>
          <span class="vr-check-label">Duplicate Check</span>
          <span class="vr-check-value">Passed</span>
        </li>
        <li class="vr-check vr-pass">
          <span class="vr-check-icon">✓</span>
          <span class="vr-check-label">Language Match</span>
          <span class="vr-check-value">Likely correct</span>
        </li>
        <li class="vr-check vr-pass">
          <span class="vr-check-icon">✓</span>
          <span class="vr-check-label">Translation Confidence</span>
          <span class="vr-check-value">${confidence}%</span>
        </li>
        <li class="vr-check vr-neutral">
          <span class="vr-check-icon">–</span>
          <span class="vr-check-label">Audio Clarity</span>
          <span class="vr-check-value">No audio provided</span>
        </li>
        <li class="vr-check vr-pass">
          <span class="vr-check-icon">✓</span>
          <span class="vr-check-label">Safety Check</span>
          <span class="vr-check-value">Passed</span>
        </li>
        <li class="vr-check vr-pending">
          <span class="vr-check-icon">⏳</span>
          <span class="vr-check-label">Human Review Needed</span>
          <span class="vr-check-value">Yes</span>
        </li>
      </ul>

      <p class="vr-note">
        🤝 AI helps check quality, but native speakers and trusted reviewers make the final decision.
      </p>
    </div>
  `;

  showVerificationResult(container, 'success', html);
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showVerificationResult(container, type, html) {
  if (!container) return;
  container.innerHTML = html;
  container.className = `verification-result ${type}`;
  container.classList.remove('hidden');
}

function updatePipeline(steps, currentStage) {
  const order = ['submitted', 'ai-checking', 'community-review', 'verified', 'published'];
  const currentIndex = order.indexOf(currentStage);

  steps.forEach(step => {
    const stage = step.dataset.stage;
    const idx = order.indexOf(stage);

    step.classList.remove('active', 'completed', 'pending');

    if (idx < currentIndex) step.classList.add('completed');
    else if (idx === currentIndex) step.classList.add('active');
    else step.classList.add('pending');
  });
}

/* ──────────────────────────────────────────────────────────
   AUDIO BUTTONS
────────────────────────────────────────────────────────── */
function initAudioButtons() {
  document.querySelectorAll('.play-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      if (!window.isUserLoggedIn?.()) {
        e.preventDefault();
        e.stopPropagation();
        window.showRestrictionOverlay?.('#waray-pack');
        return;
      }

      if (this.dataset.playing === 'true') return;

      const originalText = this.innerHTML;
      const phrase = this.dataset.phrase || 'this phrase';
      this.dataset.playing = 'true';
      this.innerHTML = '<i class="fas fa-pause"></i> Playing…';
      this.style.background = 'var(--gold)';
      this.style.color = 'var(--navy)';

      const notice = document.createElement('span');
      notice.className = 'audio-demo-notice';
      notice.textContent = `Demo playback for "${phrase}"`;
      notice.setAttribute('role', 'status');
      notice.setAttribute('aria-live', 'polite');
      this.insertAdjacentElement('afterend', notice);

      setTimeout(() => {
        this.innerHTML = originalText;
        this.style.background = '';
        this.style.color = '';
        this.dataset.playing = 'false';
        notice.remove();
      }, 1500);
    });
  });
}

/* ──────────────────────────────────────────────────────────
   DATASET DOWNLOADS
────────────────────────────────────────────────────────── */
function initDatasetDownloads() {
  const dlSampleBtn = document.getElementById('downloadSampleData');
  if (dlSampleBtn) {
    dlSampleBtn.addEventListener('click', function(e) {
      if (!window.isUserLoggedIn?.()) {
        e.preventDefault();
        window.showRestrictionOverlay?.('#developers');
        return;
      }
      downloadJSON();
    });
  }

  const dlJSON = document.getElementById('downloadJSON');
  const dlCSV = document.getElementById('downloadCSV');
  const viewAPI = document.getElementById('viewAPI');

  if (dlJSON) {
    dlJSON.addEventListener('click', function(e) {
      if (!window.isUserLoggedIn?.()) {
        e.preventDefault();
        window.showRestrictionOverlay?.('#waray-pack');
        return;
      }
      downloadJSON();
    });
  }

  if (dlCSV) {
    dlCSV.addEventListener('click', function(e) {
      if (!window.isUserLoggedIn?.()) {
        e.preventDefault();
        window.showRestrictionOverlay?.('#waray-pack');
        return;
      }
      downloadCSV();
    });
  }

  if (viewAPI) {
    viewAPI.addEventListener('click', function(e) {
      if (!window.isUserLoggedIn?.()) {
        e.preventDefault();
        window.showRestrictionOverlay?.('#developers');
        return;
      }

      e.preventDefault();
      const apiPreview = document.querySelector('.api-preview-block');
      if (!apiPreview) return;
      const header = document.getElementById('site-header');
      const offset = header ? header.offsetHeight + 16 : 16;
      const top = apiPreview.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
      apiPreview.style.transition = 'box-shadow .2s';
      apiPreview.style.boxShadow = '0 0 0 3px var(--gold)';
      setTimeout(() => { apiPreview.style.boxShadow = ''; }, 1800);
    });
  }
}

function downloadJSON() {
  const data = buildWaraySampleData();
  const json = JSON.stringify(data, null, 2);
  triggerDownload(json, 'wikapedia-waray-sample.json', 'application/json');
}

function downloadCSV() {
  const data = buildWaraySampleData();
  const header = ['waray', 'english', 'category', 'status', 'audio_available'];
  const rows = data.entries.map(e => [
    csvEscape(e.waray),
    csvEscape(e.english),
    csvEscape(e.category),
    csvEscape(e.status),
    csvEscape(String(e.audio_available)),
  ]);

  const csv = [header, ...rows].map(r => r.join(',')).join('\n');
  triggerDownload(csv, 'wikapedia-waray-sample.csv', 'text/csv');
}

function buildWaraySampleData() {
  return {
    platform: 'Wikapedia',
    language: 'Waray',
    region: 'Eastern Visayas',
    license: 'CC BY 4.0',
    metadata: {
      entries_count: 4221,
      voice_samples: 891,
      verified_percentage: 64,
      intended_use: [
        'speech recognition',
        'text-to-speech',
        'translation',
        'education',
        'accessibility',
      ],
    },
    entries: [
      { waray: 'Maupay nga aga', english: 'Good morning', category: 'Greeting', status: 'community_verified', audio_available: true },
      { waray: 'Kinahanglan ko hin bulig', english: 'I need help', category: 'Emergency', status: 'community_verified', audio_available: true },
      { waray: 'Hain an sakayan?', english: 'Where is the ride or transport?', category: 'Transportation', status: 'ai_checked', audio_available: true },
      { waray: 'Makadto ako ha merkado', english: 'I am going to the market', category: 'Daily Life', status: 'under_review', audio_available: true },
    ],
  };
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ──────────────────────────────────────────────────────────
   CONTRIBUTION TYPE CARDS
────────────────────────────────────────────────────────── */
function initContributionTypeCards() {
  const typeCards = document.querySelectorAll('.contribution-type-card');

  typeCards.forEach(card => {
    card.addEventListener('click', function(e) {
      if (!window.isUserLoggedIn?.()) {
        e.preventDefault();
        e.stopPropagation();
        window.showRestrictionOverlay?.('#contribute');
        return;
      }

      typeCards.forEach(c => c.classList.remove('active'));
      this.classList.add('active');

      const form = document.getElementById('contributionForm');
      if (form) {
        const header = document.getElementById('site-header');
        const offset = header ? header.offsetHeight + 16 : 16;
        const top = form.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ──────────────────────────────────────────────────────────
   UTILITIES
────────────────────────────────────────────────────────── */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function csvEscape(value) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

/* ──────────────────────────────────────────────────────────
   DYNAMIC STYLES
────────────────────────────────────────────────────────── */
(function injectDynamicStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .verification-result.loading {
      background: #F0F9FF;
      border-color: #7DD3FC;
      color: #0369A1;
      font-weight: 600;
      font-size: .9375rem;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .vr-loader::before {
      content: '';
      display: inline-block;
      width: 16px; height: 16px;
      border: 2px solid #7DD3FC;
      border-top-color: #0369A1;
      border-radius: 50%;
      animation: vrSpin .7s linear infinite;
      vertical-align: middle;
      margin-right: 8px;
    }

    @keyframes vrSpin { to { transform: rotate(360deg); } }

    .verification-result.success {
      background: var(--white);
      border: 1.5px solid #A7F3D0;
      border-radius: 12px;
      padding: 0;
      overflow: hidden;
    }

    .verification-result.error {
      background: #FFF5F5;
      border: 1.5px solid #FCA5A5;
      color: #991B1B;
    }

    .validation-list {
      margin-top: 8px;
      margin-left: 20px;
      list-style: disc;
      font-size: .9rem;
    }

    .vr-card { padding: 28px; }

    .vr-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .vr-badge {
      font-size: .75rem;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 999px;
    }

    .vr-timestamp {
      font-size: .8rem;
      color: var(--text-muted);
    }

    .vr-phrase-block {
      background: var(--gray-light);
      border-radius: 8px;
      padding: 14px 18px;
      margin-bottom: 20px;
    }

    .vr-phrase {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--navy);
      margin-bottom: 4px;
    }

    .vr-meta {
      font-size: .8125rem;
      color: var(--text-muted);
    }

    .vr-checks {
      display: flex;
      flex-direction: column;
      gap: 0;
      margin-bottom: 20px;
      border: 1px solid #E8EEF4;
      border-radius: 8px;
      overflow: hidden;
    }

    .vr-check {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 16px;
      border-bottom: 1px solid #F1F5F9;
      font-size: .9rem;
    }

    .vr-check:last-child { border-bottom: none; }

    .vr-check-icon {
      width: 22px;
      height: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-size: .75rem;
      font-weight: 700;
      flex-shrink: 0;
    }

    .vr-pass .vr-check-icon  { background: #D1FAE5; color: #065F46; }
    .vr-neutral .vr-check-icon { background: #F1F5F9; color: #64748B; }
    .vr-pending .vr-check-icon { background: #FEF3C7; color: #92400E; }

    .vr-check-label {
      flex: 1;
      font-weight: 600;
      color: var(--text-dark);
    }

    .vr-check-value {
      font-size: .8125rem;
      color: var(--text-muted);
      text-align: right;
    }

    .vr-note {
      font-size: .875rem;
      color: var(--text-muted);
      line-height: 1.6;
      background: #FFFBEB;
      border-left: 3px solid var(--gold);
      padding: 10px 14px;
      border-radius: 0 6px 6px 0;
    }

    .pipeline-step.completed {
      background: #ECFDF5;
      border: 1.5px solid #6EE7B7;
    }

    .pipeline-step.completed .pipeline-step-label { color: #065F46; }

    .pipeline-step.active {
      background: linear-gradient(135deg, #EFF6FF, #DBEAFE);
      border: 2px solid #60A5FA;
      box-shadow: 0 0 0 3px rgba(96,165,250,.2);
    }

    .pipeline-step.active .pipeline-step-label { color: #1D4ED8; }

    .pipeline-step.pending { opacity: .5; }

    .audio-demo-notice {
      display: inline-block;
      margin-left: 10px;
      font-size: .8rem;
      color: var(--teal);
      font-weight: 600;
      background: #F0FDFA;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid #99F6E4;
      animation: fadeSlideIn .2s ease;
      vertical-align: middle;
    }

    .contribution-type-card.active {
      border-color: var(--teal);
      background: #F0FDFA;
      box-shadow: 0 0 0 3px rgba(42,157,143,.15);
    }
  `;
  document.head.appendChild(style);
})();

/* ──────────────────────────────────────────────────────────
   WORDLE GAME + LEADERBOARD
────────────────────────────────────────────────────────── */
function initWordleGame() {
  // ── Waray word list (5-letter words) ──
  const wordList = [
    'AGAD', 'ALAM', 'AMON', 'ANAK', 'ARAW',
    'BATO', 'BULI', 'BUNO', 'DAGA', 'DAKO',
    'DALA', 'DAMO', 'DARA', 'DATO', 'GABA',
    'GATI', 'GIKI', 'GUMA', 'HABA', 'HAGO',
    'HAKO', 'HALO', 'HARA', 'HILO', 'HUGI',
    'HUMA', 'HUNI', 'ILIM', 'INDA', 'INGO',
    'INUM', 'IRAS', 'IRAW', 'LABA', 'LAGO',
    'LAKI', 'LALA', 'LAMI', 'LAMP', 'LANG',
    'LAON', 'LATA', 'LATO', 'LIGO', 'LIMB',
    'LIMI', 'LINA', 'LING', 'LIPI', 'LIST',
    'LUGI', 'LUHA', 'LULA', 'LUNO', 'MATA',
    'MULA', 'NAMA', 'NATO', 'NGAW', 'NGIP',
    'NIPA', 'NIRI', 'NIST', 'PALA', 'PANG',
    'PAPA', 'PARA', 'PATA', 'PILI', 'PING',
    'PINO', 'PINT', 'PIRI', 'PITA', 'POKI',
    'PULA', 'PULI', 'PUSA', 'RABA', 'RAHA',
    'RATO', 'SABA', 'SAGA', 'SAGI', 'SAKO',
    'SALA', 'SALI', 'SALO', 'SAMA', 'SANG',
    'SAPA', 'SAPI', 'SARA', 'SARI', 'SARM',
    'SASA', 'SATO', 'SIBO', 'SIKO', 'SILA',
    'SING', 'SIPA', 'SIRA', 'SIST', 'SITI',
    'SUBA', 'SUGA', 'SUK', 'SUNO', 'TAGA',
    'TAGO', 'TAKI', 'TAKO', 'TALA', 'TALI',
    'TAMA', 'TANA', 'TANG', 'TAPA', 'TAPU',
    'TATA', 'TATI', 'TIKA', 'TIKI', 'TILA',
    'TIMA', 'TING', 'TIRA', 'TIST', 'TUBI',
    'TUKA', 'TUKI', 'TULA', 'TUNO', 'UNAY',
    'UPAS', 'URAK', 'URAN', 'UTAS', 'UTIK',
    'YUTA'
  ];

  // ── State ──
  let currentWord = '';
  let attempts = [];
  let currentAttempt = '';
  let gameOver = false;
  let wins = parseInt(localStorage.getItem('wordle_wins') || '0');
  let losses = parseInt(localStorage.getItem('wordle_losses') || '0');
  let leaderboard = JSON.parse(localStorage.getItem('wordle_leaderboard') || '[]');

  // ── DOM refs ──
  const grid = document.getElementById('wordleGrid');
  const input = document.getElementById('wordleInput');
  const guessBtn = document.getElementById('wordleGuessBtn');
  const resetBtn = document.getElementById('wordleResetBtn');
  const message = document.getElementById('wordleMessage');
  const attemptCount = document.getElementById('attemptCount');
  const winCount = document.getElementById('winCount');
  const lossCount = document.getElementById('lossCount');
  const leaderboardList = document.getElementById('leaderboardList');
  const playerCount = document.getElementById('playerCount');

  // ── Initialize game ──
  function initGame() {
    currentWord = wordList[Math.floor(Math.random() * wordList.length)];
    attempts = [];
    currentAttempt = '';
    gameOver = false;
    input.disabled = false;
    input.value = '';
    guessBtn.disabled = false;
    message.textContent = '';
    message.className = 'wordle-message';
    updateStats();
    renderGrid();
    renderLeaderboard();
    input.focus();
  }

  // ── Render grid ──
  function renderGrid() {
    grid.innerHTML = '';
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 5; col++) {
        const cell = document.createElement('div');
        cell.className = 'wordle-cell';
        cell.dataset.row = row;
        cell.dataset.col = col;

        if (row < attempts.length) {
          const word = attempts[row];
          cell.textContent = word[col] || '';
          const result = getLetterResult(word, currentWord, col);
          if (result === 'correct') cell.classList.add('correct');
          else if (result === 'present') cell.classList.add('present');
          else if (result === 'absent') cell.classList.add('absent');
          else cell.classList.add('filled');
        } else if (row === attempts.length && col < currentAttempt.length) {
          cell.textContent = currentAttempt[col] || '';
          cell.classList.add('filled');
        }

        grid.appendChild(cell);
      }
    }
  }

  // ── Get letter result ──
  function getLetterResult(guess, word, index) {
    const letter = guess[index];
    if (letter === word[index]) return 'correct';
    if (word.includes(letter)) {
      // Check if letter is already used correctly
      const wordCount = word.split('').filter(l => l === letter).length;
      const guessCount = guess.split('').filter(l => l === letter).length;
      const correctCount = guess.split('').filter((l, i) => l === letter && l === word[i]).length;
      if (guessCount > wordCount && correctCount === wordCount) return 'absent';
      return 'present';
    }
    return 'absent';
  }

  // ── Make a guess ──
  function makeGuess() {
    if (gameOver) return;
    const guess = input.value.toUpperCase().trim();
    if (guess.length !== 5) {
      message.textContent = 'Please enter exactly 5 letters!';
      message.className = 'wordle-message error';
      return;
    }
    if (!/^[A-Z]+$/.test(guess)) {
      message.textContent = 'Only letters allowed!';
      message.className = 'wordle-message error';
      return;
    }
    if (attempts.length >= 6) {
      message.textContent = 'No more attempts!';
      message.className = 'wordle-message error';
      return;
    }

    attempts.push(guess);
    currentAttempt = '';
    input.value = '';
    renderGrid();

    // Check win
    if (guess === currentWord) {
      gameOver = true;
      input.disabled = true;
      guessBtn.disabled = true;
      message.textContent = `🎉 You got it in ${attempts.length} attempts!`;
      message.className = 'wordle-message success';
      wins++;
      localStorage.setItem('wordle_wins', wins);
      updateStats();
      updateLeaderboard(wins);
      return;
    }

    // Check loss
    if (attempts.length >= 6) {
      gameOver = true;
      input.disabled = true;
      guessBtn.disabled = true;
      message.textContent = `😔 Game over! The word was "${currentWord}".`;
      message.className = 'wordle-message error';
      losses++;
      localStorage.setItem('wordle_losses', losses);
      updateStats();
      return;
    }

    updateStats();
    input.focus();
  }

  // ── Update stats ──
  function updateStats() {
    attemptCount.textContent = attempts.length;
    winCount.textContent = wins;
    lossCount.textContent = losses;
  }

  // ── Update leaderboard ──
  function updateLeaderboard(score) {
    const user = window.getCurrentUser ? window.getCurrentUser() : null;
    if (!user) return;

    const existing = leaderboard.find(p => p.name === user.name);
    if (existing) {
      existing.score = Math.max(existing.score, score);
      existing.updated = Date.now();
    } else {
      leaderboard.push({
        name: user.name,
        score: score,
        played: Date.now(),
        updated: Date.now()
      });
    }

    // Sort by score descending
    leaderboard.sort((a, b) => b.score - a.score);
    // Keep top 20
    if (leaderboard.length > 20) leaderboard = leaderboard.slice(0, 20);
    localStorage.setItem('wordle_leaderboard', JSON.stringify(leaderboard));
    renderLeaderboard();
  }

  // ── Render leaderboard ──
  function renderLeaderboard() {
    if (!leaderboardList) return;

    if (leaderboard.length === 0) {
      leaderboardList.innerHTML = `
        <div class="leaderboard-empty">
          <i class="fas fa-users"></i>
          <p>No players yet. Be the first!</p>
        </div>
      `;
      playerCount.textContent = '0 players';
      return;
    }

    let html = '';
    leaderboard.forEach((player, index) => {
      let rankClass = '';
      if (index === 0) rankClass = 'gold';
      else if (index === 1) rankClass = 'silver';
      else if (index === 2) rankClass = 'bronze';

      const rankIcon = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`;

      html += `
        <div class="leaderboard-item">
          <span class="leaderboard-rank ${rankClass}">${rankIcon}</span>
          <span class="leaderboard-name">${escapeHtml(player.name)}</span>
          <span class="leaderboard-score">${player.score} wins</span>
        </div>
      `;
    });

    leaderboardList.innerHTML = html;
    playerCount.textContent = `${leaderboard.length} players`;
  }

  // ── Event listeners ──
  guessBtn.addEventListener('click', makeGuess);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') makeGuess();
    // Auto-advance to uppercase
    setTimeout(() => {
      input.value = input.value.toUpperCase();
    }, 10);
  });

  resetBtn.addEventListener('click', () => {
    initGame();
    // Update leaderboard with current user's score if logged in
    const user = window.getCurrentUser ? window.getCurrentUser() : null;
    if (user) {
      const existing = leaderboard.find(p => p.name === user.name);
      if (existing) {
        const score = parseInt(localStorage.getItem('wordle_wins') || '0');
        existing.score = Math.max(existing.score, score);
        existing.updated = Date.now();
        leaderboard.sort((a, b) => b.score - a.score);
        localStorage.setItem('wordle_leaderboard', JSON.stringify(leaderboard));
        renderLeaderboard();
      }
    }
  });

  // ── Start game ──
  initGame();

  // Expose for other functions
  window.wordleGame = { initGame, renderLeaderboard };
}

/* ──────────────────────────────────────────────────────────
   WORD OF THE DAY
────────────────────────────────────────────────────────── */
function initWordOfDay() {
  const wordOfDayData = [
    { word: 'Maupay', language: 'Waray', meaning: 'Good / Fine', example: '"Maupay nga aga" — Good morning' },
    { word: 'Pamilya', language: 'Tagalog', meaning: 'Family', example: '"Mahal ko ang aking pamilya" — I love my family' },
    { word: 'Kusina', language: 'Cebuano', meaning: 'Kitchen', example: '"Nasa kusina ako" — I am in the kitchen' },
    { word: 'Bulig', language: 'Waray', meaning: 'Help', example: '"Kinahanglan ko hin bulig" — I need help' },
    { word: 'Tubig', language: 'Tagalog', meaning: 'Water', example: '"Gusto ko ng tubig" — I want water' },
    { word: 'Damo', language: 'Waray', meaning: 'Many / A lot', example: '"Damo nga salamat" — Many thanks' },
    { word: 'Gugma', language: 'Cebuano', meaning: 'Love', example: '"Gugma ko ikaw" — I love you' },
    { word: 'Puso', language: 'Tagalog', meaning: 'Heart', example: '"Ang puso ko" — My heart' },
    { word: 'Balay', language: 'Waray', meaning: 'House', example: '"Balay namon" — Our house' },
    { word: 'Higala', language: 'Cebuano', meaning: 'Friend', example: '"Ako nga higala" — My friend' },
    { word: 'Salamat', language: 'Tagalog', meaning: 'Thank you', example: '"Salamat po" — Thank you' },
    { word: 'Lumad', language: 'Cebuano', meaning: 'Native / Indigenous', example: '"Lumad nga tawo" — Native person' },
    { word: 'Kalibutan', language: 'Cebuano', meaning: 'World', example: '"Ang kalibutan" — The world' },
    { word: 'Mabuhay', language: 'Tagalog', meaning: 'Long live / Welcome', example: '"Mabuhay ang Pilipinas!" — Long live the Philippines!' },
    { word: 'Tunay', language: 'Tagalog', meaning: 'True / Real', example: '"Tunay na pag-ibig" — True love' },
  ];

  // Select a random word for the day based on the date
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  const index = dayOfYear % wordOfDayData.length;
  const wordData = wordOfDayData[index];

  // Update DOM
  document.getElementById('wordOfDayWord').textContent = wordData.word;
  document.getElementById('wordOfDayMeaning').textContent = wordData.meaning;
  document.getElementById('wordOfDayExample').textContent = wordData.example;

  // Play button - simulate audio playback
  document.getElementById('wordOfDayPlayBtn').addEventListener('click', function() {
    const originalText = this.innerHTML;
    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Playing...';
    this.disabled = true;
    
    setTimeout(() => {
      this.innerHTML = '<i class="fas fa-check"></i> Played!';
      setTimeout(() => {
        this.innerHTML = originalText;
        this.disabled = false;
      }, 1500);
    }, 1200);
  });
}

/* ──────────────────────────────────────────────────────────
   WORD OF THE DAY — with Speech Synthesis
────────────────────────────────────────────────────────── */
function initWordOfDay() {
  const wordOfDayData = [
    { word: 'Maupay', language: 'Waray', meaning: 'Good / Fine', example: '"Maupay nga aga" — Good morning' },
    { word: 'Pamilya', language: 'Tagalog', meaning: 'Family', example: '"Mahal ko ang aking pamilya" — I love my family' },
    { word: 'Kusina', language: 'Cebuano', meaning: 'Kitchen', example: '"Nasa kusina ako" — I am in the kitchen' },
    { word: 'Bulig', language: 'Waray', meaning: 'Help', example: '"Kinahanglan ko hin bulig" — I need help' },
    { word: 'Tubig', language: 'Tagalog', meaning: 'Water', example: '"Gusto ko ng tubig" — I want water' },
    { word: 'Damo', language: 'Waray', meaning: 'Many / A lot', example: '"Damo nga salamat" — Many thanks' },
    { word: 'Gugma', language: 'Cebuano', meaning: 'Love', example: '"Gugma ko ikaw" — I love you' },
    { word: 'Puso', language: 'Tagalog', meaning: 'Heart', example: '"Ang puso ko" — My heart' },
    { word: 'Balay', language: 'Waray', meaning: 'House', example: '"Balay namon" — Our house' },
    { word: 'Higala', language: 'Cebuano', meaning: 'Friend', example: '"Ako nga higala" — My friend' },
    { word: 'Salamat', language: 'Tagalog', meaning: 'Thank you', example: '"Salamat po" — Thank you' },
    { word: 'Lumad', language: 'Cebuano', meaning: 'Native / Indigenous', example: '"Lumad nga tawo" — Native person' },
    { word: 'Kalibutan', language: 'Cebuano', meaning: 'World', example: '"Ang kalibutan" — The world' },
    { word: 'Mabuhay', language: 'Tagalog', meaning: 'Long live / Welcome', example: '"Mabuhay ang Pilipinas!" — Long live the Philippines!' },
    { word: 'Tunay', language: 'Tagalog', meaning: 'True / Real', example: '"Tunay na pag-ibig" — True love' },
  ];

  // Select a random word for the day based on the date
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  const index = dayOfYear % wordOfDayData.length;
  const wordData = wordOfDayData[index];

  // Update DOM
  document.getElementById('wordOfDayWord').textContent = wordData.word;
  document.getElementById('wordOfDayMeaning').textContent = wordData.meaning;
  document.getElementById('wordOfDayExample').textContent = wordData.example;

  // ── LISTEN BUTTON with Speech Synthesis ──
  const playBtn = document.getElementById('wordOfDayPlayBtn');
  
  playBtn.addEventListener('click', function() {
    // Check if speech synthesis is supported
    if (!window.speechSynthesis) {
      alert('Sorry, your browser does not support text-to-speech.');
      return;
    }

    const originalText = this.innerHTML;
    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Speaking...';
    this.disabled = true;

    // Create the speech utterance
    const utterance = new SpeechSynthesisUtterance(wordData.word);
    
    // Try to set a Filipino/Tagalog voice if available
    const voices = window.speechSynthesis.getVoices();
    const filipinoVoice = voices.find(voice => 
      voice.lang.includes('fil') || 
      voice.lang.includes('tl') || 
      voice.lang.includes('en-PH')
    );
    if (filipinoVoice) {
      utterance.voice = filipinoVoice;
    }
    
    // Set properties
    utterance.lang = 'fil-PH'; // Filipino
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // When speaking starts
    utterance.onstart = function() {
      console.log('🔊 Speaking:', wordData.word);
    };

    // When speaking ends
    utterance.onend = function() {
      playBtn.innerHTML = '<i class="fas fa-check"></i> Played!';
      playBtn.style.background = 'var(--teal)';
      playBtn.style.color = 'white';
      
      setTimeout(() => {
        playBtn.innerHTML = '<i class="fas fa-volume-up"></i> Listen';
        playBtn.style.background = '';
        playBtn.style.color = '';
        playBtn.disabled = false;
      }, 1500);
    };

    // On error
    utterance.onerror = function(event) {
      console.error('Speech error:', event);
      playBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
      setTimeout(() => {
        playBtn.innerHTML = '<i class="fas fa-volume-up"></i> Listen';
        playBtn.style.background = '';
        playBtn.style.color = '';
        playBtn.disabled = false;
      }, 2000);
    };

    // Speak the word
    window.speechSynthesis.speak(utterance);
  });

  // Preload voices (some browsers need this)
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = function() {
      window.speechSynthesis.getVoices();
    };
  }
}

// ── Call in DOMContentLoaded ──
// Add this line inside your DOMContentLoaded:
// initWordOfDay();

// ── Call in DOMContentLoaded ──
// Add this line inside your DOMContentLoaded:
// initWordleGame();
