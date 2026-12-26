(() => {
  const toggle = document.querySelector('.menu-button');
  const menu = document.querySelector('#menu');
  toggle.hidden = false;

  function showMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    menu.hidden = !open;
  }

  toggle.addEventListener('click', () => showMenu(menu.hidden));
  document.addEventListener('click', event => {
    if (!menu.hidden && !toggle.contains(event.target)) showMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      showMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener('pageshow', () => showMenu(false));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bloom = document.querySelector('#bloom');
  const flowers = document.querySelector('.blossoms');
  bloom.hidden = false;

  function scatter(x, y) {
    const count = reduced.matches ? 3 : 11;
    const spread = Math.min(130, bloom.clientWidth * .29);
    while (flowers.childElementCount > 26) flowers.firstElementChild.remove();
    for (let i = 0; i < count; i++) {
      const flower = document.createElement('i');
      const angle = (i + .5) * Math.PI / count;
      const dx = Math.cos(angle) * spread * (.67 + Math.random() * .55);
      const dy = -Math.sin(angle) * spread * (.8 + Math.random() * .6);
      flower.style.left = x + 'px';
      flower.style.top = y + 'px';
      flower.style.setProperty('--size', (14 + Math.random() * 16) + 'px');
      flowers.append(flower);
      if (reduced.matches || !flower.animate) {
        flower.style.transform = 'translate(' + (i - 1) * 32 + 'px, -25px)';
        setTimeout(() => flower.remove(), 800);
        continue;
      }
      // Evenly spaced time samples keep gravity and rotation independent of frame rate.
      const points = Array.from({ length: 19 }, (_, step) => {
        const t = step / 18;
        const px = dx * t * (1.75 - .4 * t);
        const py = (dy * 2.35 - 40) * t + 2.7 * spread * t * t;
        const angle = dx * 2.4 * t;
        const scale = Math.min(1, .25 + 4 * t) * (1 - .34 * t);
        return {
          transform: 'translate(' + px + 'px,' + py + 'px) rotate(' + angle + 'deg) scale(' + scale + ')',
          opacity: Math.min(1, (1 - t) * 3),
        };
      });
      const flight = flower.animate(points, { duration: 830 + 340 * Math.random(), fill: 'both' });
      flight.onfinish = () => flower.remove();
    }
  }
  bloom.addEventListener('click', event => {
    const rect = bloom.getBoundingClientRect();
    scatter(event.detail ? event.clientX - rect.left : rect.width * .46,
      event.detail ? event.clientY - rect.top : rect.height * .42);
  });

  const skills = document.querySelectorAll('[data-skill]');
  const screen = document.querySelector('#skill-note');
  const skillLink = screen.querySelector('a');
  for (const button of skills) {
    button.addEventListener('click', () => {
      for (const key of skills) key.setAttribute('aria-pressed', String(key === button));
      screen.querySelector('strong').textContent = button.textContent;
      screen.querySelector('p').textContent = button.dataset.note;
      skillLink.textContent = button.dataset.place + ' 보기';
      skillLink.href = '#' + button.dataset.skill;
      if (screen.getBoundingClientRect().top < -10) {
        screen.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
      }
    });
  }

  const jobs = Array.from(document.querySelectorAll('.jobs details'));
  const expand = document.querySelector('#expand');
  const allShown = () => jobs.every(item => item.open);
  function updateExpand() {
    expand.textContent = allShown() ? '모두 접기' : '모두 펼치기';
  }
  expand.hidden = false;
  jobs.forEach(job => job.addEventListener('toggle', updateExpand));
  expand.addEventListener('click', () => {
    const open = !allShown();
    jobs.forEach(item => { item.open = open; });
    updateExpand();
  });
  function reveal(hash) {
    const job = jobs.find(item => '#' + item.id === hash);
    if (job) job.open = true;
  }
  skillLink.addEventListener('click', () => reveal(skillLink.hash));
  window.addEventListener('hashchange', () => reveal(location.hash));
  reveal(location.hash);

  const viewer = document.querySelector('.viewer');
  if (typeof viewer.showModal !== 'function') return;
  const works = Array.from(document.querySelectorAll('.enlarge'));
  const frame = viewer.querySelector('.zoom-frame');
  const zoom = viewer.querySelector('.zoom');
  let index = 0;

  function setZoom(full) {
    frame.classList.toggle('full', full);
    zoom.setAttribute('aria-pressed', String(full));
    zoom.textContent = full ? '화면에 맞추기' : '원본 크기';
    const left = full ? (frame.scrollWidth - frame.clientWidth) / 2 : 0;
    const top = full ? (frame.scrollHeight - frame.clientHeight) / 2 : 0;
    frame.scrollTo(left, top);
  }

  function display(i) {
    index = (i + works.length) % works.length;
    const picture = works[index].querySelector('img').cloneNode();
    picture.loading = 'eager';
    viewer.querySelector('#work-name').textContent = picture.alt;
    frame.replaceChildren(picture);
    setZoom(false);
  }

  works.forEach((work, i) => {
    work.setAttribute('aria-haspopup', 'dialog');
    work.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      display(i);
      viewer.showModal();
    });
  });
  zoom.addEventListener('click', () => {
    setZoom(!frame.classList.contains('full'));
    if (frame.classList.contains('full')) frame.focus({ preventScroll: true });
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
    const step = event.target.closest('[data-step]');
    if (step) display(index + Number(step.dataset.step));
  });
  viewer.addEventListener('keydown', event => {
    // Leave the arrow keys available for scrolling a full-size screenshot.
    if (frame.classList.contains('full')) return;
    if (event.key === 'ArrowLeft') display(index - 1);
    if (event.key === 'ArrowRight') display(index + 1);
  });
})();
