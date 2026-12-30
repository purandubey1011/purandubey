// Page behaviour: smooth scroll, letter animation, and the link between scroll and the 3D scene.
import { createScene } from './scene.js';
const { gsap, ScrollTrigger, Lenis } = window, root = document.documentElement;
gsap.registerPlugin(ScrollTrigger);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smooth scrolling, driven by the same clock as GSAP
let lenis = null;
if (!still) { lenis = new Lenis({ lerp: .085, wheelMultiplier: .9 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const el = document.querySelector(a.getAttribute('href')); if (!el) return; e.preventDefault();
  const t = el.matches('[data-pose]') ? el : el.querySelector('[data-pose]') || el, r = t.getBoundingClientRect();
  const phone = innerWidth <= 820, y = a.getAttribute('href') === '#top' ? 0 : r.top + scrollY + (phone ? Math.max(0, r.height - innerHeight) : Math.max(0, (Math.min(r.height, innerHeight * 1.6) - innerHeight) / 2));
  lenis ? lenis.scrollTo(y, { duration: 2 }) : scrollTo(0, y); (el.querySelector('h2,h1') || el).setAttribute('tabindex', '-1'); (el.querySelector('h2,h1') || el).focus({ preventScroll: true });
}));

const moved = () => root.classList.toggle('moved', scrollY > 60); addEventListener('scroll', moved, { passive: true }); moved();

// The name on the first screen: each letter lifts away as the train pulls out
const h1 = document.querySelector('h1');
h1.querySelectorAll('span').forEach((s) => { s.innerHTML = [...s.textContent].map((c) => `<i aria-hidden="true">${c}</i>`).join(''); });
if (!still) {
  const letters = h1.querySelectorAll('i');
  gsap.from(letters, { yPercent: 18, scaleY: .7, transformOrigin: '50% 100%', duration: 1.1, ease: 'expo.out', stagger: .045 });
  gsap.to(letters, { y: (i) => -innerHeight * (.25 + (i * 37 % 10) / 14), rotation: (i) => (i % 2 ? 1 : -1) * (6 + i * 2), ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .4 } });
}

document.getElementById('copy').addEventListener('click', async (e) => {
  const b = e.currentTarget; try { await navigator.clipboard.writeText('dubeypuran2002@gmail.com'); b.textContent = 'Email copied'; } catch { b.textContent = 'Select the address above'; } setTimeout(() => { b.textContent = 'Copy email'; }, 2400);
});

// The film opens in its own player with sound; the page and the 3D scene wait behind it
const film = document.getElementById('film'), reel = film.querySelector('video');
document.getElementById('play').addEventListener('click', () => { film.showModal(); lenis?.stop(); reel.currentTime = 0; reel.play().catch(() => {}); });
film.querySelector('button').addEventListener('click', () => film.close());
film.addEventListener('click', (e) => { if (e.target === film) film.close(); });
film.addEventListener('close', () => { reel.pause(); lenis?.start(); });

const anchors = [...document.querySelectorAll('[data-pose]')].map((el) => ({ el, kind: el.dataset.pose })), pct = document.getElementById('pct');
try {
  const s = await createScene(document.getElementById('scene'), anchors, (p) => { pct.textContent = Math.round(p * 100) + '%'; });
  root.classList.add('on'); s.layout(); ScrollTrigger.refresh();
  ScrollTrigger.create({ trigger: '#skills', start: 'top 40%', end: 'bottom 70%', onUpdate: (t) => { s.skills.turn = t.progress; } });
  gsap.ticker.add((t) => { if (!film.open) s.frame(t * 1000); });
  let w = innerWidth, to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { s.layout(); if (w !== innerWidth) { w = innerWidth; ScrollTrigger.refresh(); } }, 120); });
  new ResizeObserver(() => s.layout()).observe(document.querySelector('main'));
} catch (err) { console.error(err); root.classList.add('no3d'); }
