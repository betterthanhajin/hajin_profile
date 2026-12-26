import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, relative, sep } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const pages = ['index.html', 'src/board.html', 'src/learn.html', 'src/testingcode.html'];
const read = path => readFile(resolve(root, path), 'utf8');
const page = await read('index.html');
const plain = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

test('the original introduction, keywords and technical vocabulary remain available without a script', () => {
  const text = plain(page);
  for (const name of [
    'LEE HA JIN', '사용자의 마음으로 개발하는 프로그래머',
    '다양성', '열정', '창의성', '커뮤니케이션능력', '호기심', '문제해결능력',
    '인터넷', 'HTML', 'CSS', 'JAVASCRIPT', 'GITHUB', 'NPM', 'VUEJS',
    'Java', 'Javascript', 'Vue JS', 'Spring boot', 'Spring MVC',
    'BootStrap', 'vuetify', 'SQL', 'GIT HUB', 'VSCODE', 'CS',
  ]) assert.ok(text.includes(name), name);
  assert.match(page, /<h1[ >]/);
  assert.doesNotMatch(page, /<script[^>]+src="https?:|data-view=|user-scalable=no/i);
});

test('keep four career entries and the two original screenshots with expandable alternatives', () => {
  const roles = [...page.slice(page.indexOf('id="original-roles"')).matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/g)].map(m => plain(m[1]));
  assert.equal(roles.length, 4);
  for (const [i,title] of ['스마트공방 MES', '후지츠 웹사이트개발', '자사 홈페이지 리뉴얼', '아자일프로젝트'].entries()) {
    assert.ok(roles[i].includes(title) && roles[i].length > 50);
  }
  for (const file of ['carr.png', 'main.PNG']) {
    assert.ok(page.includes('src/image/' + file));
  }
  assert.equal((page.match(/class="enlarge"/g) ?? []).length, 2);
  assert.match(page, /<dialog\b/);
  assert.match(page, /당근게임/);
  assert.match(page, /포트폴리오사이트/);
});

test('all local links exist, including exact filename case and anchors', async () => {
  for (const path of pages) {
    const html = await read(path);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [,url] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      if (/^https:\/\/(github\.com\/betterthanhajin(?:\/|$)|kekku\.flowerhajin\.chatgpt\.site\/shop\/|dear-buddy-two\.vercel\.app\/|todays-sky-sage\.vercel\.app\/$)/.test(url)) continue;
      assert.doesNotMatch(url, /^(?:https?:|\/\/|javascript:)/i);
      const [file, id] = url.split('#');
      const target = file ? resolve(root, dirname(path), file) : resolve(root, path);
      const rel = relative(root, target);
      assert.ok(!rel.startsWith('..') && !/node_modules|express\//.test(rel));
      let dir = root;
      for (const part of rel.split(sep)) {
        assert.ok((await readdir(dir)).includes(part), path + ' -> ' + url);
        dir = resolve(dir, part);
      }
      if (id) assert.ok((await read(rel)).includes('id="' + id + '"'), path + ' -> ' + url);
    }
  }
});

test('both Today’s Sky links open the playable production site', () => {
  const sky = page.slice(page.indexOf('<article id="sky"'), page.indexOf('<article id="buddy"'));
  const links = [...sky.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)];
  assert.deepEqual(links.map(m => m[1]), Array(2).fill('https://todays-sky-sage.vercel.app/'));
});

test('all three 2022 experiments remain linked and the lesson uses literal code', async () => {
  for (const path of pages.slice(1)) {
    assert.ok(page.includes(path));
    const source = await read(path);
    assert.match(source, /href="\.\.\/index.html/);
    assert.doesNotMatch(source, /\b(?:on\w+|style)=|innerHTML\s*=/);
  }
  const lesson = await read('src/learn.html');
  assert.match(lesson, /<pre[\s>]/);
  assert.match(lesson, /while\s*\(left\s*&lt;\s*right\)/);
});

test('2026 résumé keeps the five positions, measurement context and separate studies', () => {
  const career = page.slice(page.indexOf('id="career"'), page.indexOf('id="projects"'));
  assert.equal((career.match(/<details\b/g) ?? []).length, 5);
  const text = plain(career);
  for (const value of ['나라원시스템', '2026.08', '재직 중', '웹개발팀 대리', '5년 5개월', '로컬 개선본',
    '80.9%', '69.6%', '피오유엘', '새움소프트', '대단', 'ENITEC', '주임연구원']) assert.ok(text.includes(value), value);
  for (const value of ['2012.03', '2016.02', '단국대학교', '日本電子専門学校', 'JSL인재교육원', 'JLPT', 'TOEIC']) {
    assert.ok(page.includes(value), value);
  }
  assert.doesNotMatch(page, /010[-\s]?\d{4}[-\s]?\d{4}|@(?:kakao|gmail)|\.pdf|1988/i);
});

test('only the miniature is shown, with playable carrots, skill keys and a reduced-motion path', async () => {
  assert.doesNotMatch(page, /원래 그림|src\/image\/hajin.png|class="swap"/);
  for (const label of ['id="bloom"', 'id="garden"', 'id="skill-note"', '꾸꾸꾸', 'Garment Cut', 'Dear Buddy', 'Today’s Sky']) assert.ok(page.includes(label), label);
  assert.match(await read('src/portfolio.js'), /prefers-reduced-motion/);
  assert.match(await read('src/carrot.js'), /visibilitychange/);
});
