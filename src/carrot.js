(() => {
  const dialog = document.querySelector('#garden');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const open = document.querySelector('#play');
  const start = dialog.querySelector('.start');
  const practice = dialog.querySelector('.practice');
  const curtain = dialog.querySelector('.curtain');
  const message = dialog.querySelector('#round-result');
  const field = dialog.querySelector('.field');
  const score = dialog.querySelector('#score');
  const clock = dialog.querySelector('#clock');
  const goal = 10;
  const limit = 15;
  let picked = 0;
  let running = false;
  let timed = false;
  let deadline = 0;
  let tick;

  function makeField() {
    const order = Array.from({ length: 20 }, (_, index) => index < goal);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const plots = order.map(carrot => {
      const plot = document.createElement('button');
      plot.type = 'button';
      plot.className = carrot ? 'root' : 'ladybug';
      plot.setAttribute('aria-label', carrot ? '당근' : '무당벌레');
      return plot;
    });
    field.replaceChildren(...plots);
  }

  function end(result) {
    running = false;
    clearInterval(tick);
    field.inert = true;
    message.textContent = result;
    curtain.hidden = false;
    start.textContent = '15초 다시 도전';
    (timed ? start : practice).focus({ preventScroll: true });
  }

  function updateTime() {
    const seconds = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
    clock.textContent = seconds + '초';
    if (!seconds) end('시간이 다 됐어요. ' + picked + '개를 뽑았어요.');
  }

  function begin(useTimer) {
    clearInterval(tick);
    picked = 0;
    running = true;
    timed = useTimer;
    score.textContent = '0 / ' + goal;
    clock.textContent = '시간 제한 없음';
    makeField();
    field.inert = false;
    curtain.hidden = true;
    field.firstElementChild.focus({ preventScroll: true });
    if (timed) {
      deadline = performance.now() + limit * 1000;
      updateTime();
      tick = setInterval(updateTime, 160);
    }
  }

  open.hidden = false;
  open.addEventListener('click', () => {
    makeField();
    field.inert = true;
    curtain.hidden = false;
    score.textContent = '0 / ' + goal;
    clock.textContent = '15초';
    message.textContent = '당근을 찾아볼까요?';
    start.textContent = '15초 도전';
    dialog.showModal();
    start.focus({ preventScroll: true });
  });
  start.addEventListener('click', () => begin(true));
  practice.addEventListener('click', () => begin(false));
  field.addEventListener('click', event => {
    const item = event.target.closest('button');
    if (!running || !item || item.disabled) return;
    if (timed && performance.now() >= deadline) return updateTime();
    if (item.classList.contains('ladybug')) return end('무당벌레가 숨어 있었어요!');
    item.disabled = true;
    item.setAttribute('aria-label', '수확한 자리');
    score.textContent = ++picked + ' / ' + goal;
    if (picked === goal) return end('당근 10개를 모두 뽑았어요!');
    if (event.detail === 0) {
      const choices = [...field.children];
      const index = choices.indexOf(item);
      const next = choices.slice(index + 1).concat(choices.slice(0, index)).find(button => !button.disabled);
      next?.focus();
    }
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearInterval(tick);
    running = false;
    field.replaceChildren();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running && timed) end('잠시 자리를 비웠어요. 다시 해볼까요?');
  });
})();
