/* ============================================================
   SPACE-D · Space Tourism — interactions & animations
   ============================================================ */

(function () {
    'use strict';

    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ============================================================
       1. STARFIELD — twinkling stars, dust, shooting stars
       ============================================================ */
    const Starfield = (function () {
        const canvas = document.getElementById('starfield');
        if (!canvas || !canvas.getContext) return null;

        const ctx = canvas.getContext('2d');
        let stars = [];
        let dust = [];
        let shooting = [];
        let w = 0, h = 0, dpr = 1;
        let nextShoot = 4000;
        let raf = null;
        let running = false;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            build();
        }

        function build() {
            const count = Math.max(90, Math.min(230, Math.round((w * h) / 9000)));
            stars = [];
            for (let i = 0; i < count; i++) {
                stars.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: Math.random() * 1.1 + 0.35,
                    base: Math.random() * 0.55 + 0.25,
                    speed: Math.random() * 0.9 + 0.25,
                    offset: Math.random() * Math.PI * 2,
                    drift: Math.random() * 8 + 2
                });
            }
            dust = [];
            for (let i = 0; i < 36; i++) {
                dust.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: Math.random() * 1.6 + 0.8,
                    alpha: Math.random() * 0.18 + 0.05,
                    vx: (Math.random() - 0.5) * 0.12,
                    vy: (Math.random() - 0.5) * 0.12
                });
            }
        }

        function spawnShooting() {
            const x = Math.random() * w * 0.8 + w * 0.1;
            const y = Math.random() * h * 0.4;
            const angle = (Math.random() * 0.5 + 0.6); // radians, sloping down-left
            const speed = 9 + Math.random() * 7;
            shooting.push({
                x, y,
                vx: Math.cos(angle) * speed * 1.7,
                vy: Math.sin(angle) * speed,
                len: 80 + Math.random() * 90,
                life: 0, maxLife: 55 + Math.random() * 25
            });
            if (shooting.length > 2) shooting.shift();
        }

        function draw(now) {
            ctx.clearRect(0, 0, w, h);

            // twinkling stars with slow drift
            for (const s of stars) {
                const tw = Math.sin(now * 0.001 * s.speed + s.offset) * 0.5 + 0.5;
                ctx.globalAlpha = s.base * (0.55 + 0.45 * tw);
                ctx.fillStyle = '#eef1ff';
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // drifting dust
            for (const d of dust) {
                d.x += d.vx;
                d.y += d.vy;
                if (d.x < 0) d.x = w;
                if (d.x > w) d.x = 0;
                if (d.y < 0) d.y = h;
                if (d.y > h) d.y = 0;
                ctx.globalAlpha = d.alpha;
                ctx.fillStyle = '#cfd6ff';
                ctx.beginPath();
                ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // shooting stars
            shooting = shooting.filter((sh) => sh.life < sh.maxLife);
            for (const sh of shooting) {
                sh.x += sh.vx;
                sh.y += sh.vy;
                sh.life++;
                const t = sh.life / sh.maxLife;
                const a = Math.sin(t * Math.PI);
                const dx = -sh.vx * (sh.len / (sh.vx || 1));
                const dy = -sh.vy * (sh.len / (sh.vx || 1));
                const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x + dx * 0.28, sh.y + dy * 0.28);
                grad.addColorStop(0, 'rgba(255,255,255,' + (0.85 * a) + ')');
                grad.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(sh.x, sh.y);
                ctx.lineTo(sh.x + dx * 0.28, sh.y + dy * 0.28);
                ctx.stroke();
            }
        }

        function loop(now) {
            draw(now || 0);
            raf = requestAnimationFrame(loop);
        }

        function start() {
            if (running) return;
            running = true;
            raf = requestAnimationFrame(loop);
        }

        function stop() {
            running = false;
            if (raf) cancelAnimationFrame(raf);
        }

        function onVisibility() {
            document.hidden ? stop() : start();
        }

        function init() {
            resize();
            window.addEventListener('resize', resize);
            if (REDUCED) {
                // draw one static frame, no animation
                draw(1200);
                return null;
            }
            start();
            document.addEventListener('visibilitychange', onVisibility);

            setInterval(function () {
                if (document.hidden) return;
                nextShoot -= 100;
                if (nextShoot <= 0) {
                    spawnShooting();
                    nextShoot = 6000 + Math.random() * 9000;
                }
            }, 100);
        }

        init();
        return { resize };
    })();

    /* ============================================================
       5. PLANET MISSION MODAL
       ============================================================ */
    const ADVENTURES = {
        moon: {
            kicker: 'FEATURED ADVENTURE \u00B7 MOON',
            title: 'DUNE BUGGY TOURS',
            img: 'buggy.jpg',
            planet: 'moon.PNG',
            desc: 'Cruise the ancient Mare plains in a next-generation lunar rover. Kick up regolith dust under a pitch-black sky while Earth hangs weightless above the horizon.',
            stats: [
                { label: 'TRAVEL DURATION', value: '3 DAYS' },
                { label: 'GRAVITY', value: '1.62 M/S²' },
                { label: 'AVG TEMPERATURE', value: '-23 °C' },
                { label: 'ATMOSPHERE', value: 'NONE — EXOSPHERE' }
            ],
            facts: [
                'A lunar rover can reach 16 km/h across the regolith.',
                'The Apollo 15 rover covered 27.9 km on the Moon.',
                'You will weigh just one-sixth of your Earth weight.'
            ]
        },
        mars: {
            kicker: 'FEATURED ADVENTURE \u00B7 MARS',
            title: 'CANYON ADVENTURES',
            img: 'martian.jpeg',
            planet: 'mars.PNG',
            desc: 'Trek the vast canyons of the red planet in an all-terrain explorer. Watch twin moons race across a rust sky as you descend into Valles Marineris.',
            stats: [
                { label: 'TRAVEL DURATION', value: '6–9 MONTHS' },
                { label: 'GRAVITY', value: '3.71 M/S²' },
                { label: 'AVG TEMPERATURE', value: '-63 °C' },
                { label: 'ATMOSPHERE', value: 'THIN CO₂' }
            ],
            facts: [
                'Valles Marineris is deep enough to swallow Mount Everest.',
                'Dust storms can cover the entire planet for weeks.',
                'You get two sunsets a day, thanks to Phobos and Deimos.'
            ]
        },
        neptune: {
            kicker: 'FEATURED ADVENTURE \u00B7 NEPTUNE',
            title: 'OCEAN AERIAL TOURS',
            img: 'ocean.JPG',
            planet: 'neptune.PNG',
            desc: 'Soar above Neptune\u2019s methane-blue stormscapes in a zero-G aerial pod. Glide past the Great Dark Spot and watch the fastest winds in the solar system rage below.',
            stats: [
                { label: 'TRAVEL DURATION', value: '12 YEARS' },
                { label: 'GRAVITY', value: '11.15 M/S²' },
                { label: 'AVG TEMPERATURE', value: '-214 °C' },
                { label: 'ATMOSPHERE', value: 'H₂, HE & CH₄' }
            ],
            facts: [
                'Winds exceed 2,000 km/h — the fastest of any planet.',
                'Neptune radiates 2.6x more heat than it receives from the Sun.',
                'A single orbit takes nearly 165 Earth years.'
            ]
        }
    };

    const Modal = (function () {
        const modal = document.getElementById('planetModal');
        if (!modal) return;

        const card = modal.querySelector('.modal-card');
        const img = document.getElementById('modalImg');
        const planet = document.getElementById('modalPlanet');
        const kicker = document.getElementById('modalKicker');
        const title = document.getElementById('modalTitle');
        const desc = document.getElementById('modalDesc');
        const stats = document.getElementById('modalStats');
        const facts = document.getElementById('modalFacts');
        const closeBtn = modal.querySelector('.modal-close');
        let lastFocus = null;

        function build(data) {
            img.src = data.img;
            img.alt = data.title;
            planet.src = data.planet;
            kicker.textContent = data.kicker;
            title.textContent = data.title;
            desc.textContent = data.desc;

            stats.innerHTML = '';
            data.stats.forEach(function (s) {
                const div = document.createElement('div');
                div.className = 'modal-stat';
                const strong = document.createElement('strong');
                strong.textContent = s.value;
                const span = document.createElement('span');
                span.textContent = s.label;
                div.appendChild(strong);
                div.appendChild(span);
                stats.appendChild(div);
            });

            facts.innerHTML = '';
            const h = document.createElement('h6');
            h.textContent = 'INTERESTING FACTS';
            const ul = document.createElement('ul');
            data.facts.forEach(function (f) {
                const li = document.createElement('li');
                li.textContent = f;
                ul.appendChild(li);
            });
            facts.appendChild(h);
            facts.appendChild(ul);
        }

        function open(data) {
            lastFocus = document.activeElement;
            build(data);
            modal.classList.add('open');
            modal.setAttribute('aria-hidden', 'false');
            document.documentElement.classList.add('no-scroll');

            if (window.gsap && !REDUCED) {
                window.gsap.fromTo(card.querySelectorAll('.modal-body > *'),
                    { opacity: 0, y: 22 },
                    { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out', delay: 0.05 });
                window.gsap.fromTo(img,
                    { scale: 1.12, opacity: 0.6 },
                    { scale: 1, opacity: 1, duration: 0.7, ease: 'power2.out' });
                window.gsap.fromTo(planet,
                    { scale: 0.6, opacity: 0 },
                    { scale: 1, opacity: 1, duration: 0.7, delay: 0.12, ease: 'back.out(1.4)' });
            }

            closeBtn.focus();
        }

        function close() {
            modal.classList.remove('open');
            modal.setAttribute('aria-hidden', 'true');
            document.documentElement.classList.remove('no-scroll');
            if (lastFocus && lastFocus.focus) lastFocus.focus();
        }

        // open on card click / keyboard
        document.querySelectorAll('.planet-card').forEach(function (cardEl) {
            function openFromCard() {
                const d = ADVENTURES[cardEl.dataset.planet];
                if (d) open(d);
            }
            cardEl.addEventListener('click', openFromCard);
            cardEl.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openFromCard();
                }
            });
        });

        modal.querySelectorAll('[data-close]').forEach(function (el) {
            el.addEventListener('click', close);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && modal.classList.contains('open')) {
                close();
                return;
            }
            // minimal focus trap
            if (e.key === 'Tab' && modal.classList.contains('open')) {
                const focusable = card.querySelectorAll('button, a, [tabindex]');
                if (!focusable.length) return;
                const first = focusable[0];
                const lastFocusable = focusable[focusable.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    lastFocusable.focus();
                } else if (!e.shiftKey && document.activeElement === lastFocusable) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });

        return { open: open, close: close };
    })();

    /* ============================================================
       6. NAVIGATION — sticky, active section, mobile menu
       ============================================================ */
    const Nav = (function () {
        const navbar = document.getElementById('navbar');
        const toggle = document.getElementById('navToggle');
        const links = document.getElementById('navLinks');
        if (!navbar) return;

        function onScroll() {
            navbar.classList.toggle('scrolled', window.scrollY > 40);
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('load', onScroll);
        onScroll();

        // active section indicator
        const sectionToLink = {};
        document.querySelectorAll('.nav-link[data-section]').forEach(function (a) {
            sectionToLink[a.dataset.section] = a;
        });

        const sections = [];
        Object.keys(sectionToLink).forEach(function (id) {
            const el = document.getElementById(id);
            if (el) sections.push(el);
        });

        if ('IntersectionObserver' in window && sections.length) {
            const io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        document.querySelectorAll('.nav-link').forEach(function (a) {
                            a.classList.remove('active');
                        });
                        const link = sectionToLink[entry.target.id];
                        if (link) link.classList.add('active');
                    }
                });
            }, { rootMargin: '-40% 0px -55% 0px' });
            sections.forEach(function (s) { io.observe(s); });
        }

        // mobile menu
        function setMenu(open) {
            links.classList.toggle('open', open);
            toggle.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        toggle.addEventListener('click', function () {
            setMenu(!links.classList.contains('open'));
        });

        links.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setMenu(false);
        });

        return { setMenu: setMenu };
    })();

    /* ============================================================
       7. HERO — load reveal, parallax, mouse depth
       ============================================================ */
    function initHero() {
        const hero = document.querySelector('.hero');
        const bar = document.getElementById('bookingBar');
        const hint = document.querySelector('.scroll-hint');
        if (!hero) return;

        if (window.gsap && !REDUCED) {
            const tl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
            tl.from('.hero-kicker', { opacity: 0, y: 26, duration: 0.7 })
              .from('.hero-title', { opacity: 0, y: 46, duration: 0.9 }, '-=0.35')
              .from('.hero-sub', { opacity: 0, y: 34, duration: 0.8 }, '-=0.55')
              .from('.hero-cta .btn', { opacity: 0, y: 24, duration: 0.6, stagger: 0.12 }, '-=0.5')
              .from(bar, { opacity: 0, y: 40, duration: 0.8 }, '-=0.45')
              .from(hint, { opacity: 0, duration: 0.8 }, '-=0.4');

            tl.eventCallback('onComplete', function () {
                window.gsap.set([
                    '.hero-kicker', '.hero-title', '.hero-sub',
                    '.hero-cta .btn', bar, hint
                ], { clearProps: 'transform' });
            });

            // subtle scroll parallax on hero content + bg scale
            window.gsap.to('.hero-content', {
                yPercent: -12,
                opacity: 0.35,
                ease: 'none',
                scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
            });
            window.gsap.to('.hero', {
                backgroundPositionY: '35%',
                ease: 'none',
                scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
            });

            // mouse depth on hero
            const mx = window.gsap.quickTo('.hero-title', 'x', { duration: 0.8, ease: 'power2.out' });
            const my = window.gsap.quickTo('.hero-title', 'y', { duration: 0.8, ease: 'power2.out' });
            const cx = window.gsap.quickTo('.hero-sub', 'x', { duration: 0.9, ease: 'power2.out' });
            const cy = window.gsap.quickTo('.hero-sub', 'y', { duration: 0.9, ease: 'power2.out' });

            hero.addEventListener('mousemove', function (e) {
                if (window.innerWidth < 860) return;
                const nx = (e.clientX / window.innerWidth - 0.5) * 2;
                const ny = (e.clientY / window.innerHeight - 0.5) * 2;
                mx(nx * 14);
                my(ny * 10);
                cx(nx * 7);
                cy(ny * 5);
            });
        }
    }

    /* ============================================================
       8. ASTRONAUT — mouse interaction
       ============================================================ */
    function initAstronaut() {
        const wrap = document.getElementById('astronautWrap');
        const astro = document.getElementById('astronaut');
        if (!wrap || !astro || !window.gsap || REDUCED) return;

        const rotX = window.gsap.quickTo(astro, 'rotationX', { duration: 0.6, ease: 'power2.out' });
        const rotY = window.gsap.quickTo(astro, 'rotationY', { duration: 0.6, ease: 'power2.out' });

        wrap.style.perspective = '900px';

        wrap.addEventListener('mousemove', function (e) {
            const r = wrap.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            rotY(nx * 10);
            rotX(ny * -10);
        });

        wrap.addEventListener('mouseleave', function () {
            rotY(0);
            rotX(0);
        });
    }

    /* ============================================================
       9. SCROLL REVEALS
       ============================================================ */
    function initReveals() {
        const els = document.querySelectorAll('.reveal');
        if (!els.length) return;

        if (REDUCED || !window.gsap || !window.ScrollTrigger) {
            els.forEach(function (el) {
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
            return;
        }

        els.forEach(function (el) {
            window.gsap.to(el, {
                opacity: 1,
                y: 0,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
                onComplete: function () {
                    el.classList.add('revealed');
                    window.gsap.set(el, { clearProps: 'transform' });
                }
            });
        });
    }

    /* ============================================================
       10. INIT
       ============================================================ */
    document.addEventListener('DOMContentLoaded', function () {
        if (window.gsap && window.ScrollTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);
            window.addEventListener('load', function () {
                window.ScrollTrigger.refresh();
            });
        }
        initHero();
        initAstronaut();
        initReveals();
    });
})();
