(() => {
  const languageButton = document.querySelector('.language-toggle');
  const languageText = document.querySelectorAll('[data-ja][data-en]');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  let language = 'ja';

  function setLanguage(nextLanguage) {
    language = nextLanguage;
    document.documentElement.lang = language;
    languageText.forEach((element) => {
      element.innerHTML = element.dataset[language];
    });
    const search = document.querySelector('#menu-search');
    if (search) {
      search.placeholder = search.dataset[`placeholder${language === 'ja' ? 'Ja' : 'En'}`];
      search.setAttribute('aria-label', search.dataset[`label${language === 'ja' ? 'Ja' : 'En'}`]);
    }
    filterMenu();
    document.querySelector('.lang-ja').classList.toggle('active', language === 'ja');
    document.querySelector('.lang-en').classList.toggle('active', language === 'en');
    languageButton.setAttribute('aria-label', language === 'ja' ? 'Switch language to English' : '日本語に切り替える');
    document.querySelectorAll('.menu-photo-zoom').forEach((button) => {
      const title = button.closest('.menu-item-card')?.querySelector('.menu-item-title h3');
      const name = title?.textContent.trim() || '';
      button.setAttribute('aria-label', language === 'ja' ? `料理写真を拡大: ${name}` : `Open larger photo: ${name}`);
    });
    const viewerClose = document.querySelector('.viewer-close');
    viewerClose?.setAttribute('aria-label', language === 'ja' ? '閉じる' : 'Close');
  }

  languageButton.addEventListener('click', () => setLanguage(language === 'ja' ? 'en' : 'ja'));

  const menuCards = [...document.querySelectorAll('.menu-item-card, .more-menu-item')];
  const searchField = document.querySelector('#menu-search');
  const resultCount = document.querySelector('.menu-result-count');
  const emptyState = document.querySelector('.menu-empty');
  let activeCategory = 'all';

  function filterMenu(animateNewResults = false) {
    const query = (searchField?.value || '').trim().toLocaleLowerCase();
    let visibleCount = 0;
    menuCards.forEach((item, index) => {
      const matchesCategory = activeCategory === 'all' || item.dataset.category === activeCategory;
      const searchableText = [
        item.querySelector('h3, h4')?.dataset.ja,
        item.querySelector('h3, h4')?.dataset.en,
        item.querySelector('.menu-item-copy p, .more-menu-description')?.dataset.ja,
        item.querySelector('.menu-item-copy p, .more-menu-description')?.dataset.en,
      item.textContent,
      ].join(' ').toLocaleLowerCase();
      const matchesText = !query || searchableText.includes(query);
      const wasHidden = item.hidden;
      item.hidden = !(matchesCategory && matchesText);
      if (!item.hidden) {
        visibleCount += 1;
        item.style.setProperty('--card-delay', `${Math.min(index % 6, 5) * 55}ms`);
        if (animateNewResults && wasHidden) {
          item.classList.remove('is-visible');
          requestAnimationFrame(() => item.classList.add('is-visible'));
        }
      }
    });
    if (resultCount) resultCount.textContent = language === 'ja' ? `全${visibleCount}品` : `${visibleCount} ${visibleCount === 1 ? 'dish' : 'dishes'}`;
    if (emptyState) emptyState.hidden = visibleCount !== 0;
    const shouldOpenGroups = Boolean(query) || activeCategory !== 'all';
    if (shouldOpenGroups) {
      document.querySelectorAll('.more-menu-category').forEach((group) => {
        group.open = [...group.querySelectorAll('.more-menu-item')].some((item) => !item.hidden);
      });
    }
  }

  document.querySelectorAll('.menu-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.menu-tab').forEach((otherTab) => {
        const selected = otherTab === tab;
        otherTab.classList.toggle('active', selected);
        otherTab.setAttribute('aria-selected', String(selected));
      });
      activeCategory = tab.dataset.category;
      filterMenu(true);
    });
  });
  searchField?.addEventListener('input', () => filterMenu(true));
  filterMenu();

  const menuViewer = document.querySelector('.menu-viewer');
  if (menuViewer && 'showModal' in menuViewer) {
    const viewerImage = menuViewer.querySelector('.viewer-image');
    const viewerTitle = menuViewer.querySelector('.viewer-title');
    const viewerPrice = menuViewer.querySelector('.viewer-price');
    const viewerDescription = menuViewer.querySelector('.viewer-description');
    const closeViewer = menuViewer.querySelector('.viewer-close');
    let lastOpenedPhoto = null;
    let lastScrollX = 0;
    let lastScrollY = 0;

    const restorePagePosition = () => {
      const root = document.documentElement;
      const previousScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(lastScrollX, lastScrollY);
      root.style.scrollBehavior = previousScrollBehavior;
    };

    const schedulePagePositionRestore = () => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(restorePagePosition);
      });
    };

    document.querySelectorAll('.menu-item-card').forEach((card) => {
      const photo = card.querySelector('.menu-item-photo');
      const sourceImage = photo?.querySelector('img');
      if (!photo || !sourceImage) return;

      const openButton = document.createElement('button');
      openButton.type = 'button';
      openButton.className = 'menu-photo-zoom';
      openButton.setAttribute('aria-label', `料理写真を拡大: ${card.querySelector('.menu-item-title h3')?.textContent.trim() || ''}`);
      openButton.innerHTML = '<span aria-hidden="true">↗</span>';
      openButton.addEventListener('click', () => {
        const title = card.querySelector('.menu-item-title h3');
        const price = card.querySelector('.menu-item-title b');
        const description = card.querySelector('.menu-item-copy p');
        if (!title) return;

        viewerTitle.dataset.ja = title.dataset.ja || title.textContent.trim();
        viewerTitle.dataset.en = title.dataset.en || title.textContent.trim();
        viewerDescription.dataset.ja = description?.dataset.ja || description?.textContent.trim() || '';
        viewerDescription.dataset.en = description?.dataset.en || description?.textContent.trim() || '';
        const key = language === 'ja' ? 'ja' : 'en';
        viewerTitle.textContent = viewerTitle.dataset[key];
        viewerDescription.textContent = viewerDescription.dataset[key];
        viewerPrice.textContent = price?.textContent.trim() || '';
        viewerImage.src = sourceImage.currentSrc || sourceImage.src;
        viewerImage.alt = viewerTitle.textContent;
        menuViewer.setAttribute('aria-label', language === 'ja' ? `${viewerTitle.textContent}の写真` : `Photo of ${viewerTitle.textContent}`);
        lastOpenedPhoto = openButton;
        lastScrollX = window.scrollX;
        lastScrollY = window.scrollY;
        menuViewer.showModal();
        schedulePagePositionRestore();
      });
      photo.append(openButton);
    });

    closeViewer?.addEventListener('click', () => menuViewer.close());
    menuViewer.addEventListener('click', (event) => {
      if (event.target === menuViewer) menuViewer.close();
    });
    menuViewer.addEventListener('close', () => {
      if (lastOpenedPhoto && !lastOpenedPhoto.closest('.menu-item-card')?.hidden) {
        try {
          lastOpenedPhoto.focus({ preventScroll: true });
        } catch {
          lastOpenedPhoto.focus();
        }
      }

      schedulePagePositionRestore();
    });
  }

  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('is-open', !expanded);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  const revealTargets = document.querySelectorAll(".intro, .menu-section, .course-drink-section, .inside-section, .visit-section, .qr-section, .menu-item-card, .more-menu-item, .course-card, .drink-group, .interior-photo, .visit-card, .rating-card, .qr-card");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -4% 0px" });
    revealTargets.forEach((section) => {
      section.classList.add("reveal-pending");
      revealObserver.observe(section);
    });
  }

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  const scrollProgress = document.querySelector(".scroll-progress");
  if (scrollProgress) {
    let progressFrame = 0;
    const updateScrollProgress = () => {
      const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = pageHeight > 0 ? window.scrollY / pageHeight : 0;
      const bounded = Math.max(0, Math.min(progress, 1));
      scrollProgress.style.transform = "scaleX(" + bounded + ")";
      progressFrame = 0;
    };
    window.addEventListener("scroll", () => {
      if (!progressFrame) progressFrame = window.requestAnimationFrame(updateScrollProgress);
    }, { passive: true });
    updateScrollProgress();
  }

  const openingMotionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(() => document.querySelector(".opening-sequence")?.classList.add("opening-done"), openingMotionReduced ? 650 : 1350);

  document.querySelector('#year').textContent = new Date().getFullYear();
})();
