(() => {
  const page = document.body.dataset.page;
  const exercise = page === 'testingcode';
  const key = 'hajin:portfolio:2022:' + page;
  const hint = document.querySelector('.hint');
  const form = document.querySelector('#entry');
  const list = document.querySelector('.entries');
  const title = form.elements.title;
  const content = form.elements.desc;
  const inMemory = '저장 공간을 사용할 수 없어 새 글은 이 창을 닫으면 사라져요.';
  let canSave = true;

  function readEntries() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (Array.isArray(saved) && saved.every(post =>
        typeof post?.title === 'string' && typeof post.content === 'string' &&
        Number.isSafeInteger(post.likes) && post.likes >= 0 &&
        Array.isArray(post.replies) && post.replies.every(reply => typeof reply === 'string')
      )) return saved;
    } catch {
      // A disabled or invalid store should not prevent the in-memory exercise.
    }
    canSave = false;
    hint.textContent = inMemory;
    return [];
  }

  const posts = readEntries();

  function save() {
    if (!canSave) return;
    try {
      localStorage.setItem(key, JSON.stringify(posts));
    } catch {
      hint.textContent = inMemory;
    }
  }

  function textNode(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  }

  function button(text, handler) {
    const element = textNode('button', text);
    element.type = 'button';
    element.addEventListener('click', handler);
    return element;
  }

  function addReplies(post, item, actions) {
    const replies = document.createElement('ol');
    replies.className = 'answers';
    const add = text => {
      const line = document.createElement('li');
      line.append(textNode('p', text));
      replies.append(line);
    };
    post.replies.forEach(add);

    const editor = document.createElement('form');
    editor.hidden = true;
    const input = document.createElement('textarea');
    input.rows = 2;
    input.maxLength = 1000;
    input.required = true;
    input.setAttribute('aria-label', '답글');
    const submit = textNode('button', '답글 남기기');
    submit.type = 'submit';
    editor.append(input, submit);

    function setEditor(open) {
      editor.hidden = !open;
      reply.setAttribute('aria-expanded', String(open));
      reply.textContent = open ? '취소' : 'reply';
      (open ? input : reply).focus();
    }
    const reply = button('reply', () => setEditor(editor.hidden));
    reply.setAttribute('aria-expanded', 'false');
    editor.addEventListener('submit', event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return input.focus();
      post.replies.push(text);
      save();
      add(text);
      editor.reset();
      setEditor(false);
    });
    const like = button('좋아요 ' + post.likes, () => {
      post.likes++;
      like.textContent = '좋아요 ' + post.likes;
      save();
    });
    actions.append(reply, like);
    item.append(replies, editor);
  }

  function render(post) {
    const item = document.createElement('li');
    const actions = document.createElement('div');
    actions.className = 'row';
    item.append(textNode('h2', post.title), textNode('p', post.content), actions);
    if (exercise) addReplies(post, item, actions);
    const remove = button('삭제', () => {
      if (!window.confirm('이 브라우저에서 글을 삭제할까요?')) return;
      posts.splice(posts.indexOf(post), 1);
      save();
      item.remove();
      title.focus();
    });
    remove.className = 'delete';
    actions.append(remove);
    return item;
  }

  posts.forEach(post => list.append(render(post)));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!title.value.trim()) return title.focus();
    if (!content.value.trim()) return content.focus();
    const post = { title: title.value.trim(), content: content.value.trim(), replies: [], likes: 0 };
    posts.unshift(post);
    save();
    const item = render(post);
    list.prepend(item);
    form.reset();
    item.tabIndex = -1;
    item.focus();
  });
  form.querySelector('button').disabled = false;
})();
