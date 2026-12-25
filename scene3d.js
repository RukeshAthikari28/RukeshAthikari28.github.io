/* ==========================================================================
   Rukesh Athikari — Full 3D Interactive Scene & Depth Engine
   - WebGL Three.js spatial constellation & scroll-flight camera
   - Auto-adapts seamlessly to Light & Dark modes via data-theme observer
   - Real CSS 3D parallax stage for the Hero portrait & orbital layers
   - Tactile 3D perspective tilt + specular glare across cards
   - Respects prefers-reduced-motion & pauses when tab is hidden
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    /* ----------------------------------------------------------------------
       1. Three.js WebGL 3D Ambient World & Scroll-Flight Camera
       ---------------------------------------------------------------------- */
    const canvas = document.getElementById('scene-3d');
    if (canvas && typeof THREE !== 'undefined' && !reducedMotion) {
        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance',
            });
        } catch (err) {
            renderer = null;
        }

        if (renderer) {
            const isMobile = window.innerWidth <= 720;
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
            renderer.setSize(window.innerWidth, window.innerHeight, false);

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 140);
            camera.position.set(0, 0, 18);

            // Theme-reactive palette helper
            function getThemePalette() {
                const isDark = html.getAttribute('data-theme') === 'dark';
                return {
                    isDark,
                    primary: isDark ? 0xfb7185 : 0xe11d48,
                    secondary: isDark ? 0xfda4af : 0xf43f5e,
                    deep: isDark ? 0xe11d48 : 0xbe123c,
                    wireOpacity: isDark ? 0.28 : 0.16,
                    ringOpacity: isDark ? 0.24 : 0.15,
                    particleOpacity: isDark ? 0.65 : 0.36,
                    crystalOpacity: isDark ? 0.14 : 0.08,
                };
            }

            let palette = getThemePalette();

            // Soft 3D lighting
            const ambient = new THREE.AmbientLight(0xffffff, 0.9);
            scene.add(ambient);
            const keyLight = new THREE.DirectionalLight(palette.primary, 1.4);
            keyLight.position.set(8, 10, 12);
            scene.add(keyLight);
            const rimLight = new THREE.PointLight(palette.secondary, 1.8, 50);
            rimLight.position.set(-10, -6, 8);
            scene.add(rimLight);

            // Root group shifted slightly to the right in Hero for balance
            const worldGroup = new THREE.Group();
            scene.add(worldGroup);

            // Centerpiece Hero Sculptural Crystal Cluster
            const heroCluster = new THREE.Group();
            heroCluster.position.set(isMobile ? 0 : 6.4, isMobile ? 2.4 : 0.3, -2);
            worldGroup.add(heroCluster);

            const coreGeo = new THREE.IcosahedronGeometry(3.2, 1);
            const coreSolidMat = new THREE.MeshPhongMaterial({
                color: palette.primary,
                transparent: true,
                opacity: palette.crystalOpacity,
                shininess: 100,
                flatShading: true,
                depthWrite: false,
            });
            const coreSolid = new THREE.Mesh(coreGeo, coreSolidMat);
            heroCluster.add(coreSolid);

            const coreWireMat = new THREE.MeshBasicMaterial({
                color: palette.primary,
                wireframe: true,
                transparent: true,
                opacity: palette.wireOpacity,
            });
            const coreWire = new THREE.Mesh(coreGeo, coreWireMat);
            coreWire.scale.setScalar(1.01);
            heroCluster.add(coreWire);

            // Inner glowing octahedron
            const innerGeo = new THREE.OctahedronGeometry(1.45, 0);
            const innerMat = new THREE.MeshBasicMaterial({
                color: palette.secondary,
                wireframe: true,
                transparent: true,
                opacity: palette.wireOpacity * 1.25,
            });
            const innerCore = new THREE.Mesh(innerGeo, innerMat);
            heroCluster.add(innerCore);

            // Orbiting Torus Gyro Rings
            const ring1Geo = new THREE.TorusGeometry(4.8, 0.045, 16, 100);
            const ring1Mat = new THREE.MeshBasicMaterial({
                color: palette.primary,
                transparent: true,
                opacity: palette.ringOpacity,
            });
            const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
            ring1.rotation.x = Math.PI * 0.36;
            ring1.rotation.y = Math.PI * 0.14;
            heroCluster.add(ring1);

            const ring2Geo = new THREE.TorusGeometry(6.1, 0.032, 16, 110);
            const ring2Mat = new THREE.MeshBasicMaterial({
                color: palette.secondary,
                transparent: true,
                opacity: palette.ringOpacity * 0.85,
            });
            const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
            ring2.rotation.x = -Math.PI * 0.28;
            ring2.rotation.z = Math.PI * 0.22;
            heroCluster.add(ring2);

            // Floating 3D Geometric Polyhedra Scattered Along the Scroll Depth Corridor
            const corridorShapes = [];
            const shapeGeos = [
                new THREE.OctahedronGeometry(0.65, 0),
                new THREE.TetrahedronGeometry(0.7, 0),
                new THREE.IcosahedronGeometry(0.55, 0),
                new THREE.TorusGeometry(0.65, 0.12, 10, 28),
            ];
            const shapeCount = isMobile ? 10 : 18;
            for (let i = 0; i < shapeCount; i++) {
                const geo = shapeGeos[i % shapeGeos.length];
                const mat = new THREE.MeshBasicMaterial({
                    color: i % 2 === 0 ? palette.primary : palette.secondary,
                    wireframe: true,
                    transparent: true,
                    opacity: palette.wireOpacity * (0.65 + (i % 3) * 0.18),
                });
                const mesh = new THREE.Mesh(geo, mat);
                const side = i % 2 === 0 ? -1 : 1;
                mesh.position.set(
                    side * (6.2 + Math.random() * 8.5),
                    (Math.random() - 0.5) * 14,
                    -6 - i * 2.6
                );
                const scale = 0.7 + Math.random() * 0.9;
                mesh.scale.setScalar(scale);
                mesh.userData = {
                    rx: (Math.random() - 0.5) * 0.008,
                    ry: (Math.random() - 0.5) * 0.01,
                    baseY: mesh.position.y,
                    floatOffset: Math.random() * Math.PI * 2,
                    floatAmp: 0.35 + Math.random() * 0.45,
                };
                worldGroup.add(mesh);
                corridorShapes.push(mesh);
            }

            // Deep Spatial Starfield / Data Particles
            const particleCount = isMobile ? 120 : 280;
            const positions = new Float32Array(particleCount * 3);
            for (let i = 0; i < particleCount; i++) {
                positions[i * 3] = (Math.random() - 0.5) * 44;
                positions[i * 3 + 1] = (Math.random() - 0.5) * 28;
                positions[i * 3 + 2] = 6 - Math.random() * 58;
            }
            const particleGeo = new THREE.BufferGeometry();
            particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            const particleMat = new THREE.PointsMaterial({
                color: palette.primary,
                size: isMobile ? 0.16 : 0.14,
                transparent: true,
                opacity: palette.particleOpacity,
                sizeAttenuation: true,
                depthWrite: false,
            });
            const particles = new THREE.Points(particleGeo, particleMat);
            worldGroup.add(particles);

            // Live theme switcher
            function applyTheme() {
                palette = getThemePalette();
                keyLight.color.setHex(palette.primary);
                rimLight.color.setHex(palette.secondary);
                coreSolidMat.color.setHex(palette.primary);
                coreSolidMat.opacity = palette.crystalOpacity;
                coreWireMat.color.setHex(palette.primary);
                coreWireMat.opacity = palette.wireOpacity;
                innerMat.color.setHex(palette.secondary);
                innerMat.opacity = palette.wireOpacity * 1.25;
                ring1Mat.color.setHex(palette.primary);
                ring1Mat.opacity = palette.ringOpacity;
                ring2Mat.color.setHex(palette.secondary);
                ring2Mat.opacity = palette.ringOpacity * 0.85;
                particleMat.color.setHex(palette.primary);
                particleMat.opacity = palette.particleOpacity;
                corridorShapes.forEach((m, i) => {
                    m.material.color.setHex(i % 2 === 0 ? palette.primary : palette.secondary);
                    m.material.opacity = palette.wireOpacity * (0.65 + (i % 3) * 0.18);
                });
            }

            const themeObserver = new MutationObserver((mutations) => {
                for (const mut of mutations) {
                    if (mut.attributeName === 'data-theme') applyTheme();
                }
            });
            themeObserver.observe(html, { attributes: true, attributeFilter: ['data-theme'] });

            // Smooth pointer & scroll targets
            let targetMouseX = 0;
            let targetMouseY = 0;
            let mouseX = 0;
            let mouseY = 0;
            let targetScrollPct = 0;
            let scrollPct = 0;

            if (canHover) {
                window.addEventListener('pointermove', (e) => {
                    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
                    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
                }, { passive: true });
            }

            function updateScrollTarget() {
                const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
                targetScrollPct = Math.max(0, Math.min(1, window.scrollY / max));
            }
            window.addEventListener('scroll', updateScrollTarget, { passive: true });
            updateScrollTarget();

            window.addEventListener('resize', () => {
                const w = window.innerWidth;
                const h = window.innerHeight;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
                const mobileNow = w <= 720;
                heroCluster.position.set(mobileNow ? 0 : 6.4, mobileNow ? 2.4 : 0.3, -2);
            }, { passive: true });

            // Animation loop (auto-pauses when tab is hidden)
            let isRunning = true;
            let rafId = null;
            const clock = new THREE.Clock();

            function animate() {
                if (!isRunning) return;
                rafId = requestAnimationFrame(animate);
                const t = clock.getElapsedTime();

                // Ease pointer & scroll smoothly
                mouseX += (targetMouseX - mouseX) * 0.05;
                mouseY += (targetMouseY - mouseY) * 0.05;
                scrollPct += (targetScrollPct - scrollPct) * 0.06;

                // Fly camera smoothly forward through the 3D corridor as you scroll
                camera.position.z = 18 - scrollPct * 34;
                camera.position.x = mouseX * 1.9;
                camera.position.y = -mouseY * 1.2 - scrollPct * 1.4;
                camera.lookAt(mouseX * 0.35, -scrollPct * 1.4, camera.position.z - 16);

                // Rotate hero crystal cluster & gyro rings
                heroCluster.rotation.y = t * 0.14 + mouseX * 0.35;
                heroCluster.rotation.x = Math.sin(t * 0.25) * 0.12 + mouseY * 0.22;
                innerCore.rotation.y = -t * 0.38;
                innerCore.rotation.x = t * 0.26;
                ring1.rotation.z = t * 0.18;
                ring2.rotation.y = -t * 0.22;

                // Drift scattered corridor shapes
                for (let i = 0; i < corridorShapes.length; i++) {
                    const m = corridorShapes[i];
                    const ud = m.userData;
                    m.rotation.x += ud.rx;
                    m.rotation.y += ud.ry;
                    m.position.y = ud.baseY + Math.sin(t * 0.8 + ud.floatOffset) * ud.floatAmp;
                }

                particles.rotation.y = t * 0.015;
                renderer.render(scene, camera);
            }

            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    isRunning = false;
                    if (rafId) cancelAnimationFrame(rafId);
                } else {
                    isRunning = true;
                    animate();
                }
            });

            animate();
        }
    }

    /* ----------------------------------------------------------------------
       2. Interactive 3D Hero Stage (Layered Z-Depth Parallax on Portrait)
       ---------------------------------------------------------------------- */
    const heroSection = document.getElementById('home');
    const heroStage = document.querySelector('.hero-visual');
    if (heroSection && heroStage && canHover && !reducedMotion) {
        let stageFrame = null;
        let rx = 0;
        let ry = 0;

        heroSection.addEventListener('pointermove', (e) => {
            if (window.innerWidth <= 1024) return;
            const rect = heroStage.getBoundingClientRect();
            const px = (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth * 0.5);
            const py = (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight * 0.5);
            rx = Math.max(-10, Math.min(10, -py * 11));
            ry = Math.max(-12, Math.min(12, px * 12));

            if (!stageFrame) {
                stageFrame = requestAnimationFrame(() => {
                    heroStage.style.setProperty('--hrx', `${rx.toFixed(2)}deg`);
                    heroStage.style.setProperty('--hry', `${ry.toFixed(2)}deg`);
                    stageFrame = null;
                });
            }
        }, { passive: true });

        heroSection.addEventListener('pointerleave', () => {
            heroStage.style.setProperty('--hrx', '0deg');
            heroStage.style.setProperty('--hry', '0deg');
        });
    }

    /* ----------------------------------------------------------------------
       3. Unified 3D Perspective Card Tilt + Specular Glare Sheen
       ---------------------------------------------------------------------- */
    if (canHover && !reducedMotion) {
        const heavyTilt = Array.from(document.querySelectorAll('.impact-card, .project-card, .cert-card, .skill-card'));
        const subtleTilt = Array.from(document.querySelectorAll('.timeline-card, .edu-card, .about-card, .contact-form'));

        function bindTilt(card, maxDeg, liftPx) {
            card.classList.add('card-3d');
            if (!card.querySelector('.card-3d-glare')) {
                const glare = document.createElement('span');
                glare.className = 'card-3d-glare';
                glare.setAttribute('aria-hidden', 'true');
                card.appendChild(glare);
            }

            let frame = null;
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const px = x / rect.width - 0.5;
                const py = y / rect.height - 0.5;
                if (!frame) {
                    frame = requestAnimationFrame(() => {
                        card.style.setProperty('--gx', `${((x / rect.width) * 100).toFixed(1)}%`);
                        card.style.setProperty('--gy', `${((y / rect.height) * 100).toFixed(1)}%`);
                        card.style.transform = `perspective(1000px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg) translate3d(0, -${liftPx}px, 8px)`;
                        card.classList.add('is-tilting');
                        frame = null;
                    });
                }
            }, { passive: true });

            card.addEventListener('pointerleave', () => {
                card.style.transform = '';
                card.classList.remove('is-tilting');
            });
        }

        heavyTilt.forEach((c) => bindTilt(c, 9, 6));
        subtleTilt.forEach((c) => bindTilt(c, 3.2, 3));
    }
});
