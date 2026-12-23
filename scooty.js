/* ==========================================================================
   Vintage Scooty Scroll Ride — GPU-smooth scroll-linked animation
   Rides across the bottom road strip as the user scrolls, spins both wheels
   proportionally to scroll distance, flips direction on scroll-up, emits soft
   exhaust puffs while riding, and parks cleanly beside "Ask Rukki".
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const road = document.getElementById('scooty-road');
    const rig = document.getElementById('scooty-rig');
    const wheelRear = document.getElementById('scooty-wheel-rear');
    const wheelFront = document.getElementById('scooty-wheel-front');
    const progressFill = document.getElementById('scooty-progress-fill');
    const milestonesEl = document.getElementById('scooty-milestones');
    const exhaustEl = document.getElementById('scooty-exhaust');
    const labelEl = document.getElementById('scooty-label');

    if (!road || !rig) return;

    const sectionNames = {
        home: 'Start',
        about: 'About',
        experience: 'Experience',
        skills: 'Skills',
        projects: 'Projects',
        certificates: 'Certifications',
        education: 'Education',
        contact: 'Contact',
    };

    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const milestones = [];

    function getTravelBounds() {
        const vw = window.innerWidth;
        const rigWidth = rig.offsetWidth || 76;
        // Leave a clean parking bay on the right so the scooty never hits "Ask Rukki"
        const rightReserve = vw <= 480 ? 182 : 246;
        const minX = 12;
        const maxX = Math.max(minX + 40, vw - rigWidth - rightReserve);
        return { minX, maxX };
    }

    function buildMilestones() {
        if (!milestonesEl || !sections.length) return;
        milestonesEl.innerHTML = '';
        milestones.length = 0;

        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const { minX, maxX } = getTravelBounds();
        const rigWidth = rig.offsetWidth || 76;

        sections.forEach((sec) => {
            const pct = Math.max(0, Math.min(1, sec.offsetTop / maxScroll));
            const dot = document.createElement('span');
            dot.className = 'scooty-milestone';
            const centerPx = minX + pct * (maxX - minX) + rigWidth * 0.5;
            dot.style.left = `${centerPx}px`;
            milestonesEl.appendChild(dot);
            milestones.push({ id: sec.id, pct, dot });
        });
    }

    let lastScrollY = window.scrollY;
    let lastPuffTime = 0;
    let idleTimer = null;
    let labelTimer = null;
    let rafId = null;

    function spawnPuff(goingUp) {
        if (!exhaustEl) return;
        const puff = document.createElement('span');
        puff.className = 'scooty-puff';
        puff.style.setProperty('--px', goingUp ? '22px' : '-22px');
        exhaustEl.appendChild(puff);
        setTimeout(() => puff.remove(), 750);
    }

    function getCurrentSectionLabel(pct) {
        let current = sectionNames.home;
        for (let i = 0; i < milestones.length; i++) {
            if (pct + 0.04 >= milestones[i].pct) {
                current = sectionNames[milestones[i].id] || current;
            }
        }
        return current;
    }

    function updateScooty() {
        const scrollY = window.scrollY;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.max(0, Math.min(1, scrollY / maxScroll));
        const delta = scrollY - lastScrollY;
        const { minX, maxX } = getTravelBounds();
        const x = minX + pct * (maxX - minX);

        rig.style.setProperty('--sx', `${x.toFixed(1)}px`);
        if (progressFill) {
            const rigWidth = rig.offsetWidth || 76;
            const barPx = x + rigWidth * 0.5;
            progressFill.style.width = `${barPx.toFixed(1)}px`;
        }

        // Rotate both wheels proportionally to actual scroll distance
        const wheelDeg = scrollY * 0.85;
        if (wheelRear) wheelRear.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
        if (wheelFront) wheelFront.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;

        // Highlight passed milestones
        milestones.forEach((m) => {
            m.dot.classList.toggle('is-passed', pct + 0.02 >= m.pct);
        });

        // Direction flip & active riding state
        if (Math.abs(delta) > 0.5) {
            const goingUp = delta < 0;
            rig.classList.toggle('going-up', goingUp);
            rig.classList.add('is-riding');

            const now = performance.now();
            if (now - lastPuffTime > 125) {
                spawnPuff(goingUp);
                lastPuffTime = now;
            }

            if (labelEl) {
                labelEl.textContent = getCurrentSectionLabel(pct);
                labelEl.classList.add('show');
                clearTimeout(labelTimer);
                labelTimer = setTimeout(() => labelEl.classList.remove('show'), 1100);
            }

            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => rig.classList.remove('is-riding'), 180);
        }

        lastScrollY = scrollY;
        rafId = null;
    }

    function onScroll() {
        if (!rafId) rafId = requestAnimationFrame(updateScooty);
    }

    // Build milestones after fonts/images settle so offsets are exact
    buildMilestones();
    updateScooty();
    window.addEventListener('load', () => {
        buildMilestones();
        updateScooty();
    });
    window.addEventListener('resize', () => {
        buildMilestones();
        updateScooty();
    }, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
});
