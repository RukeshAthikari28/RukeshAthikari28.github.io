document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const body = document.body;
    const header = document.getElementById('site-header');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');
    const toast = document.getElementById('toast');
    const currentYearEl = document.getElementById('current-year');

    if (currentYearEl) {
        currentYearEl.textContent = String(new Date().getFullYear());
    }

    /* ----------------------------------------------------------------------
       Toast Notification
       ---------------------------------------------------------------------- */
    let toastTimer = null;
    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }

    /* ----------------------------------------------------------------------
       Theme Toggle (Dark / Light)
       ---------------------------------------------------------------------- */
    const themeToggle = document.getElementById('theme-toggle');
    function updateThemeLabel(theme) {
        if (!themeToggle) return;
        const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
        themeToggle.setAttribute('aria-label', nextLabel);
        themeToggle.setAttribute('title', nextLabel);
    }

    updateThemeLabel(html.getAttribute('data-theme') || 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const next = current === 'light' ? 'dark' : 'light';
            html.setAttribute('data-theme', next);
            updateThemeLabel(next);
            try {
                localStorage.setItem('portfolio-theme-v2', next);
            } catch (e) { /* ignore storage errors */ }
        });
    }

    /* ----------------------------------------------------------------------
       Mobile Navigation Drawer
       ---------------------------------------------------------------------- */
    const menuToggle = document.getElementById('menu-toggle');
    const navbar = document.getElementById('navbar');
    const navOverlay = document.getElementById('nav-overlay');

    function closeMenu() {
        if (!navbar || !menuToggle) return;
        navbar.classList.remove('active');
        body.classList.remove('menu-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation menu');
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = 'bx bx-menu';
        if (navOverlay) {
            navOverlay.classList.remove('show');
            navOverlay.setAttribute('aria-hidden', 'true');
        }
    }

    function openMenu() {
        if (!navbar || !menuToggle) return;
        navbar.classList.add('active');
        body.classList.add('menu-open');
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Close navigation menu');
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = 'bx bx-x';
        if (navOverlay) {
            navOverlay.classList.add('show');
            navOverlay.setAttribute('aria-hidden', 'false');
        }
    }

    if (menuToggle && navbar) {
        menuToggle.addEventListener('click', () => {
            if (navbar.classList.contains('active')) {
                closeMenu();
            } else {
                openMenu();
            }
        });
        if (navOverlay) navOverlay.addEventListener('click', closeMenu);
        navbar.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });
    }

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    /* ----------------------------------------------------------------------
       Sliding Active Pill Indicator in Desktop Navbar
       ---------------------------------------------------------------------- */
    const navIndicator = document.getElementById('nav-indicator');
    function moveNavIndicator(activeLink) {
        if (!navIndicator || !navbar || !activeLink || window.innerWidth <= 1024) return;
        if (activeLink.classList.contains('nav-link-cta')) {
            navIndicator.classList.remove('ready');
            navbar.classList.remove('has-indicator');
            return;
        }
        const navRect = navbar.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        navIndicator.style.setProperty('--ix', `${linkRect.left - navRect.left}px`);
        navIndicator.style.width = `${linkRect.width}px`;
        navIndicator.classList.add('ready');
        navbar.classList.add('has-indicator');
    }

    requestAnimationFrame(() => {
        const initialActive = navbar ? navbar.querySelector('.nav-link.active') : null;
        if (initialActive) moveNavIndicator(initialActive);
    });
    window.addEventListener('resize', () => {
        const currentActive = navbar ? navbar.querySelector('.nav-link.active') : null;
        if (currentActive) moveNavIndicator(currentActive);
    }, { passive: true });

    /* ----------------------------------------------------------------------
       Scroll Progress, Sticky Header, Back to Top & Scroll-Spy
       ---------------------------------------------------------------------- */
    const navLinks = Array.from(document.querySelectorAll('.navbar .nav-link'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const progressTimelines = Array.from(document.querySelectorAll('[data-progress-timeline]'));
    const heroVisual = document.querySelector('.hero-visual');
    const heroBadges = Array.from(document.querySelectorAll('.hero-visual .floating-badge'));

    let scrollRaf = null;
    function updateScrollEffects() {
        const scrollY = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min((scrollY / maxScroll) * 100, 100) : 0;

        if (scrollProgress) scrollProgress.style.width = `${progress}%`;
        if (header) header.classList.toggle('scrolled', scrollY > 24);
        if (backToTop) backToTop.classList.toggle('show', scrollY > 420);

        // Scroll-linked timeline progress fill
        if (!reducedMotion && progressTimelines.length) {
            const viewportAnchor = window.innerHeight * 0.65;
            progressTimelines.forEach((tl) => {
                const rect = tl.getBoundingClientRect();
                const pct = Math.max(0, Math.min(100, ((viewportAnchor - rect.top) / rect.height) * 100));
                tl.style.setProperty('--tp', `${pct.toFixed(1)}%`);
            });
        }

        // Subtle Hero parallax depth on scroll
        if (!reducedMotion && heroVisual && scrollY < window.innerHeight * 1.15 && window.innerWidth > 1024) {
            const shift = scrollY * 0.08;
            heroVisual.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
            heroBadges.forEach((badge, i) => {
                const depth = (i + 1) * 0.035;
                badge.style.translate = `0 ${(-scrollY * depth).toFixed(1)}px`;
            });
        }
        scrollRaf = null;
    }

    function handleScroll() {
        if (!scrollRaf) {
            scrollRaf = requestAnimationFrame(updateScrollEffects);
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateScrollEffects();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if ('IntersectionObserver' in window && sections.length) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach((link) => {
                        const isMatch = link.getAttribute('href') === `#${id}`;
                        link.classList.toggle('active', isMatch);
                        if (isMatch) moveNavIndicator(link);
                    });
                });
            },
            { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
        );
        sections.forEach((section) => sectionObserver.observe(section));
    }

    /* ----------------------------------------------------------------------
       Scroll Reveal Animation (with subtle stagger for sibling cards)
       ---------------------------------------------------------------------- */
    const staggerContainers = ['.impact-grid', '.skills-grid', '.projects-grid', '.certs-grid', '.timeline', '.edu-timeline', '.contact-cards'];
    staggerContainers.forEach((selector) => {
        const container = document.querySelector(selector);
        if (!container) return;
        Array.from(container.querySelectorAll('.reveal')).forEach((el, idx) => {
            el.style.transitionDelay = `${Math.min(idx * 55, 280)}ms`;
        });
    });

    const revealItems = Array.from(document.querySelectorAll('.reveal'));
    if ('IntersectionObserver' in window && revealItems.length) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const target = entry.target;
                        target.classList.add('visible');
                        observer.unobserve(target);
                        // Clear stagger delay after entrance so hover transitions stay instant
                        setTimeout(() => {
                            target.style.transitionDelay = '';
                        }, 900);
                    }
                });
            },
            { rootMargin: '0px 0px -40px 0px', threshold: 0.06 }
        );
        revealItems.forEach((el) => revealObserver.observe(el));
    } else {
        revealItems.forEach((el) => el.classList.add('visible'));
    }

    /* ----------------------------------------------------------------------
       Animated Impact Metric Counters (runs once when scrolled into view)
       ---------------------------------------------------------------------- */
    const impactValues = Array.from(document.querySelectorAll('.impact-value'));
    if (!reducedMotion && impactValues.length && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    const original = el.textContent.trim();
                    const match = original.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
                    if (!match) {
                        observer.unobserve(el);
                        return;
                    }
                    const [, prefix, numStr, suffix] = match;
                    const target = parseFloat(numStr);
                    const duration = 950;
                    const start = performance.now();

                    function tick(now) {
                        const progress = Math.min((now - start) / duration, 1);
                        const eased = 1 - Math.pow(1 - progress, 3);
                        const value = Math.round(target * eased);
                        el.textContent = `${prefix}${value}${suffix}`;
                        if (progress < 1) {
                            requestAnimationFrame(tick);
                        } else {
                            el.textContent = original;
                        }
                    }

                    requestAnimationFrame(tick);
                    observer.unobserve(el);
                });
            },
            { threshold: 0.4 }
        );
        impactValues.forEach((el) => counterObserver.observe(el));
    }

    /* ----------------------------------------------------------------------
       Floating Ambient Micro-Particles
       ---------------------------------------------------------------------- */
    const particleLayer = document.getElementById('bg-particles');
    if (particleLayer && !reducedMotion) {
        const count = window.innerWidth < 720 ? 10 : 18;
        const frag = document.createDocumentFragment();
        for (let i = 0; i < count; i++) {
            const dot = document.createElement('span');
            dot.className = 'bg-particle';
            const size = (Math.random() * 4 + 3).toFixed(1);
            dot.style.width = `${size}px`;
            dot.style.height = `${size}px`;
            dot.style.left = `${(Math.random() * 96 + 2).toFixed(1)}%`;
            dot.style.top = `${(Math.random() * 94 + 3).toFixed(1)}%`;
            dot.style.setProperty('--dur', `${(Math.random() * 14 + 14).toFixed(1)}s`);
            dot.style.setProperty('--delay', `${(-Math.random() * 10).toFixed(1)}s`);
            dot.style.setProperty('--dx', `${((Math.random() - 0.5) * 70).toFixed(0)}px`);
            dot.style.setProperty('--dy', `${((Math.random() - 0.5) * 80).toFixed(0)}px`);
            frag.appendChild(dot);
        }
        particleLayer.appendChild(frag);
    }

    /* ----------------------------------------------------------------------
       Ambient Cursor Glow, Spotlight Sheen, 3D Card Tilt & Magnetic Pull
       ---------------------------------------------------------------------- */
    if (canHover && !reducedMotion) {
        const cursorGlow = document.getElementById('cursor-glow');
        let glowFrame = null;
        let lastX = 0;
        let lastY = 0;

        document.addEventListener('pointermove', (e) => {
            lastX = e.clientX;
            lastY = e.clientY;
            if (!body.classList.contains('has-pointer')) {
                body.classList.add('has-pointer');
            }
            if (cursorGlow && !glowFrame) {
                glowFrame = requestAnimationFrame(() => {
                    cursorGlow.style.left = `${lastX}px`;
                    cursorGlow.style.top = `${lastY}px`;
                    glowFrame = null;
                });
            }
        }, { passive: true });

        document.addEventListener('pointerleave', () => {
            body.classList.remove('has-pointer');
        });

        const spotlightTargets = document.querySelectorAll(
            '.impact-card, .timeline-card, .skill-card, .project-card, .cert-card, .edu-card, .contact-card, .about-card, .contact-form'
        );
        spotlightTargets.forEach((card) => {
            card.classList.add('spotlight-card');
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--my', `${e.clientY - rect.top}px`);
            }, { passive: true });
        });

        // Subtle tactile 3D tilt on showcase cards
        const tiltCards = document.querySelectorAll('.impact-card, .project-card, .cert-card');
        tiltCards.forEach((card) => {
            card.classList.add('tilt-card');
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-4px)`;
            }, { passive: true });
            card.addEventListener('pointerleave', () => {
                card.style.transform = '';
            });
        });

        // Subtle magnetic pull on primary buttons & social buttons
        const magnetics = document.querySelectorAll('.magnetic, .hero-socials a');
        magnetics.forEach((el) => {
            el.addEventListener('pointermove', (e) => {
                const rect = el.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
                el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            }, { passive: true });
            el.addEventListener('pointerleave', () => {
                el.style.transform = '';
            });
        });
    }

    /* ----------------------------------------------------------------------
       Typed.js Hero Subtitle (with static fallback)
       ---------------------------------------------------------------------- */
    const typedTarget = document.querySelector('.multiple-text');
    if (typedTarget && typeof Typed !== 'undefined') {
        typedTarget.textContent = '';
        new Typed('.multiple-text', {
            strings: [
                'Associate Product Manager',
                'AI Product Manager',
                'Growth & Product Analyst',
                'Product Strategist',
            ],
            typeSpeed: 65,
            backSpeed: 40,
            backDelay: 1400,
            smartBackspace: false,
            contentType: 'null',
            loop: true,
        });
    }

    /* ----------------------------------------------------------------------
       Interactive Category Filters (Skills & Projects)
       ---------------------------------------------------------------------- */
    function setupFilterGroup(groupName, itemSelector) {
        const bar = document.querySelector(`.filter-bar[data-filter-group="${groupName}"]`);
        const items = Array.from(document.querySelectorAll(itemSelector));
        if (!bar || !items.length) return;

        const buttons = Array.from(bar.querySelectorAll('.filter-btn'));
        buttons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;
                buttons.forEach((b) => {
                    const isActive = b === btn;
                    b.classList.toggle('active', isActive);
                    b.setAttribute('aria-selected', String(isActive));
                });

                let visibleIdx = 0;
                items.forEach((item) => {
                    const match = filter === 'all' || item.dataset.category === filter;
                    item.classList.toggle('is-hidden', !match);
                    item.classList.remove('filter-pop');
                    if (match) {
                        item.classList.add('visible');
                        void item.offsetWidth;
                        item.style.animationDelay = `${Math.min(visibleIdx * 45, 220)}ms`;
                        item.classList.add('filter-pop');
                        visibleIdx += 1;
                    }
                });
            });
        });
    }

    setupFilterGroup('skills', '#skills-grid .skill-card');
    setupFilterGroup('projects', '#projects-grid .project-card');

    /* ----------------------------------------------------------------------
       Project Details Modal
       ---------------------------------------------------------------------- */
    const PROJECTS = {
        aibased: {
            title: 'AI RAG-based Medical Chatbot',
            category: 'GenAI & LLMs',
            image: 'https://img.freepik.com/premium-vector/biotechnology-concept-with-medical-representative-doctor-wearing-vr-observing-human-heart-virtual-healthcare-background_1302-36350.jpg?uid=R175320053&ga=GA1.1.2005274387.1732197697&semt=ais_hybrid',
            alt: 'AI RAG-based Medical Chatbot illustration',
            tags: ['Python', 'LangChain', 'FastAPI', 'Transformers', 'Embeddings', 'Generative AI', 'MongoDB', 'Vector Search', 'Prompt Engineering'],
            description: 'Developed an AI-powered medical chatbot using Retrieval-Augmented Generation (RAG), integrating LLMs, FAISS, and LangChain to enhance information retrieval from authoritative medical sources. Utilized NLP and Transformer-based models to process complex medical queries, improving response accuracy by 30% through semantic search and document chunking for a better user experience.',
            repo: 'https://github.com/RukeshAthikari28/AI_RAG_ChatBot',
        },
        sentiment: {
            title: 'Sentiment Analysis on Movie Review System',
            category: 'NLP',
            image: 'https://img.freepik.com/free-vector/emoji-satisfaction-meter-small_78370-2020.jpg?semt=ais_hybrid',
            alt: 'Sentiment Analysis satisfaction meter illustration',
            tags: ['NLP', 'NLTK', 'scikit-learn', 'CountVectorizer', 'Pandas', 'Matplotlib', 'Flask', 'TF-IDF'],
            description: 'Designed an advanced sentiment analysis model using NLP to classify 50,000+ movie reviews with 90% accuracy, improving sentiment classification by 25% over baseline models and addressing limitations of standard approaches. Analyzed historical data to uncover sentiment trends, reducing misclassification rates by 20% and delivering a real-time analysis tool for audience insights.',
            repo: 'https://github.com/RukeshAthikari28/Sentiment_Analysis_project',
        },
        student: {
            title: 'Student Performance Prediction',
            category: 'Predictive ML',
            image: 'certificate_pictures/student.jpg',
            alt: 'Student performance prediction visual',
            tags: ['Pandas', 'NumPy', 'scikit-learn', 'Matplotlib', 'XGBoost', 'Flask', 'Data Modeling'],
            description: 'Developed a predictive analytics model to assess student performance using machine learning techniques, identifying key factors influencing academic success. Utilized data preprocessing, feature engineering, and regression/classification models, achieving more than 90% accuracy in predicting student outcomes and providing actionable insights to educators.',
            repo: 'https://github.com/RukeshAthikari28/student_performance_project',
        },
        house: {
            title: 'House Price Prediction',
            category: 'Predictive ML',
            image: 'https://img.freepik.com/free-photo/house-model-compass-plan-background-real-estate-concept_1423-179.jpg?uid=R175320053&ga=GA1.1.2005274387.1732197697&semt=ais_hybrid',
            alt: 'House model on real estate blueprint',
            tags: ['Data Preprocessing', 'Feature Engineering', 'EDA', 'Pandas', 'Regression Models', 'scikit-learn'],
            description: 'Built a machine learning model to predict house prices using structured data and advanced regression techniques, improving accuracy by more than 85% over baseline models. Integrated feature selection, preprocessing, and ensemble learning (Random Forest, XGBoost) in an end-to-end automated pipeline for real estate pricing.',
            repo: 'https://github.com/RukeshAthikari28/House_Price_prediction',
        },
        pdfs: {
            title: 'PDF Comparison Tool',
            category: 'GenAI & LLMs',
            image: 'https://www.pdfgear.com/pdf-editor-reader/img/how-to-compare-two-pdf-files-1.png',
            alt: 'PDF comparison tool preview',
            tags: ['LLMs', 'Prompt Engineering', 'PDF Processing', 'Streamlit', 'Docker', 'FAISS', 'Git'],
            description: 'Developed a user-friendly web application using Streamlit that enables users to upload and compare two PDF documents. Implemented text extraction using PyMuPDF and designed a custom comparison engine with difflib to detect and highlight changes. Containerized with Docker for consistent, reproducible deployment across environments.',
            repo: 'https://github.com/RukeshAthikari28/Pdf_comparison_tool',
        },
    };

    const projectModal = document.getElementById('project-modal');
    const modalImg = document.getElementById('modal-project-img');
    const modalCategory = document.getElementById('modal-project-category');
    const modalTitle = document.getElementById('modal-project-title');
    const modalTags = document.getElementById('modal-project-tags');
    const modalDesc = document.getElementById('modal-project-desc');
    const modalLink = document.getElementById('modal-project-link');
    const modalClose = document.getElementById('project-modal-close');
    const modalDone = document.getElementById('project-modal-done');
    let lastFocusedTrigger = null;

    function openProjectModal(projectId, trigger) {
        const data = PROJECTS[projectId];
        if (!data || !projectModal) return;

        lastFocusedTrigger = trigger || document.activeElement;
        modalImg.src = data.image;
        modalImg.alt = data.alt;
        modalCategory.textContent = data.category;
        modalTitle.textContent = data.title;
        modalDesc.textContent = data.description;
        modalLink.href = data.repo;

        modalTags.innerHTML = '';
        data.tags.forEach((tag) => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = tag;
            modalTags.appendChild(span);
        });

        projectModal.hidden = false;
        body.classList.add('modal-open');
        if (modalClose) modalClose.focus();
    }

    function closeProjectModal() {
        if (!projectModal || projectModal.hidden) return;
        projectModal.hidden = true;
        body.classList.remove('modal-open');
        if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
            lastFocusedTrigger.focus();
        }
    }

    document.querySelectorAll('.open-project-modal').forEach((btn) => {
        btn.addEventListener('click', () => openProjectModal(btn.dataset.project, btn));
    });

    document.querySelectorAll('.project-card .project-media').forEach((media) => {
        media.style.cursor = 'pointer';
        media.addEventListener('click', () => {
            const card = media.closest('.project-card');
            if (card) openProjectModal(card.dataset.projectId, card.querySelector('.open-project-modal'));
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeProjectModal);
    if (modalDone) modalDone.addEventListener('click', closeProjectModal);
    if (projectModal) {
        projectModal.addEventListener('click', (e) => {
            if (e.target === projectModal) closeProjectModal();
        });
    }

    /* ----------------------------------------------------------------------
       Certificate Lightbox
       ---------------------------------------------------------------------- */
    const CERTIFICATES = [
        {
            src: 'certificate_pictures/product.png',
            alt: 'AI for Product Management badge from Google Cloud, Pendo, and Mind the Product',
            title: 'AI for Product Management',
            issuer: 'Google Cloud × Pendo × Mind the Product',
        },
        {
            src: 'certificate_pictures/ibm.png',
            alt: 'IBM SkillsBuild Summer Internship Certificate in Data Analytics',
            title: 'IBM SkillsBuild Internship — Data Analytics',
            issuer: 'CSRBOX Foundation × IBM SkillsBuild · Jun 24 – Aug 5, 2024',
        },
        {
            src: 'certificate_pictures/ml.png',
            alt: 'LinkedIn Learning Certificate: Explore a Career in Machine Learning Engineering',
            title: 'Explore a Career in Machine Learning Engineering',
            issuer: 'LinkedIn Learning · Jan 2024 · 11h 50m',
        },
        {
            src: 'certificate_pictures/database.png',
            alt: 'LinkedIn Learning Certificate: Explore a Career in Database Development',
            title: 'Explore a Career in Database Development',
            issuer: 'LinkedIn Learning · Jan 2024 · 7h 2m',
        },
    ];

    const certLightbox = document.getElementById('cert-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxIssuer = document.getElementById('lightbox-issuer');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    let currentCertIndex = 0;
    let lastCertTrigger = null;

    function renderCertificate(index) {
        const cert = CERTIFICATES[index];
        if (!cert) return;
        lightboxImg.src = cert.src;
        lightboxImg.alt = cert.alt;
        lightboxTitle.textContent = cert.title;
        lightboxIssuer.textContent = cert.issuer;
    }

    function openLightbox(index, trigger) {
        if (!certLightbox) return;
        currentCertIndex = index;
        lastCertTrigger = trigger || document.activeElement;
        renderCertificate(currentCertIndex);
        certLightbox.hidden = false;
        body.classList.add('modal-open');
        if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
        if (!certLightbox || certLightbox.hidden) return;
        certLightbox.hidden = true;
        body.classList.remove('modal-open');
        if (lastCertTrigger && typeof lastCertTrigger.focus === 'function') {
            lastCertTrigger.focus();
        }
    }

    function stepLightbox(delta) {
        currentCertIndex = (currentCertIndex + delta + CERTIFICATES.length) % CERTIFICATES.length;
        renderCertificate(currentCertIndex);
    }

    document.querySelectorAll('.cert-card').forEach((card) => {
        card.addEventListener('click', () => {
            openLightbox(Number(card.dataset.certIndex) || 0, card);
        });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));
    if (certLightbox) {
        certLightbox.addEventListener('click', (e) => {
            if (e.target === certLightbox) closeLightbox();
        });
    }

    /* Global Keyboard Handling */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (projectModal && !projectModal.hidden) closeProjectModal();
            else if (certLightbox && !certLightbox.hidden) closeLightbox();
            else if (navbar && navbar.classList.contains('active')) closeMenu();
        } else if (certLightbox && !certLightbox.hidden) {
            if (e.key === 'ArrowLeft') stepLightbox(-1);
            if (e.key === 'ArrowRight') stepLightbox(1);
        }
    });

    /* ----------------------------------------------------------------------
       Copy Email Button
       ---------------------------------------------------------------------- */
    const copyEmailBtn = document.getElementById('copy-email-btn');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
            const text = copyEmailBtn.dataset.copy || 'rukeshathikari@gmail.com';
            try {
                await navigator.clipboard.writeText(text);
                const icon = copyEmailBtn.querySelector('i');
                copyEmailBtn.classList.add('copied');
                if (icon) icon.className = 'bx bx-check';
                showToast('Email copied to clipboard');
                setTimeout(() => {
                    copyEmailBtn.classList.remove('copied');
                    if (icon) icon.className = 'bx bx-copy';
                }, 1800);
            } catch (e) {
                showToast(text);
            }
        });
    }

    /* ----------------------------------------------------------------------
       Contact Form (opens mailto draft cleanly on static hosting)
       ---------------------------------------------------------------------- */
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('sender-name').value.trim();
            const email = document.getElementById('sender-email').value.trim();
            const message = document.getElementById('sender-message').value.trim();

            if (!name || !email || !message) {
                showToast('Please fill in all fields.');
                return;
            }

            const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
            const bodyText = encodeURIComponent(`Hi Rukesh,\n\n${message}\n\n— ${name}\n(${email})`);
            window.location.href = `mailto:rukeshathikari@gmail.com?subject=${subject}&body=${bodyText}`;
            showToast('Opening your email client...');
            contactForm.reset();
        });
    }
});
