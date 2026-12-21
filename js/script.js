// Portfólio: tema, idioma, menu e narrativa de scroll.
// O português mora no HTML (fonte única); aqui fica só a tradução para inglês.
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* modo privado */ } },
};

const motionOK = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = matchMedia('(min-width: 861px)');
if (motionOK) root.classList.add('anim');

/* ---------- Menu ---------- */
const menu = $('.menu');
const syncMenu = () => { menu.open = desktop.matches; };
syncMenu();
desktop.addEventListener('change', syncMenu);
$$('.nav a').forEach(a => a.addEventListener('click', () => { if (!desktop.matches) menu.open = false; }));

/* ---------- Tema ---------- */
$('#theme-toggle').addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  const swap = () => { root.dataset.theme = next; };
  if (motionOK && document.startViewTransition) document.startViewTransition(swap); else swap();
  store.set('theme', next);
});

/* ---------- Idioma ---------- */
const en = {
  'skip': 'Skip to content',
  'nav.about': 'About', 'nav.services': 'What I do', 'nav.projects': 'Projects', 'nav.contact': 'Contact',
  'hero.hello': "Hi, I'm",
  'hero.sub': 'Full Stack Dev. I build websites, APIs and AI agents that run in the daily work of a real operation.',
  'hero.projects': 'See projects',
  'about.text': "I'm a second-year Information Systems student at FIAP, Founder and CTO at HeatUp and CRM Automation Developer at ORL360. At HeatUp I build custom solutions, automation and AI agents for companies. At ORL360 I look after the marketing and customer relationship automations. On the back end I work with Java and Spring Boot. On the front end, with React, Angular and Next.js. I like to understand how things work from end to end.",
  'services.title': 'What <span class="thin">I</span> <span class="accent">do</span>',
  'svc1.name': 'Websites and landing pages',
  'svc1.text': 'From layout to deploy: fast, responsive, measured pages, with technical SEO and analytics set up.',
  'svc2.name': 'Systems and APIs',
  'svc2.text': 'REST APIs and layered applications with Java and Spring Boot, a relational database and automated tests.',
  'svc3.name': 'AI agents and automation',
  'svc3.text': 'Agents that answer on Telegram, carry out tasks and warn you when something goes off track.',
  'career.title': 'Career <span class="thin">and</span> education',
  'job1.role': 'Founder and CTO', 'job1.year': 'Current',
  'job1.text': "Technical core of custom solutions, automation and AI agents for companies. I read the client's process, choose the stack for durability and deliver typed, documented code in their own repository.",
  'job3.role': 'CRM Automation Developer',
  'job3.text': 'Development, implementation and optimization of marketing and customer relationship automations: systems integration, funnel management and flows that turn manual processes into automated routine.',
  'job2.role': 'Fraud Prevention Assistant',
  'job2.text': 'Document forensics and data analysis to identify fraud patterns.',
  'edu1.role': 'Information Systems', 'edu1.year': '2025 - present',
  'edu1.text': "Bachelor's degree, second year. Global Solution and autonomous agent projects.",
  'edu2.role': 'Technical high school',
  'edu2.text': 'First grounding in programming logic, web development and business modelling.',
  'projects.title': 'My <span class="accent">projects</span>',
  'p1.text': "Pharmacogenomics platform: it crosses the patient's genetic profile with the prescription to avoid drug interactions. Patient app, doctor portal and dashboard, with privacy (LGPD) documentation.",
  'p2.text': "Care network for elderly people during heat waves. It calculates each person's thermal risk every day, asks on Telegram whether they are well and, with no answer, calls family, a neighbour and a health agent.",
  'p4.text': 'Personal finance agent on Telegram. It takes an expense, a receipt, a statement or a voice note, records it, says how much is left to spend per day and sends the monthly dashboard as an image.',
  'p5.text': 'Landing page for a WhatsApp customer service and CRM platform, with technical SEO, analytics and cookie consent.',
  'p6.text': 'Personal finance tracker with a dashboard: transactions, a budget per category and numbers computed in SQL. It has 27 tests against a real Postgres and a demo account to try it without signing up.',
  'link.video': 'Video', 'link.site': 'Website',
  'duel.title': 'Code <span class="thin">×</span> <span class="accent">AI agents</span>',
  'duel.lead': 'Half of my work is writing code. The other half is putting AI agents to work with it.',
  'duel.code': 'Code', 'duel.agents': 'AI agents',
  'duel.repos': 'public repositories on GitHub', 'duel.projects': 'projects in this portfolio',
  'duel.tests': 'tests covering the Torre agent', 'duel.built': 'agents built: Torre and IA Financeira',
  'tech.title': 'Technologies', 'tech.front': 'Front end and mobile', 'tech.ai': 'AI and automation', 'tech.tools': 'Tools',
  'footer.by': 'Built by',
  'footer.credit': '3D avatar: <a href="https://sketchfab.com/3d-models/boneco-2dd8e66fe41f4a5090a35cdb320b89bf" target="_blank" rel="noopener">BONECO</a> model by DAPENHA, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Simplified and recoloured.',
};
const i18nEls = $$('[data-i18n], [data-i18n-html]');
const pt = new Map(i18nEls.map(el => [el, el.dataset.i18nHtml ? el.innerHTML : el.textContent]));

function applyLang(lang) {
  for (const el of i18nEls) {
    const html = el.dataset.i18nHtml;
    const text = lang === 'en' ? en[html || el.dataset.i18n] : pt.get(el);
    if (text == null) continue;
    if (html) el.innerHTML = text; else el.textContent = text;
  }
  root.lang = lang === 'en' ? 'en' : 'pt-BR';
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  splitWords();
  update();
}

const curtain = $('.curtain');
function setLang(lang) {
  store.set('lang', lang);
  if (!motionOK) return applyLang(lang);
  curtain.firstElementChild.textContent = lang.toUpperCase();
  curtain.className = 'curtain in';
  setTimeout(() => { applyLang(lang); curtain.className = 'curtain out'; }, 450);
  setTimeout(() => { curtain.className = 'curtain'; }, 900);
}
$$('.lang button').forEach(b => b.addEventListener('click', () => {
  if (b.getAttribute('aria-pressed') !== 'true') setLang(b.dataset.lang);
}));

/* ---------- Palavras que acendem no Sobre ---------- */
const about = $('.about');
const aboutText = $('[data-words]');
let words = [];
function splitWords() {
  if (!motionOK) return;
  words = aboutText.textContent.trim().split(/\s+/).map(w => {
    const s = document.createElement('span');
    s.className = 'word';
    s.textContent = w;
    return s;
  });
  aboutText.replaceChildren(...words.flatMap(s => [s, ' ']));
}

/* ---------- Reveal ao entrar na tela ---------- */
if (motionOK) {
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.15 });
  for (const group of ['.title', '.svc-list', '.duel-side', '.tech-group', '.contact-grid > *']) {
    $$(group).forEach((el, i) => { el.dataset.reveal = ''; el.style.setProperty('--i', i % 4); io.observe(el); });
  }
}

/* ---------- Contadores: sobem de 0 ao valor quando entram na tela ---------- */
if (motionOK) {
  const countIO = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      countIO.unobserve(e.target);
      const el = e.target, end = Number(el.textContent), t0 = performance.now();
      const tick = now => {
        const p = clamp((now - t0) / 1200);
        el.textContent = Math.round(end * (1 - (1 - p) ** 3));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO.observe(el));
}

/* ---------- Nav ativa ---------- */
const navLinks = new Map($$('.nav a').map(a => [a.getAttribute('href').slice(1), a]));
const navIO = new IntersectionObserver(entries => {
  for (const e of entries) {
    const a = navLinks.get(e.target.id);
    if (a) a.setAttribute('aria-current', String(e.isIntersecting));
  }
}, { rootMargin: '-45% 0px -45% 0px' });
navLinks.forEach((_, id) => { const s = document.getElementById(id); if (s) navIO.observe(s); });

/* ---------- Carrossel de projetos pinado (só desktop com ponteiro) ---------- */
const projects = $('.projects');
const track = $('.projects-track');
const canPin = matchMedia('(hover: hover) and (min-width: 861px)');
let travel = 0;
function measureProjects() {
  projects.classList.remove('pinned');
  travel = motionOK && canPin.matches ? track.scrollWidth - track.clientWidth : 0;
  if (travel <= 0) return; // os cards cabem na tela: fica o carrossel nativo
  track.scrollLeft = 0;
  projects.style.setProperty('--h', `${innerHeight + travel}px`);
  projects.classList.add('pinned');
}

/* ---------- Progresso de scroll em variáveis CSS ---------- */
const timeline = $('.timeline');
const jobs = $$('.job');
function update() {
  const vh = innerHeight;
  root.classList.toggle('scrolled', scrollY > 40);
  if (!motionOK) return;

  const ar = about.getBoundingClientRect();
  const lit = Math.round(clamp(-ar.top / (ar.height - vh)) * 1.2 * words.length);
  words.forEach((w, i) => w.classList.toggle('on', i < lit));

  const tr = timeline.getBoundingClientRect();
  timeline.style.setProperty('--grow', clamp((vh * 0.55 - tr.top) / tr.height).toFixed(3));
  let best = null, bestDist = Infinity;
  for (const j of jobs) {
    const r = j.getBoundingClientRect();
    const d = Math.abs(r.top + r.height / 2 - vh / 2);
    if (d < bestDist) { bestDist = d; best = j; }
  }
  jobs.forEach(j => j.classList.toggle('active', j === best));

  if (travel > 0) {
    const p = clamp(-projects.getBoundingClientRect().top / travel);
    projects.style.setProperty('--x', (p * travel).toFixed(1));
    projects.style.setProperty('--p', p.toFixed(3));
  }
}

let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; update(); });
}, { passive: true });
addEventListener('resize', () => { measureProjects(); update(); });

/* ---------- Início ---------- */
const saved = store.get('lang');
const lang = saved === 'pt' || saved === 'en' ? saved : (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
measureProjects();
applyLang(lang);
// as fontes mudam a largura dos cards: medir de novo quando carregarem
document.fonts?.ready.then(() => { measureProjects(); update(); });
