(() => {
  // 1. Theme toggle with localStorage persistence
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('ai-case-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    root.setAttribute('data-theme', savedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('ai-case-theme', next);
  });

  // 2. Copy prompt text
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;

      const text = Array.from(target.querySelectorAll('p'))
        .map((p) => p.textContent.trim())
        .join('\n\n');

      try {
        await navigator.clipboard.writeText(text);
        const label = btn.querySelector('span');
        const original = label.textContent;
        label.textContent = 'Skopiowano';
        btn.classList.add('is-copied');
        setTimeout(() => {
          label.textContent = original;
          btn.classList.remove('is-copied');
        }, 1800);
      } catch {
        // Fallback when clipboard API is unavailable
        const range = document.createRange();
        range.selectNodeContents(target);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  });

  // 3. Play / Pause all videos together
  const playAllBtn = document.getElementById('playAllBtn');
  const videos = Array.from(document.querySelectorAll('.case-video'));
  let allPlaying = false;

  const updatePlayAllUI = () => {
    const label = playAllBtn?.querySelector('span');
    if (!playAllBtn || !label) return;
    playAllBtn.classList.toggle('is-playing', allPlaying);
    label.textContent = allPlaying ? 'Zatrzymaj wszystkie' : 'Odtwórz wszystkie';
  };

  playAllBtn?.addEventListener('click', () => {
    if (!allPlaying) {
      videos.forEach((v) => {
        v.muted = true; // Allow clean simultaneous playback without overlapping audio
        v.currentTime = 0;
        v.play().catch(() => {});
      });
      allPlaying = true;
    } else {
      videos.forEach((v) => v.pause());
      allPlaying = false;
    }
    updatePlayAllUI();
  });

  videos.forEach((video) => {
    video.addEventListener('pause', () => {
      if (allPlaying && videos.every((v) => v.paused)) {
        allPlaying = false;
        updatePlayAllUI();
      }
    });
  });

  // 4. Lightbox modal for enlarged video viewing
  const lightbox = document.getElementById('lightbox');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxVideo = document.getElementById('lightboxVideo');

  const closeLightbox = () => {
    if (!lightbox || !lightboxVideo) return;
    lightboxVideo.pause();
    lightboxVideo.removeAttribute('src');
    lightboxVideo.load();
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.expand-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-expand-video');
      const title = btn.getAttribute('data-expand-title') || '';
      if (!src || !lightbox || !lightboxVideo || !lightboxTitle) return;

      videos.forEach((v) => v.pause());
      allPlaying = false;
      updatePlayAllUI();

      lightboxTitle.textContent = title;
      lightboxVideo.src = src;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lightboxVideo.play().catch(() => {});
    });
  });

  lightbox?.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  // 5. Mascot gallery pose + animation switch + mascot lightbox
  const poseButtons = Array.from(document.querySelectorAll('.segmented-btn[data-pose]'));
  const animateMascotsBtn = document.getElementById('animateMascotsBtn');
  const mascotCards = Array.from(document.querySelectorAll('.mascot-card'));
  const mascotLightbox = document.getElementById('mascotLightbox');
  const mascotLightboxTitle = document.getElementById('mascotLightboxTitle');
  const mascotModalStanding = document.getElementById('mascotModalStanding');
  const mascotModalSleeping = document.getElementById('mascotModalSleeping');

  let currentPose = 'standing';
  let animateMascots = false;

  const updateMascotImages = () => {
    const suffix = animateMascots ? '-anim.webp' : '.webp';
    mascotCards.forEach((card) => {
      const id = card.getAttribute('data-mascot');
      const img = card.querySelector('.mascot-img');
      if (id && img) {
        img.src = `mascots/${id}-${currentPose}${suffix}`;
      }
    });
  };

  poseButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pose = btn.getAttribute('data-pose');
      if (!pose || pose === currentPose) return;
      currentPose = pose;
      poseButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateMascotImages();
    });
  });

  animateMascotsBtn?.addEventListener('click', () => {
    animateMascots = !animateMascots;
    animateMascotsBtn.classList.toggle('is-active', animateMascots);
    animateMascotsBtn.setAttribute('aria-pressed', String(animateMascots));
    updateMascotImages();
  });

  const closeMascotLightbox = () => {
    if (!mascotLightbox) return;
    mascotLightbox.hidden = true;
    document.body.style.overflow = '';
  };

  mascotCards.forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-mascot');
      const name = card.getAttribute('data-mascot-name') || '';
      if (!id || !mascotLightbox || !mascotLightboxTitle || !mascotModalStanding || !mascotModalSleeping) return;

      mascotLightboxTitle.textContent = name;
      mascotModalStanding.src = `mascots/${id}-standing-anim.webp`;
      mascotModalStanding.alt = `${name} — poza stojąca`;
      mascotModalSleeping.src = `mascots/${id}-sleeping-anim.webp`;
      mascotModalSleeping.alt = `${name} — poza śpiąca`;

      mascotLightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  mascotLightbox?.querySelectorAll('[data-close-mascot-lightbox]').forEach((el) => {
    el.addEventListener('click', closeMascotLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) closeLightbox();
      if (mascotLightbox && !mascotLightbox.hidden) closeMascotLightbox();
    }
  });
})();
