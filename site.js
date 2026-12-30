'use strict';

const header = document.querySelector('.masthead');
const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const languageButtons = document.querySelectorAll('[data-lang]');
const slides = Array.from(document.querySelectorAll('.gallery figure'));
const slideControls = document.querySelectorAll('.gallery-controls button');
const clock = document.querySelector('#clock');

// Spanish lives in the HTML, including when JavaScript or storage is unavailable.
const translations = [];
for (const attribute of ['', 'aria-label', 'alt', 'href', 'src', 'content']) {
  const key = attribute ? 'data-en-' + attribute.replace('aria-', '') : 'data-en';
  for (const element of document.querySelectorAll('[' + key + ']')) {
    const es = attribute ? element.getAttribute(attribute) : element.textContent;
    translations.push({element, attribute, es, en: element.getAttribute(key)});
  }
}

function setLanguage(language) {
  document.documentElement.lang = language;
  for (const translation of translations) {
    const {element, attribute} = translation;
    const value = translation[language];
    if (!attribute) element.textContent = value;
    else if (element.getAttribute(attribute) !== value) element.setAttribute(attribute, value);
  }
  languageButtons.forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.lang === language);
  });
  document.querySelector('[property="og:title"]').content = document.title;
  document.querySelector('[property="og:description"]').content = document.querySelector('[name="description"]').content;
}

let language = new URLSearchParams(location.search).get('lang');
if (language !== 'es' && language !== 'en') {
  try { language = localStorage.getItem('portfolio_lang'); } catch {}
}
setLanguage(language === 'en' ? 'en' : 'es');

languageButtons.forEach(button => button.addEventListener('click', () => {
  const lang = button.dataset.lang;
  setLanguage(lang);
  try { localStorage.setItem('portfolio_lang', lang); } catch {}
  if (location.protocol !== 'file:') {
    const updated = new URL(location.href);
    updated.searchParams.set('lang', lang);
    history.replaceState(null, '', updated);
  }
}));

function toggleMenu(open) {
  header.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', open);
  if (open) navigation.querySelector('a').focus({preventScroll: true});
}
menu.addEventListener('click', () => toggleMenu(!header.classList.contains('menu-open')));
document.addEventListener('click', event => {
  if (header.classList.contains('menu-open') && (!header.contains(event.target) || event.target.closest('a'))) {
    toggleMenu(false);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    toggleMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) toggleMenu(false);
});
matchMedia('(max-width: 900px)').addEventListener('change', () => toggleMenu(false));

const sections = Array.from(header.querySelectorAll('#navigation a, .outline'), link => ({
  link, section: document.querySelector(link.hash)
}));
let activeSection;
function syncNav() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd
    ? sections[sections.length - 1]
    : sections.filter(({section}) => section.getBoundingClientRect().top <= innerHeight * 0.35).pop();
  header.classList.toggle('scrolled', scrollY > 26);
  if (activeSection === current) return;
  activeSection = current;
  for (const item of sections) {
    if (item === current) item.link.setAttribute('aria-current', 'location');
    else item.link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', syncNav, {passive: true});
window.addEventListener('resize', syncNav);

let slide = 0;
function showSlide(index) {
  slide = (index + slides.length) % slides.length;
  slides.forEach((figure, i) => { figure.hidden = i !== slide; });
}
slideControls.forEach((button, i) => button.addEventListener('click', () => {
  showSlide(slide + (i === 0 ? -1 : 1));
  if (slides.some(figure => '#' + figure.id === location.hash)) {
    history.replaceState(null, '', '#' + slides[slide].id);
  }
}));

// Resolve old inbound links and reveal a product before its anchor is followed.
const legacy = {'#servicios': '#proyectos', '#zona': '#perfil', '#fuentes': '#contacto'};
function resolveAnchor() {
  const mapped = legacy[location.hash];
  if (mapped) history.replaceState(null, '', mapped);
  const index = slides.findIndex(figure => '#' + figure.id === location.hash);
  if (index >= 0) showSlide(index);
  if (mapped || index >= 0) document.querySelector(location.hash).scrollIntoView();
}
document.querySelectorAll('.wordmarks a').forEach(link => link.addEventListener('click', () => {
  const index = slides.findIndex(figure => '#' + figure.id === link.hash);
  if (index >= 0) showSlide(index);
}));
window.addEventListener('hashchange', resolveAnchor);
document.documentElement.classList.add('js');
showSlide(0);
resolveAnchor();
syncNav();

document.querySelector('#year').textContent = new Date().getFullYear();
const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', timeZoneName: 'short'
});
function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = localTime.format(now);
  setTimeout(updateClock, 60000 - now.getTime() % 60000);
}
updateClock();

if (['joelbalague.com', 'www.joelbalague.com'].includes(location.hostname)) {
  const tag = document.createElement('script');
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-NJVVHBLB24';
  tag.async = true;
  document.head.appendChild(tag);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', 'G-NJVVHBLB24');
}
