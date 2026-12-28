import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, relative, sep } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const projects = {
  wavecard: 'https://exchange-business-card.vercel.app/',
  'arrow-ui': 'https://arrow-ui.vercel.app/',
  kkukku: 'https://kekku.flowerhajin.chatgpt.site/shop/',
  garment: 'https://garment-cut.vercel.app/',
  sky: 'https://todays-sky-sage.vercel.app/',
  buddy: 'https://dear-buddy-two.vercel.app/',
  rewind: 'https://github.com/betterthanhajin/rewind/tree/e1e5d856bca0f802e752cad2cce7cc8bd07d7380#readme',
};
// Pin showcased versions when the default branch differs from the demo or preview.
const sources = {
  wavecard: 'https://github.com/betterthanhajin/exchange-business-card',
  'arrow-ui': 'https://github.com/betterthanhajin/arrow-ui/tree/8fb5b4273e684499061ca6f00d76c4fc32fa280e',
  garment: 'https://github.com/betterthanhajin/garment-cut',
  sky: 'https://github.com/betterthanhajin/todays-sky/tree/c0b40cb815db133f20e9cf854076fea8206f8e85',
  buddy: 'https://github.com/betterthanhajin/dear-buddy',
  rewind: 'https://github.com/betterthanhajin/rewind/tree/e1e5d856bca0f802e752cad2cce7cc8bd07d7380',
};
// Line numbers refer to the reviewed revision, even when the repository moves on.
const examples = {
  garment: 'https://github.com/betterthanhajin/garment-cut/blob/1c6d48e9026b6f7896b1c722329e21135a49096b/src/garment.js#L59-L76',
  wavecard: 'https://github.com/betterthanhajin/exchange-business-card/blob/f18466389606e96ee33314544f75f2a87cdf94fa/tests/audio-loopback.test.ts#L149-L156',
  rewind: 'https://github.com/betterthanhajin/rewind/blob/e1e5d856bca0f802e752cad2cce7cc8bd07d7380/tests/thread-navigation.mjs#L55-L82',
  sky: 'https://github.com/betterthanhajin/todays-sky/blob/c0b40cb815db133f20e9cf854076fea8206f8e85/components/SkyShader.tsx#L82-L91',
  buddy: 'https://github.com/betterthanhajin/dear-buddy/blob/fec0f829a50854008d4ef85668a3ea33eba0d2f5/components/TamagotchiDevice.tsx#L168',
  'arrow-ui': 'https://github.com/betterthanhajin/arrow-ui/blob/8fb5b4273e684499061ca6f00d76c4fc32fa280e/components/ArrowMenu.tsx#L264-L271',
};
const external = new Set([...Object.values(projects), ...Object.values(sources), ...Object.values(examples), 'https://github.com/betterthanhajin']);
const read = path => readFile(resolve(root, path), 'utf8');
const page = await read('index.html');
const plain = html => html.replace(/<[^>]*>/g, ' ').replaceAll('&nbsp;', ' ').replace(/\s+/g, ' ').trim();

test('the introduction and current skills remain available without a script', () => {
  const text = plain(page);
  for (const name of [
    'LEE HA JIN',
    'React', 'TypeScript', 'JavaScript', 'Spring MVC', 'SQL', 'Three.js', 'WebGL',
  ]) assert.ok(text.includes(name), name);
  assert.match(page, /<h1[ >]/);
  assert.doesNotMatch(page, /<script[^>]+src="https?:|data-view=|user-scalable=no/i);
});

test('My Skills highlights six examples and keeps the other eight under more tools', () => {
  const skills = page.match(/<section [^>]*id="skills"[^>]*>(.*?)<\/section>/s)[1];
  const [main, more] = skills.split('<details class="more-tools">');
  const keys = html => [...html.matchAll(/<button [^>]*data-skill="([^"]+)"[^>]*>([^<]+)<\/button>/g)]
    .map(([, target, name]) => [name, target]);
  assert.deepEqual(keys(main), [
    ['React', 'saeum'], ['TypeScript', 'saeum'], ['Next.js', 'poul'],
    ['AI / LLM', 'poul'], ['JavaScript', 'garment'], ['SQL', 'nara'],
  ]);
  assert.deepEqual(keys(more).map(([name]) => name).sort(),
    ['Git', 'HTML5 / CSS3', 'Java', 'REST API', 'React Native', 'Three.js', 'Vue', 'WebGL']);
  for (const [name, target] of keys(skills)) assert.ok(page.includes('id="' + target + '"'), name);
  assert.equal((skills.match(/aria-pressed="true"/g) ?? []).length, 1);
  const react = main.match(/data-note="([^"]+)"[^>]*aria-pressed="true">React<\/button>/);
  assert.ok(react && main.includes('<p>' + react[1] + '</p>'));
  assert.match(main, /id="skill-note"[^>]*>.*href="#saeum"/s);
});

test('the first screen introduces Hajin’s experience and specialties', () => {
  const hero = page.match(/<section class="intro"[\s\S]*?<\/section>/)[0];
  const intro = plain(hero);
  assert.match(intro, /Frontend Developer 5\+ Years/);
  assert.match(intro, /시각디자인을 전공했고, AI 서비스를 만들며 웹 성능을 개선합니다/);
  assert.doesNotMatch(hero, /소개 키워드|다양성|열정|창의성|커뮤니케이션능력|호기심|문제해결능력/);
});

test('projects close the portfolio without a separate education section or menu link', () => {
  const ids = [...page.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids, ['intro', 'skills', 'career', 'projects']);
  assert.doesNotMatch(page, /education|학력과 교육|단국대학교|日本電子専門学校|JSL인재교육원|JLPT|TOEIC|2012\.03|2016\.02/i);
});

test('the first screen links each measured result to the matching career evidence', () => {
  const intro = page.match(/<section class="intro"[\s\S]*?<\/section>/)[0];
  for (const [id, label, company, evidence] of [
    ['poul', 'AI 엑셀 마스킹 시간 80% 단축', '피오유엘', /수작업 대비 80%/],
    ['saeum', 'React CJ 투자관리 로딩 5초 → 1.5초', '새움소프트', /CJ 투자관리.*5초에서 1\.5초/],
  ]) {
    const link = intro.match(new RegExp(`<a [^>]*href="#${id}"[^>]*>(.*?)</a>`, 's'));
    assert.ok(link, id);
    assert.equal(plain(link[1]), label);
    const name = link[0].match(/aria-label="([^"]+)"/)?.[1];
    assert.ok(name?.startsWith(label) && name.includes(company), name);
    const job = page.match(new RegExp(`<details [^>]*id="${id}"[^>]*>(.*?)</details>`, 's'));
    assert.ok(job && plain(job[1]).includes(company), company);
    assert.match(plain(job[1]), evidence);
  }
  assert.match(intro, /href="#projects"/);
});

test('mobile screens can load smaller images while retaining the full-resolution fallback', async () => {
  for (const file of ['hajin', 'laptop', 'books', 'carrot', 'garment-cut']) {
    const img = page.match(new RegExp(`<img [^>]*src="([^"]+/${file}\\.webp)"[^>]*>`));
    assert.ok(img, file);
    const candidates = img[0].match(/srcset="([^"]+)"/)?.[1];
    assert.ok(candidates && /sizes="[^"]+"/.test(img[0]), file);
    const original = await stat(resolve(root, img[1]));
    const widths = new Map();
    for (const candidate of candidates.split(',')) {
      const [, path, width] = candidate.trim().match(/^(src\/assets\/[\w/-]+\.webp) (\d+)w$/);
      assert.ok(!widths.has(width), candidate);
      widths.set(width, path);
      if (path !== img[1]) assert.ok((await stat(resolve(root, path))).size < original.size, path);
    }
    assert.ok(widths.size > 1, file);
    assert.equal(widths.get(img[0].match(/width="(\d+)"/)[1]), img[1]);
  }
});

test('the 2022 archive and exercises stay out of the public portfolio', () => {
  const outsideCareer = page.replace(/<section [^>]*id="career"[\s\S]*?<\/section>/, '');
  assert.doesNotMatch(outsideCareer, /2022|first-work|First Projects|original-roles|당근게임|포트폴리오사이트/);
  assert.doesNotMatch(page, /src\/(?:image\/|carrot\.js|play\.css|learn\.html|testingcode\.html|board\.html)/);
});

test('all local links exist, including exact filename case and anchors', async () => {
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [,url] of page.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    if (external.has(url)) continue;
    assert.doesNotMatch(url, /^(?:https?:|\/\/|javascript:)/i);
    const [file, id] = url.split('#');
    if (id) assert.ok(ids.includes(id), url);
    if (!file) continue;
    const rel = relative(root, resolve(root, file));
    assert.ok(!rel.startsWith('..') && !/node_modules|express\//.test(rel));
    let dir = root;
    for (const part of rel.split(sep)) {
      assert.ok((await readdir(dir)).includes(part), url);
      dir = resolve(dir, part);
    }
  }
});

const section = page.match(/<section\b[^>]*id="projects"[^>]*>(.*?)<\/section>/s)[1];
const cards = [...section.matchAll(/<article id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
test('each project shows a scoped result before the expandable technical note', () => {
  const results = {
    garment: /사진 2장.*서버.*PNG/,
    wavecard: /가상 마이크.*6가지/,
    rewind: /테스트 4건.*3건에서 0건/,
    sky: /Chrome.*10회.*프레임/,
    kkukku: /메시.*2,100개에서 410개/,
    buddy: /세 친구.*키보드/,
    'arrow-ui': /1280×800.*5곳.*200개/,
  };
  for (const [, id, card] of cards) {
    const visible = card.split('<details')[0];
    const outcomes = [...visible.matchAll(/<p class="outcome">([\s\S]*?)<\/p>/g)];
    assert.equal(outcomes.length, 1, id);
    assert.match(plain(outcomes[0][1]), results[id], id);
  }
});

for (const [id, url] of Object.entries(projects)) {
  test(id + ' has a screenshot and title linking to the public project', () => {
    const card = cards.find(match => match[1] === id)?.[2];
    assert.ok(card, id);
    assert.equal(card.match(/<a [^>]*href="([^"]+)"[^>]*>\s*<img [^>]*alt="[^"]+"/)?.[1], url);
    assert.equal(card.match(/<h3><a [^>]*href="([^"]+)"/)?.[1], url);
  });
}

test('only projects with public code have a repository link in their metadata', () => {
  for (const [, id, card] of cards) {
    const metadata = card.match(/<p class="project-meta">([\s\S]*?)<\/p>/)[1];
    const links = [...metadata.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
    assert.equal(links.length, sources[id] ? 1 : 0, id);
    if (!sources[id]) continue;
    const [, attrs, label] = links[0];
    assert.equal(attrs.match(/href="([^"]+)"/)?.[1], sources[id], id);
    assert.equal(plain(label), id === 'rewind' ? '개발 버전 코드' : 'GitHub', id);
    assert.match(attrs, /aria-label="[^"]+ GitHub[^"]*새 창"/, id);
    assert.match(attrs, /target="_blank" rel="noopener noreferrer"/, id);
  }
});

test('public technical notes link to the matching implementation or test in a new tab', () => {
  for (const [, id, card] of cards) {
    const note = card.match(/<details class="project-note">([\s\S]*?)<\/details>/)[1];
    const links = [...note.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
    assert.equal(links.length, sources[id] ? 1 : 0, id);
    if (!sources[id]) continue;
    const [, attrs, content] = links[0];
    assert.equal(attrs.match(/href="([^"]+)"/)?.[1], examples[id], id);
    assert.match(attrs, /target="_blank" rel="noopener noreferrer"/, id);
    const label = plain(content);
    assert.match(label, /코드|테스트/, id);
    const name = attrs.match(/aria-label="([^"]+)"/)?.[1];
    assert.ok(name?.includes(label) && name.includes('새 창'), id);
  }
});

test('the AI link leads with the measured masking workflow and keeps dashboard work together', () => {
  const job = page.match(/<details id="poul">([\s\S]*?)<\/details>/)[1];
  const [lead, cases] = job.split('<dl class="cases">');
  assert.match(plain(lead.match(/<h3>(.*?)<\/h3>/)[1]), /엑셀.*민감정보.*수작업 대비 80%/);
  assert.match(plain(lead), /열을 선택.*엑셀 파일/);
  const items = [...cases.matchAll(/<dt>(.*?)<\/dt>\s*<dd>(.*?)<\/dd>/gs)];
  assert.equal(items.length, 9);
  assert.match(items[0][1], /CGV AI 마스킹/);
  assert.match(items[0][2], /로컬 LLM.*정규표현식.*5MB 이상/);
  assert.match(items[1][1], /라미챗 운영 대시보드/);
  assert.match(items[1][2], /기획.*개발.*권한.*대화.*페이지/);
});

test('CJ separates loading time from the tab state fix and shared UI work', () => {
  const job = page.match(/<details id="saeum">(.*?)<\/details>/s)[1];
  const [lead, cases] = job.split('<dl class="cases">');
  assert.match(plain(lead), /5초에서 1\.5초.*1,000명.*탭.*컴포넌트.*React\.memo/);
  const [tabs, shared] = [...cases.matchAll(/<dt>(.*?)<\/dt>\s*<dd>(.*?)<\/dd>/gs)]
    .map(item => plain(item[0]));
  assert.match(tabs, /탭.*다른 탭.*조회 결과.*선택 상태/);
  assert.doesNotMatch(tabs, /70%|1\.5초/);
  assert.match(shared, /공통.*20개.*모달.*테이블/);
});

test('Garment Cut explains the fitting demo before its origin in 꾸꾸꾸', () => {
  const card = cards.find(match => match[1] === 'garment')[2];
  const [intro, note] = card.split('<details');
  assert.match(plain(intro), /사진.*상의.*Try on.*재킷/);
  assert.doesNotMatch(plain(intro), /꾸꾸꾸/);
  assert.match(plain(note), /꾸꾸꾸/);
});

test('Arrow UI explains the responsive grid separately from the pointer test', () => {
  const card = cards.find(match => match[1] === 'arrow-ui')[2];
  const note = plain(card.split('<details')[1]);
  assert.match(note, /20열.*390×844.*800개/);
  assert.match(note, /Chrome과 WebKit/);
  assert.doesNotMatch(plain(card), /400개/);
});

test('the static HTML lists each project’s technology stack', () => {
  const keyTechnology = {
    wavecard: 'Web Audio API', 'arrow-ui': 'Tailwind CSS', kkukku: 'Three.js',
    garment: 'Canvas 2D', sky: 'GLSL', buddy: 'CSS Modules', rewind: 'Manifest V3',
  };
  assert.equal(cards.length, Object.keys(projects).length);
  for (const [, id, card] of cards) {
    const stack = card.match(/<p class="stack">([^<]+)<\/p>/)?.[1];
    assert.ok(stack, id);
    const items = stack.replaceAll('&nbsp;', ' ').split(' · ');
    assert.ok(items.includes(keyTechnology[id]), id);
    assert.equal(new Set(items).size, items.length, id);
  }
});

test('each project has a distinct, initially collapsed technical note', () => {
  const headings = new Set();
  for (const [, id, card] of cards) {
    const notes = [...card.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)];
    assert.equal(notes.length, 1, id);
    const [, attributes, body] = notes[0];
    assert.doesNotMatch(attributes, /\bopen\b/, id);
    const title = body.match(/^\s*<summary>([^<]+)<\/summary>/)?.[1].trim();
    assert.ok(title && !headings.has(title), id);
    headings.add(title);
    const paragraphs = [...body.matchAll(/<p>([\s\S]*?)<\/p>/g)];
    assert.ok(paragraphs.length >= 2 && paragraphs.every(m => plain(m[1])), id);
  }
});

test('each project has just one card and no duplicate text link', () => {
  const links = [...section.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(m => m[1]);
  const expected = Object.values(projects).flatMap(url => [url, url]);
  assert.deepEqual(links.sort(), [...expected, ...Object.values(sources), ...Object.values(examples)].sort());
});

test('2026 résumé keeps the five positions and measurement context', () => {
  const career = page.slice(page.indexOf('id="career"'), page.indexOf('id="projects"'));
  assert.equal((career.match(/<details\b/g) ?? []).length, 5);
  const text = plain(career);
  for (const value of ['나라원시스템', '2026.08', '재직 중', '웹개발팀 대리', '5년 5개월', '로컬 개선본',
    '80.9%', '69.6%', '피오유엘', '새움소프트', '2022.10', '대단', '2022.09', 'ENITEC', '주임연구원']) assert.ok(text.includes(value), value);
  assert.doesNotMatch(page, /010[-\s]?\d{4}[-\s]?\d{4}|@(?:kakao|gmail)|\.pdf|1988/i);
});

test('career summaries show outcomes and keep measurement scopes distinct', () => {
  const job = id => page.match(new RegExp(`<details [^>]*id="${id}"[^>]*>(.*?)</details>`, 's'))[1];
  const summary = id => plain(job(id).match(/<summary>(.*?)<\/summary>/s)[1]);
  assert.match(summary('nara'), /HTML 전송량.*80\.9%.*로컬/);
  const nara = job('nara');
  const chart = nara.match(/<figure class="impact">(.*?)<\/figure>/s)[1];
  assert.match(plain(chart), /HTML 전송량 감소율.*로컬 개선본/);
  for (const [label, percent] of [['게시판', '80.9'], ['콘텐츠 페이지', '69.6']]) {
    const row = chart.split('<div>').find(item => item.includes(label));
    assert.ok(row.includes(`value="${percent}"`) && row.includes(`${percent}%`));
  }
  const query = plain(nara.split('</figure>')[1]);
  assert.match(query, /4,286ms.*4,258ms.*99\.3%/);
  assert.doesNotMatch(query, /99\.3%\s*(단축|감소|개선)/);
  assert.match(summary('poul'), /마스킹 시간.*80% 단축/);
  assert.match(summary('poul'), /수작업 대비/);
  assert.match(plain(job('poul')), /수작업 대비.*80%.*5MB 이상.*3초 이내/);
  assert.match(summary('saeum'), /로딩 시간 70% 단축/);
  assert.match(plain(job('saeum')), /CJ 투자관리.*5초에서 1\.5초로/);
  for (const id of ['daedan', 'enitec']) assert.doesNotMatch(plain(job(id)), /\d+%/);
});

test('only the miniature is shown, with skill keys and a reduced-motion path', async () => {
  assert.doesNotMatch(page, /원래 그림|src\/image\/hajin.png|class="swap"/);
  for (const label of ['id="bloom"', 'id="skill-note"', 'Wavecard', 'Arrow UI', '꾸꾸꾸', 'Garment Cut', 'Dear Buddy', 'Today’s Sky', 'Rewind']) assert.ok(page.includes(label), label);
  assert.match(await read('src/portfolio.js'), /prefers-reduced-motion/);
});
