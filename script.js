// ─────────────────────────────────────────────
// 프로필 내용: 이 부분만 고치면 사이트 내용이 바뀝니다.
// (브라우저 탭 제목은 index.html의 <title>에서 바꿔주세요.)
// ─────────────────────────────────────────────
const profile = {
  name: '이훈휘',
  role: '개발자 · 책임연구원',
  tagline: '해양안전 시스템을 개발합니다.',
  intro: '안녕하세요. GMT 책임연구원 이훈휘입니다.\n잘 부탁드립니다.',
  skills: ['Flutter', 'Delphi', 'C++'],
  projects: [
    {
      title: 'GICOMS 기능 개선',
      description: '해양수산부 해양안전종합시스템 기능 개선',
      tech: ['Delphi'],
      link: '', // 주소를 넣으면 "자세히 보기" 링크가 나타납니다.
    },
  ],
  email: 'hhlee@gmtc.kr',
  github: '', // 주소를 넣으면 연락처에 GitHub가 나타납니다.
};

// ── 내용 채우기 ──────────────────────────────
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const linkStyle =
  'font-semibold text-sky-900 underline underline-offset-4 hover:no-underline dark:text-sky-300';

function externalLink(text, href) {
  const a = el('a', linkStyle, text);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

document.querySelectorAll('[data-field]').forEach((node) => {
  node.textContent = profile[node.dataset.field];
});
document.getElementById('year').textContent = new Date().getFullYear();

const skillList = document.getElementById('skill-list');
profile.skills.forEach((skill) => {
  skillList.append(
    el('li', 'rounded-lg bg-slate-100 px-5 py-2.5 text-lg font-semibold dark:bg-slate-800', skill)
  );
});

const projectList = document.getElementById('project-list');
if (profile.projects.length > 1) projectList.classList.add('md:grid-cols-2');
profile.projects.forEach((project) => {
  const card = el('article', 'rounded-xl border border-slate-200 p-6 dark:border-slate-700 md:p-8');
  card.append(
    el('h3', 'text-xl font-bold', project.title),
    el('p', 'mt-2 leading-relaxed text-slate-600 dark:text-slate-300', project.description),
    el('p', 'mt-5 text-sm font-semibold text-sky-900 dark:text-sky-300', project.tech.join(', '))
  );
  if (project.link) {
    const wrap = el('p', 'mt-4');
    wrap.append(externalLink('자세히 보기', project.link));
    card.append(wrap);
  }
  projectList.append(card);
});

const contactList = document.getElementById('contact-list');
function addContact(label, link) {
  const row = el('div');
  const value = el('dd', 'mt-1 text-lg');
  value.append(link);
  row.append(el('dt', 'text-sm text-slate-600 dark:text-slate-400', label), value);
  contactList.append(row);
}
if (profile.email) {
  const mail = el('a', linkStyle, profile.email);
  mail.href = `mailto:${profile.email}`;
  addContact('이메일', mail);
}
if (profile.github) addContact('GitHub', externalLink(profile.github, profile.github));

// ── 다크 모드 ────────────────────────────────
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
themeToggle.setAttribute('aria-pressed', root.classList.contains('dark'));
themeToggle.addEventListener('click', () => {
  const dark = root.classList.toggle('dark');
  themeToggle.setAttribute('aria-pressed', dark);
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch (e) {
    // 저장소를 쓸 수 없는 환경에서는 현재 화면에만 적용합니다.
  }
});

// ── 모바일 메뉴 ──────────────────────────────
const menu = document.getElementById('menu');
const menuToggle = document.getElementById('menu-toggle');
function setMenu(open) {
  menu.classList.toggle('hidden', !open);
  menu.classList.toggle('flex', open);
  menuToggle.setAttribute('aria-expanded', open);
}
menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});

// ── 스크롤: 현재 섹션 표시와 등장 효과 ────────
const sections = [...document.querySelectorAll('.section')];
const navLinks = [...document.querySelectorAll('.nav-link')];

function updateActiveLink() {
  const atBottom = scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 2;
  const current = atBottom
    ? sections[sections.length - 1]
    : sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.4).pop();
  navLinks.forEach((link) => {
    const active = Boolean(current) && link.hash === `#${current.id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', updateActiveLink, { passive: true });
addEventListener('resize', updateActiveLink);
updateActiveLink();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
sections.forEach((section) => revealObserver.observe(section));

// ── 해도: 선박이 항로를 따라 한 번 입항 ───────
const route = document.getElementById('route');
const ownShip = document.getElementById('own-ship');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const length = route.getTotalLength();
  const duration = 24000;
  let startTime;
  const sail = (now) => {
    startTime ??= now;
    const progress = Math.min((now - startTime) / duration, 1);
    const distance = length * (0.3 + 0.7 * progress);
    const p = route.getPointAtLength(distance);
    const before = route.getPointAtLength(distance - 8);
    const heading = (Math.atan2(p.y - before.y, p.x - before.x) * 180) / Math.PI + 90;
    ownShip.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${heading})`);
    if (progress < 1) requestAnimationFrame(sail);
  };
  requestAnimationFrame(sail);
}
