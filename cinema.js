/* ==========================================================================
   Cinema Motion Layer — Video-Editor / Showreel Choreography
   - Fast (~0.95s) opening title-card curtain reveal
   - Custom lagged magnetic viewfinder cursor (desktop fine pointers)
   - Kinetic scroll-velocity tilt/inertia on marquee & showcase sections
   - Live showreel timecode indicator (`00:00 / 01:00`) tied to scroll progress
   - Clip-path wipe reveals on project & certificate media
   - Respects prefers-reduced-motion completely
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    /* ----------------------------------------------------------------------
       1. Fast Cinematic Opening Title-Card Curtain
       ---------------------------------------------------------------------- */
    const curtain = document.getElementById('cinema-curtain');
    if (curtain) {
        if (reducedMotion) {
            curtain.remove();
        } else {
            const bar = curtain.querySelector('.curtain-progress-bar');
            requestAnimationFrame(() => {
                if (bar) bar.style.width = '100%';
            });
            setTimeout(() => {
                curtain.classList.add('is-opening');
                body.classList.add('curtain-done');
            }, 620);
            setTimeout(() => {
                curtain.remove();
            }, 1350);
        }
    }

    if (reducedMotion) return;

    /* ----------------------------------------------------------------------
       2. Custom Magnetic Director's Viewfinder Cursor (desktop fine pointers)
       ---------------------------------------------------------------------- */
    if (canHover) {
        const cursorDot = document.getElementById('cinema-cursor-dot');
        const cursorRing = document.getElementById('cinema-cursor-ring');
        const cursorLabel = document.getElementById('cinema-cursor-label');

        if (cursorDot && cursorRing) {
            let mx = -100;
            let my = -100;
            let rx = -100;
            let ry = -100;
            let active = false;

            window.addEventListener('pointermove', (e) => {
                mx = e.clientX;
                my = e.clientY;
                if (!active) {
                    active = true;
                    rx = mx;
                    ry = my;
                    body.classList.add('cinema-cursor-active');
                }
                cursorDot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
            }, { passive: true });

            document.addEventListener('pointerleave', () => {
                body.classList.remove('cinema-cursor-active');
                active = false;
            });

            function loopCursor() {
                rx += (mx - rx) * 0.14;
                ry += (my - ry) * 0.14;
                cursorRing.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
                requestAnimationFrame(loopCursor);
            }
            requestAnimationFrame(loopCursor);

            // Context-aware cursor morphing labels
            const interactiveSelectors = [
                { sel: '.project-card .project-media, .open-project-modal', label: 'VIEW' },
                { sel: '.cert-card', label: 'ZOOM' },
                { sel: '#chatbot-fab, #chatbot-teaser', label: 'CHAT' },
                { sel: 'a, button, .filter-btn, .skill-chip', label: '' },
            ];

            document.addEventListener('pointerover', (e) => {
                let matched = null;
                for (const item of interactiveSelectors) {
                    if (e.target.closest(item.sel)) {
                        matched = item;
                        break;
                    }
                }
                if (matched) {
                    cursorRing.classList.add('is-hover');
                    if (matched.label && cursorLabel) {
                        cursorLabel.textContent = matched.label;
                        cursorRing.classList.add('has-label');
                    } else {
                        cursorRing.classList.remove('has-label');
                    }
                } else {
                    cursorRing.classList.remove('is-hover', 'has-label');
                }
            }, { passive: true });
        }
    }

    /* ----------------------------------------------------------------------
       3. Scroll-Velocity Inertia (Smooth DaVinci-Timeline Feel)
          & Live Showreel Timecode HUD (`00:00 / 01:00`)
       ---------------------------------------------------------------------- */
    const timecodeEl = document.getElementById('cinema-timecode');
    const marqueeTrack = document.querySelector('.marquee-track');
    const velocityTargets = Array.from(document.querySelectorAll('.projects-grid, .certs-grid, .impact-grid'));

    let lastY = window.scrollY;
    let velocity = 0;
    let smoothVel = 0;

    function tickVelocity() {
        const currentY = window.scrollY;
        const delta = currentY - lastY;
        lastY = currentY;
        velocity = Math.max(-28, Math.min(28, delta));
        smoothVel += (velocity - smoothVel) * 0.16;

        // Subtle kinetic skew on card grids while actively scrubbing fast
        const skew = (smoothVel * 0.065).toFixed(2);
        if (Math.abs(smoothVel) > 0.25) {
            for (let i = 0; i < velocityTargets.length; i++) {
                velocityTargets[i].style.transform = `skewY(${skew}deg)`;
            }
            if (marqueeTrack) {
                const rate = Math.min(3.5, 1 + Math.abs(smoothVel) * 0.12);
                const anims = marqueeTrack.getAnimations();
                if (anims.length) anims[0].playbackRate = rate;
            }
        } else {
            for (let i = 0; i < velocityTargets.length; i++) {
                if (velocityTargets[i].style.transform) velocityTargets[i].style.transform = '';
            }
            if (marqueeTrack) {
                const anims = marqueeTrack.getAnimations();
                if (anims.length && anims[0].playbackRate !== 1) anims[0].playbackRate = 1;
            }
        }

        // Live Showreel Timecode (maps 0..100% scroll to 00:00..01:00)
        if (timecodeEl) {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const pct = Math.max(0, Math.min(1, currentY / maxScroll));
            const totalFrames = Math.round(pct * 60);
            const sec = String(Math.floor(totalFrames / 60)).padStart(2, '0');
            const sub = String(totalFrames % 60).padStart(2, '0');
            timecodeEl.textContent = `${sec}:${sub} / 01:00`;
        }

        requestAnimationFrame(tickVelocity);
    }
    requestAnimationFrame(tickVelocity);

    /* ----------------------------------------------------------------------
       4. Kinetic Media Wipe-In Observer (Projects & Certifications)
       ---------------------------------------------------------------------- */
    const wipeTargets = Array.from(document.querySelectorAll('.project-media, .cert-thumb'));
    if ('IntersectionObserver' in window && wipeTargets.length) {
        wipeTargets.forEach((el) => el.classList.add('cinema-wipe'));
        const wipeObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '0px 0px -30px 0px', threshold: 0.1 }
        );
        wipeTargets.forEach((el) => wipeObserver.observe(el));
    }

    /* ----------------------------------------------------------------------
       5. Subtle Section Title Kinetic Split Reveal
       ---------------------------------------------------------------------- */
    const titles = Array.from(document.querySelectorAll('.section-title'));
    if ('IntersectionObserver' in window && titles.length) {
        titles.forEach((el) => el.classList.add('cinema-title'));
        const titleObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.25 }
        );
        titles.forEach((el) => titleObserver.observe(el));
    }
});
