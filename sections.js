/* ============================================================
   SPACE-D · Space Tourism — expanded platform interactions
   Runs after script.js. Self-contained, no global leaks.
   ============================================================ */

(function () {
    'use strict';

    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function onReady(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    function hasGSAP() { return !!(window.gsap && window.ScrollTrigger); }

    /* ============================================================
       1. STATISTICS COUNTERS
       ============================================================ */
    function initCounters() {
        const els = document.querySelectorAll('.counter');
        if (!els.length) return;

        function run(el) {
            const target = parseFloat(el.dataset.target) || 0;
            const decimals = parseInt(el.dataset.decimals || '0', 10);
            const format = function (v) {
                return decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString('en-US');
            };

            if (REDUCED) { el.textContent = format(target); return; }

            if (window.gsap) {
                const state = { v: 0 };
                window.gsap.to(state, {
                    v: target,
                    duration: 1.8,
                    ease: 'power2.out',
                    onUpdate: function () { el.textContent = format(state.v); }
                });
                return;
            }

            const duration = 1800;
            const start = performance.now();
            function frame(now) {
                const t = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = format(target * eased);
                if (t < 1) requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
        }

        const done = new WeakSet();

        function maybeRun(el) {
            if (done.has(el)) return;
            const r = el.getBoundingClientRect();
            if (r.top < window.innerHeight && r.bottom > 0) {
                done.add(el);
                run(el);
            }
        }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) maybeRun(entry.target);
                });
            }, { threshold: 0.4 });
            els.forEach(function (el) { io.observe(el); });
        }

        window.addEventListener('load', function () {
            els.forEach(maybeRun);
            window.addEventListener('scroll', function () { els.forEach(maybeRun); }, { passive: true });
        });
    }

    /* ============================================================
       2. DESTINATION GUIDE — tabs + data
       ============================================================ */
    const GUIDE = {
        moon: {
            name: 'THE MOON',
            img: 'moon.PNG',
            tagline: 'A weekend away from everything',
            facts: [
                ['DISTANCE', '384,400 km'],
                ['TRAVEL TIME', '3 DAYS'],
                ['GRAVITY', '1.62 m/s²'],
                ['ATMOSPHERE', 'EXOSPHERE'],
                ['TEMP', '-23 °C'],
                ['BEST SEASON', 'ANY']
            ],
            activities: ['Dune buggy tours', 'Earthrise hikes', 'Zero-G jumps'],
            difficulty: 'EASY'
        },
        mars: {
            name: 'MARS',
            img: 'mars.PNG',
            tagline: 'The red planet of extremes',
            facts: [
                ['DISTANCE', '225M km'],
                ['TRAVEL TIME', '6–9 MONTHS'],
                ['GRAVITY', '3.71 m/s²'],
                ['ATMOSPHERE', 'THIN CO₂'],
                ['TEMP', '-63 °C'],
                ['BEST SEASON', 'SPRING']
            ],
            activities: ['Valles Marineris trek', 'Olympus Mons hike', 'Phobos moonset'],
            difficulty: 'MODERATE'
        },
        europa: {
            name: 'EUROPA',
            img: 'ocean in alien  1.png',
            tagline: 'An ocean world under ice',
            facts: [
                ['DISTANCE', '628M km'],
                ['TRAVEL TIME', '5 YEARS'],
                ['GRAVITY', '1.31 m/s²'],
                ['ATMOSPHERE', 'THIN O₂'],
                ['TEMP', '-160 °C'],
                ['BEST SEASON', 'ANY']
            ],
            activities: ['Ice cave diving', 'Bioluminescent bays', 'Icefall rappelling'],
            difficulty: 'EXTREME'
        },
        titan: {
            name: 'TITAN',
            img: 'A space explore 0.png',
            tagline: 'The only moon with weather',
            facts: [
                ['DISTANCE', '1.2B km'],
                ['TRAVEL TIME', '6 YEARS'],
                ['GRAVITY', '1.35 m/s²'],
                ['ATMOSPHERE', 'N₂ & CH₄'],
                ['TEMP', '-179 °C'],
                ['BEST SEASON', 'SUMMER']
            ],
            activities: ['Methane lake cruises', 'Dune surfing', 'Orange sky flights'],
            difficulty: 'CHALLENGING'
        },
        saturn: {
            name: 'SATURN',
            img: 'saturn.PNG',
            tagline: 'Rings beyond imagination',
            facts: [
                ['DISTANCE', '1.43B km'],
                ['TRAVEL TIME', '7 YEARS'],
                ['GRAVITY', '10.44 m/s²'],
                ['ATMOSPHERE', 'H₂ & HE'],
                ['TEMP', '-178 °C'],
                ['BEST SEASON', 'YEAR-ROUND']
            ],
            activities: ['Ring plane flythrough', 'Moon-hopping', 'Aurora nights'],
            difficulty: 'CHALLENGING'
        },
        neptune: {
            name: 'NEPTUNE',
            img: 'neptune.PNG',
            tagline: 'The windiest world',
            facts: [
                ['DISTANCE', '4.5B km'],
                ['TRAVEL TIME', '12 YEARS'],
                ['GRAVITY', '11.15 m/s²'],
                ['ATMOSPHERE', 'H₂, HE & CH₄'],
                ['TEMP', '-214 °C'],
                ['BEST SEASON', 'SUMMER']
            ],
            activities: ['Great Dark Spot flyby', 'Supersonic wind surfing', 'Triton geysers'],
            difficulty: 'EXTREME'
        }
    };

    function initGuide() {
        const panel = document.getElementById('guidePanel');
        const tabs = document.querySelectorAll('.guide-tab');
        if (!panel || !tabs.length) return;

        const img = document.getElementById('guideImg');
        const name = document.getElementById('guideName');
        const tagline = document.getElementById('guideTagline');
        const facts = document.getElementById('guideFacts');
        const activities = document.getElementById('guideActivities');
        const diff = document.getElementById('guideDifficulty');
        let activePlanet = 'moon';

        function render(key) {
            const d = GUIDE[key];
            if (!d) return;
            activePlanet = key;
            img.src = d.img;
            img.alt = d.name;
            name.textContent = d.name;
            tagline.textContent = d.tagline;

            facts.innerHTML = '';
            d.facts.forEach(function (pair) {
                const div = document.createElement('div');
                const dt = document.createElement('dt');
                dt.textContent = pair[0];
                const dd = document.createElement('dd');
                dd.textContent = pair[1];
                div.appendChild(dt);
                div.appendChild(dd);
                facts.appendChild(div);
            });

            activities.innerHTML = '';
            d.activities.forEach(function (a) {
                const span = document.createElement('span');
                span.textContent = a;
                activities.appendChild(span);
            });

            diff.textContent = d.difficulty;

            if (hasGSAP() && !REDUCED) {
                const els = [name, tagline, facts, activities, diff];
                window.gsap.fromTo(els, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' });
            }
        }

        tabs.forEach(function (tab, i) {
            tab.addEventListener('click', function () {
                tabs.forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
                tab.classList.add('active');
                tab.setAttribute('aria-selected', 'true');
                render(tab.dataset.planet);
            });
            tab.addEventListener('keydown', function (e) {
                let next = null;
                if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
                if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
                if (next) {
                    e.preventDefault();
                    next.focus();
                    next.click();
                }
            });
        });

        render(activePlanet);
    }

    /* ============================================================
       4. BOOKING — summary calculator, plan & mission presets
       ============================================================ */
    const MISSION_OPT = {
        'moon-dune-buggy': 'moon',
        'mars-canyon-explorer': 'mars',
        'europa-ice-cave': 'europa',
        'neptune-ocean-flight': 'neptune',
        'saturn-ring-cruise': 'saturn',
        'iss-zero-g': 'iss',
        'lunar-camping': 'lunar',
        'asteroid-mining': 'asteroid'
    };

    function initBooking() {
        const form = document.getElementById('bookingForm');
        const summary = document.getElementById('bookingSummary');
        if (!form || !summary) return;

        const mission = document.getElementById('bfMission');
        const date = document.getElementById('bfDate');
        const pax = document.getElementById('bfPax');
        const cls = document.getElementById('bfClass');
        const name = document.getElementById('bfName');
        const email = document.getElementById('bfEmail');
        const bsMission = document.getElementById('bsMission');
        const bsDate = document.getElementById('bsDate');
        const bsPax = document.getElementById('bsPax');
        const bsClass = document.getElementById('bsClass');
        const bsTotal = document.getElementById('bsTotal');

        function currency(n) {
            return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
        }

        function missionName(value) {
            const opt = mission.querySelector('option[value="' + value + '"]');
            if (!opt) return '—';
            return opt.textContent.split('—')[0].trim().toUpperCase();
        }

        function update() {
            const price = parseFloat(mission.selectedOptions[0].dataset.price) || 0;
            const mult = parseFloat(cls.selectedOptions[0].dataset.mult) || 1;
            const count = Math.max(1, parseInt(pax.value, 10) || 1);
            bsMission.textContent = missionName(mission.value);
            bsDate.textContent = date.value || 'TBD';
            bsPax.textContent = count;
            bsClass.textContent = cls.selectedOptions[0].textContent.split('—')[0].trim().toUpperCase();
            bsTotal.textContent = currency(price * mult * count);
        }

        [mission, cls, pax].forEach(function (el) { el.addEventListener('change', update); });
        date.addEventListener('change', update);

        // default launch date ~60 days out
        const d = new Date();
        d.setDate(d.getDate() + 60);
        date.value = d.toISOString().slice(0, 10);

        // preset from mission cards
        document.querySelectorAll('.book-mission').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const key = MISSION_OPT[btn.dataset.mission];
                if (key && mission.querySelector('option[value="' + key + '"]')) mission.value = key;
                update();
                form.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
            });
        });

        // preset from pricing plans
        document.querySelectorAll('.choose-plan').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const opt = cls.querySelector('option[value="' + btn.dataset.class + '"]');
                if (opt) cls.value = btn.dataset.class;
                update();
                form.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
            });
        });

        function invalid(el) {
            el.classList.add('invalid');
            el.style.borderColor = 'rgba(239,68,68,0.7)';
            setTimeout(function () {
                el.style.borderColor = '';
            }, 1800);
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            let ok = true;
            if (!name.value.trim()) { invalid(name); ok = false; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { invalid(email); ok = false; }
            if (!ok) {
                (name.value.trim() ? email : name).focus();
                return;
            }
            update();
            const seats = ['1A', '1B', '1C', '2A', '2B', '2C', '3A', '3B'];
            const seat = seats[Math.floor(Math.random() * seats.length)];
            const day = (date.value || 'TBD').replace(/-/g, '');
            const code = 'SD-' + day.slice(2) + '-' + seat.replace(/[^0-9]/g, '');
            openPass(
                'SD-' + Math.floor(100 + Math.random() * 900),
                missionName(mission.value),
                'LIFTOFF',
                seat,
                name.value.trim().toUpperCase(),
                code
            );
        });

        update();
    }

    /* ============================================================
       5. BOARDING PASS MODAL
       ============================================================ */
    let passFields = {};

    function initPassModal() {
        const modal = document.getElementById('passModal');
        if (!modal) return;

        const card = modal.querySelector('.pass-card');
        const route = document.getElementById('passRoute');
        const flight = document.getElementById('passFlight');
        const seat = document.getElementById('passSeat');
        const mission = document.getElementById('passMission');
        const pname = document.getElementById('passName');
        const code = document.getElementById('passCode');
        let lastFocus = null;

        passFields = {
            modal: modal,
            route: route, flight: flight, seat: seat,
            mission: mission, pname: pname, code: code
        };

        function open(data) {
            lastFocus = document.activeElement;
            route.textContent = data.route || 'LEO → LUN';
            flight.textContent = data.flight;
            seat.textContent = data.seat;
            mission.textContent = data.mission;
            pname.textContent = data.pname;
            code.textContent = data.code;

            modal.classList.add('open');
            modal.setAttribute('aria-hidden', 'false');
            document.documentElement.classList.add('no-scroll');

            if (hasGSAP() && !REDUCED) {
                window.gsap.fromTo(card,
                    { scale: 0.9, opacity: 0, y: 20 },
                    { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.4)' });
            }
            modal.querySelector('.modal-close').focus();
        }

        function close() {
            modal.classList.remove('open');
            modal.setAttribute('aria-hidden', 'true');
            document.documentElement.classList.remove('no-scroll');
            if (lastFocus && lastFocus.focus) lastFocus.focus();
        }

        modal.querySelectorAll('[data-close-pass]').forEach(function (el) {
            el.addEventListener('click', close);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && modal.classList.contains('open')) close();
            if (e.key === 'Tab' && modal.classList.contains('open')) {
                const focusable = card.querySelectorAll('button, a, [tabindex]');
                if (!focusable.length) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });

        const printBtn = document.getElementById('passPrint');
        if (printBtn) {
            printBtn.addEventListener('click', function () {
                const lines = [
                    '=============================================',
                    '             SPACE-D  ·  BOARDING PASS',
                    '=============================================',
                    ' FLIGHT:   ' + flight.textContent,
                    ' MISSION:  ' + mission.textContent,
                    ' PASSENGER:' + pname.textContent,
                    ' SEAT:     ' + seat.textContent,
                    ' CODE:     ' + code.textContent,
                    '---------------------------------------------',
                    ' Welcome aboard. See you among the stars.'
                ].join('\n');
                const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'boarding-pass-' + (code.textContent || 'ticket') + '.txt';
                document.body.appendChild(a);
                a.click();
                setTimeout(function () {
                    URL.revokeObjectURL(a.href);
                    a.remove();
                }, 100);
            });
        }

        return { open: open, close: close };
    }

    function openPass(flight, mission, route, seat, pname, code) {
        if (passFields.modal) {
            passFields.route.textContent = route;
            passFields.flight.textContent = flight;
            passFields.seat.textContent = seat;
            passFields.mission.textContent = mission;
            passFields.pname.textContent = pname;
            passFields.code.textContent = code;
            passFields.modal.classList.add('open');
            passFields.modal.setAttribute('aria-hidden', 'false');
            document.documentElement.classList.add('no-scroll');
            passFields.modal.querySelector('.modal-close').focus();
        }
    }

    /* ============================================================
       6. FAQ — accordion
       ============================================================ */
    function initFaq() {
        document.querySelectorAll('.faq-item').forEach(function (item) {
            const q = item.querySelector('.faq-q');
            const a = item.querySelector('.faq-a');
            q.addEventListener('click', function () {
                const isOpen = item.classList.contains('open');
                document.querySelectorAll('.faq-item.open').forEach(function (other) {
                    other.classList.remove('open');
                    other.querySelector('.faq-a').style.maxHeight = '0px';
                    other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
                });
                if (!isOpen) {
                    item.classList.add('open');
                    a.style.maxHeight = a.scrollHeight + 'px';
                    q.setAttribute('aria-expanded', 'true');
                }
            });
        });
    }

    /* ============================================================
       INIT
       ============================================================ */
    onReady(function () {
        initCounters();
        initGuide();
        initBooking();
        initPassModal();
        initFaq();
    });
})();
