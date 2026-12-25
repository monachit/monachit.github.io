const one = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const sections = all('#story section');
const frames = all('#landscape picture');
const links = all('#nav button');
const sound = one('#forest');
const toggle = one('#listen');
const note = one('#note');
const menu = one('#menu');
const header = one('header');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width:945px)');
const cv = one('.cv');
const email = one('.address a').textContent;
let scene = 0;
let messageTimeout;

// Chrome opens neighbouring PDFs directly under file://. Leave the story open.
if (location.protocol === 'file:' && cv.protocol === 'file:') {
  cv.target = '_blank';
  cv.rel = 'noopener';
  cv.removeAttribute('download');
  cv.querySelector('span').textContent = 'View CV';
  cv.querySelector('use').setAttribute('href', '#link');
}
function announce(text) {
  const bar = one('#message');
  clearTimeout(messageTimeout);
  bar.textContent = text;
  messageTimeout = setTimeout(() => (bar.textContent = ''), 3200);
}
function clock() {
  const now = new Date();
  const time = one('#local');
  time.dateTime = now.toISOString();
  time.textContent =
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Casablanca',
      hour: '2-digit',
      minute: '2-digit',
    }).format(now) + ' local time';
}
clock();
setInterval(clock, 15000);
one('#copy-email').onclick = async () => {
  try {
    await navigator.clipboard.writeText(email);
    announce('Email address copied');
  } catch {
    const selection = getSelection();
    const range = document.createRange();
    range.selectNodeContents(one('.address a'));
    selection.removeAllRanges();
    selection.addRange(range);
    announce('Address selected. Use Copy to save it.');
  }
};

// The notes remain separate from the fictional conversation.
const notes = {
  bio: {
    label: 'About',
    title: 'Education & skills',
    text: 'I’m studying application development at 1337 Coding School, UM6P. I started there in 2024 after a year of mathematics and computer science at Sultan Moulay Slimane University in 2022–23.',
    items: [
      ['Certification', 'Oracle Certified Professional: Java SE 17 Developer'],
      [
        'Application development',
        'Java, Spring Boot, Angular, TypeScript, NestJS, Next.js and React. I use JUnit, Mockito and Testcontainers for testing.',
      ],
      ['Systems & data', 'C, C++, Linux, Docker, PostgreSQL, MySQL and Redis.'],
      ['Languages', 'Arabic is my first language. I speak professional English and intermediate French.'],
    ],
    resume: true,
  },
  internship: {
    label: 'March – September 2026',
    title: 'Zynerator',
    text: 'Software Engineering Intern · Full-stack development',
    items: [
      [
        'Document management',
        'I implemented uploads to MinIO, safe file replacement and automatic status changes. I also built browser previews and downloads in Angular, connected to Spring Boot REST APIs.',
      ],
      [
        'University budgets',
        'I helped model the data and business rules for allocating budgets and managing procurement under Moroccan public accounting practices.',
      ],
      ['Tools', 'Java, Spring Boot, Angular, MySQL, MinIO and Git.'],
    ],
    resume: true,
  },
  medbook: {
    label: 'Selected projects · 01',
    title: 'MedBook',
    text: 'What if two people try to book the same appointment at the same time?',
    items: [
      [
        'My role',
        'I was the product owner on a team of five. I implemented the booking and availability logic for doctors and patients.',
      ],
      [
        'How it works',
        'I modeled availability and appointments in PostgreSQL, then built REST APIs to schedule or cancel a visit. I added conflict checks for simultaneous requests.',
      ],
      ['Tools', 'TypeScript, NestJS, Next.js, PostgreSQL, Prisma and Docker.'],
    ],
    href: 'https://github.com/monachit/MedBook',
    action: 'View project on GitHub',
  },
  irc: {
    label: 'Selected projects · 02',
    title: 'ft_irc',
    text: 'How can several people share a chat channel over separate TCP connections?',
    items: [
      [
        'My role',
        'I worked on an IRC server in C++. I handled concurrent connections, command parsing and channel management.',
      ],
      [
        'How it works',
        'The server interprets commands from connected clients, keeps track of who is in each channel and broadcasts messages to the right people. I debugged edge cases in how clients communicate.',
      ],
      ['Tools', 'C++, sockets and TCP/IP.'],
    ],
    href: 'https://github.com/monachit/Irc_42',
    action: 'View project on GitHub',
  },
  inception: {
    label: 'Selected projects · 03',
    title: 'Inception',
    text: 'What happens to a site’s data when you replace its containers?',
    items: [
      [
        'My role',
        'I set up WordPress, NGINX and MariaDB in separate containers and configured how they communicate.',
      ],
      [
        'How it works',
        'NGINX handles incoming web traffic. WordPress connects to MariaDB over the container network. Persistent volumes keep the site files and database available across container replacements.',
      ],
      ['Tools', 'Linux, Docker, Docker Compose, NGINX, WordPress and MariaDB.'],
    ],
    href: 'https://github.com/monachit/inception42',
    action: 'View project on GitHub',
  },
  security: {
    label: 'Cybersecurity · In progress',
    title: 'RNCP Level 7',
    text: 'I’m working toward the IT Architecture Expert qualification, on the Information Systems and Networks track at 1337.',
    items: [
      [
        'Current interests',
        'I’m exploring Linux permissions, network protocols, web security and how identity and access decisions work across an application.',
      ],
      [
        'Where I want to go',
        'I’m interested in penetration testing and red teaming. I want to learn to explain the impact of a security finding, recommend a fix and verify that it works in an authorized lab.',
      ],
    ],
    href: 'https://www.francecompetences.fr/recherche/rncp/39774/',
    action: 'Official RNCP 39774 programme',
  },
};

function openNote(id) {
  const entry = notes[id];
  const article = note.querySelector('article');
  article.innerHTML =
    '<p class="kicker">' +
    entry.label +
    '</p>' +
    '<h2 id="note-title">' +
    entry.title +
    '</h2><p>' +
    entry.text +
    '</p>' +
    entry.items.map(([title, body]) => '<h3>' + title + '</h3><p>' + body + '</p>').join('');
  if (entry.resume) {
    const download = cv.cloneNode(true);
    download.className = 'out';
    article.append(download);
  } else {
    const link = document.createElement('a');
    link.target = '_blank';
    link.href = entry.href;
    link.rel = 'noopener noreferrer';
    link.className = 'out';
    link.innerHTML = entry.action + ' <svg aria-hidden="true"><use href="#link"/></svg>';
    article.append(link);
  }
  note.showModal();
  note.scrollTop = 0;
}
all('[data-note]').forEach((button) => (button.onclick = () => openNote(button.dataset.note)));
one('.close').onclick = () => note.close();
note.addEventListener('click', (event) => {
  if (event.target !== note) return;
  const { left, right, top, bottom } = note.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
    note.close();
});

function setMenu(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  one('main').inert = open;
  one('footer').inert = open;
  if (open) links[scene].focus({ preventScroll: true });
}
menu.onclick = () => setMenu(!header.classList.contains('expanded'));
narrow.addEventListener('change', () => setMenu(false));

// Keep scene changes in session history and accept bookmarks from the hash-based version.
function restoreScene() {
  const id = location.hash.slice(1) || history.state?.scene;
  const index = Math.max(0, sections.findIndex((section) => section.id === id));
  if (location.hash || history.state?.scene !== sections[index].id) {
    const clean = new URL(location.href);
    clean.hash = '';
    history.replaceState({ scene: sections[index].id }, '', clean);
  }
  show(index, false);
}
const indexOf = (index) => (index + sections.length) % sections.length;
const number = (n) => String(n).padStart(2, '0');
function show(index, save = true) {
  if (note.open) note.close();
  setMenu(false);
  scene = indexOf(index);
  const active = sections[scene];
  if (save && history.state?.scene !== active.id) history.pushState({ scene: active.id }, '');
  sections.forEach((section, i) => {
    section.hidden = i !== scene;
    section.classList.toggle('current', i === scene);
    frames[i].classList.toggle('current', i === scene);
    if (i === scene) links[i].setAttribute('aria-current', 'page');
    else links[i].removeAttribute('aria-current');
  });
  active.scrollTop = 0;
  document.body.classList.toggle('reading', scene !== 0);
  document.body.dataset.scene = active.id;
  one('#count').textContent = number(scene + 1);
  one('.track').style.setProperty('--progress', (scene + 1) / sections.length);
  one('#prev').title = links[indexOf(scene - 1)].textContent;
  one('#next').title = links[indexOf(scene + 1)].textContent;
  one('#spoken').textContent = links[scene].textContent + ', scene ' + (scene + 1) + ' of ' + sections.length;
  document.title = 'Mouad Nachit — ' + (scene ? links[scene].textContent : 'A conversation by the lake');
}
all('button[aria-controls]').forEach((button) => {
  const index = sections.findIndex((section) => section.id === button.getAttribute('aria-controls'));
  if (index >= 0) button.addEventListener('click', () => show(index));
});
one('#prev').onclick = () => show(scene - 1);
one('#next').onclick = () => show(scene + 1);
addEventListener('popstate', restoreScene);
addEventListener('hashchange', () => {
  if (location.hash) restoreScene();
});
restoreScene();

addEventListener('keydown', (event) => {
  if (note.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (header.classList.contains('expanded')) {
    if (event.key === 'Escape') {
      setMenu(false);
      menu.focus();
    }
    return;
  }
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    if (!event.repeat) show(scene + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

let swipe;
const stage = one('main');
stage.addEventListener(
  'touchstart',
  (event) => {
    const point = event.touches[0];
    swipe =
      event.touches.length === 1
        ? {
            x: point.clientX,
            y: point.clientY,
            fits: sections[scene].scrollHeight <= sections[scene].clientHeight + 1,
          }
        : null;
  },
  { passive: true }
);
stage.addEventListener(
  'touchend',
  (event) => {
    if (!swipe || event.touches.length) return;
    const point = event.changedTouches[0],
      dx = point.clientX - swipe.x,
      dy = point.clientY - swipe.y;
    const fits = swipe.fits;
    swipe = null;
    if (getSelection().toString()) return;
    if (Math.abs(dx) > Math.max(54, Math.abs(dy) * 1.65)) show(scene + (dx < 0 ? 1 : -1));
    else if (fits && Math.abs(dy) > Math.max(75, Math.abs(dx) * 1.8)) {
      const destination = scene + (dy < 0 ? 1 : -1);
      if (destination >= 0 && destination < sections.length) show(destination);
    }
  },
  { passive: true }
);

let travel = 0,
  lastWheel = 0,
  lastChange = -1000;
addEventListener(
  'wheel',
  (event) => {
    if (event.ctrlKey || note.open || header.classList.contains('expanded')) return;
    const active = sections[scene];
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const now = performance.now();
    if (now - lastWheel > 170 || travel * delta < 0) travel = 0;
    const stillMoving = now - lastWheel < 130;
    lastWheel = now;
    if (
      (delta > 0 && active.scrollHeight - active.clientHeight - active.scrollTop > 2) ||
      (delta < 0 && active.scrollTop > 2) ||
      now - lastChange < 850 ||
      (stillMoving && now - lastChange < 1350)
    )
      return;
    travel += delta * (event.deltaMode ? 22 : 1);
    if (Math.abs(travel) > 55) {
      const destination = scene + Math.sign(travel);
      travel = 0;
      if (destination < 0 || destination >= sections.length) return;
      lastChange = now;
      show(destination);
    }
  },
  { passive: true }
);

// User-initiated playback only. Ease the ambient recording in and out.
let wantsSound = false,
  volumeFrame;
function fadeVolume(goal) {
  cancelAnimationFrame(volumeFrame);
  const start = performance.now(),
    from = sound.volume;
  function adjust(now) {
    const fraction = Math.min(1, (now - start) / (goal ? 1600 : 520));
    sound.volume = Math.max(0, Math.min(1, from + (goal - from) * fraction));
    if (fraction < 1) volumeFrame = requestAnimationFrame(adjust);
    else if (!goal) sound.pause();
  }
  volumeFrame = requestAnimationFrame(adjust);
}
async function playSoundtrack() {
  cancelAnimationFrame(volumeFrame);
  if (sound.paused) sound.volume = 0;
  try {
    await sound.play();
    if (wantsSound) fadeVolume(0.83);
  } catch (error) {
    if (error.name === 'AbortError') return;
    wantsSound = false;
    displaySound();
    announce('The soundtrack could not play. Try Sound again.');
  }
}
function displaySound() {
  toggle.setAttribute('aria-pressed', String(wantsSound));
  one('#sound-text').textContent = wantsSound ? 'Sound on' : 'Sound off';
}
toggle.onclick = () => {
  wantsSound = !wantsSound;
  displaySound();
  if (wantsSound) playSoundtrack();
  else fadeVolume(0);
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(volumeFrame);
    sound.pause();
  } else if (wantsSound) playSoundtrack();
});

// Airborne pollen catches the light on the bright side of the lake.
const light = one('#light');
const ctx = light.getContext('2d');
const pollen = Array.from({ length: 72 }, () => ({
  x: Math.random(),
  y: Math.random(),
  size: 0.35 + Math.random() * 1.15,
  speed: 0.5 + Math.random(),
  phase: Math.random() * Math.PI * 2,
}));
let lightFrame,
  lastLight = 0;
function illuminate(ms) {
  lightFrame = requestAnimationFrame(illuminate);
  if (ms - lastLight < 40) return;
  lastLight = ms;
  const width = light.width,
    height = light.height;
  const t = ms / 1000;
  ctx.clearRect(0, 0, width, height);
  if (scene === 4) return;
  for (const p of pollen) {
    const x = (p.x * width + t * 3 * p.speed + 8 * Math.sin(p.phase + t * 0.49)) % width;
    const y = (p.y * height - ((t * 6 * p.speed) % height) + height) % height;
    const ray = Math.max(0, 1 - Math.abs(x / width + (0.7 * y) / height - 1.03) * 2.4);
    const luminosity = (0.22 + 0.21 * Math.sin(p.phase + t * 0.9)) * ray;
    if (luminosity < 0.016) continue;
    ctx.fillStyle = 'rgba(255,227,169,' + luminosity + ')';
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
}
function resizeLight() {
  cancelAnimationFrame(lightFrame);
  light.width = innerWidth;
  light.height = innerHeight;
  if (!reduced.matches) lightFrame = requestAnimationFrame(illuminate);
}
addEventListener('resize', resizeLight);
reduced.addEventListener('change', resizeLight);
resizeLight();
