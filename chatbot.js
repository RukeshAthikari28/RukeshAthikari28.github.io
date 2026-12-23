/* ==========================================================================
   Rukesh AI — Multi-Turn AI Portfolio Assistant
   --------------------------------------------------------------------------
   Paste your deployed Cloudflare Worker URL into CHAT_API_URL below to enable
   live LLM replies (Groq Llama 3.3 70B / Gemini 2.5 Flash) with NO exposed
   API keys on GitHub Pages. See worker/DEPLOY.md for the 3-minute setup.

   When CHAT_API_URL is empty (or unreachable), Rukesh AI automatically falls
   back to the grounded local portfolio engine so the widget always works.
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const CHAT_API_URL = ''; // e.g. 'https://rukesh-ai-proxy.<subdomain>.workers.dev'

    const fab = document.getElementById('chatbot-fab');
    const teaser = document.getElementById('chatbot-teaser');
    const teaserText = document.getElementById('chatbot-teaser-text');
    const panel = document.getElementById('chatbot-panel');
    const closeBtn = document.getElementById('chatbot-close');
    const clearBtn = document.getElementById('chatbot-clear');
    const messagesEl = document.getElementById('chatbot-messages');
    const suggestionsEl = document.getElementById('chatbot-suggestions');
    const subtitleEl = document.querySelector('.chatbot-subtitle');
    const form = document.getElementById('chatbot-form');
    const input = document.getElementById('chatbot-input');
    const sendBtn = document.getElementById('chatbot-send');

    if (!fab || !panel || !messagesEl || !form || !input) return;

    const RESUME_URL = 'https://drive.google.com/file/d/1wZNFpk20xWuy_Gdbpx14wr2NpHGWazDW/view?usp=sharing';
    const LINKEDIN_URL = 'https://www.linkedin.com/in/rukeshathikari28/';
    const GITHUB_URL = 'https://github.com/RukeshAthikari28';
    const EMAIL = 'rukeshathikari@gmail.com';
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLiveConfigured = Boolean(CHAT_API_URL && CHAT_API_URL.trim().startsWith('http'));

    if (subtitleEl) {
        subtitleEl.textContent = isLiveConfigured
            ? "Live AI twin · Ask me anything"
            : "Rukesh's AI twin · Instant answers";
    }

    /* Rotating Creative Teaser Prompts Above "Ask Rukki" Launcher */
    const TEASER_PROMPTS = [
        'Ask me about Teradata ✨',
        'Why hire Rukesh for AI PM?',
        'See my AI & RAG projects →',
        'Need a quick resume summary?',
    ];
    let teaserIdx = 0;
    let teaserTimer = null;
    if (teaser && teaserText && !reducedMotion) {
        teaserTimer = setInterval(() => {
            if (!panel.hidden || teaser.classList.contains('is-hidden')) return;
            teaserText.classList.add('is-fading');
            setTimeout(() => {
                teaserIdx = (teaserIdx + 1) % TEASER_PROMPTS.length;
                teaserText.textContent = TEASER_PROMPTS[teaserIdx];
                teaserText.classList.remove('is-fading');
            }, 260);
        }, 4200);
    }

    /* Multi-turn conversation history sent to the live LLM backend */
    let conversationHistory = [];

    const DEFAULT_SUGGESTIONS = [
        'Tell me about Teradata',
        'Why hire Rukesh for AI PM?',
        'Show AI projects',
        'Draft an email to Rukesh',
        'Key impact metrics',
    ];

    /* Grounded Local Fallback Knowledge Base */
    const INTENTS = [
        {
            id: 'greeting',
            keywords: ['hi', 'hello', 'hey', 'hii', 'yo', 'hola', 'good morning', 'good afternoon', 'good evening', 'namaste'],
            exactBonus: true,
            reply: "Hi! I'm Rukki — Rukesh Athikari's AI twin.\n\nHe's an Associate Product Manager (AI Analytics) at Teradata in Bengaluru. Ask me about his Teradata role, Wingify & Kimaru.ai work, AI projects, skills, certifications, education, or contact details!",
            actions: [
                { label: 'Experience', href: '#experience' },
                { label: 'Projects', href: '#projects' },
                { label: 'View Resume', href: RESUME_URL, external: true },
            ],
            next: ['Tell me about Teradata', 'Key impact metrics', 'Show AI projects'],
        },
        {
            id: 'teradata',
            keywords: ['teradata', 'tera analyze', 'wisdom', 'wisdom ai', 'current role', 'current job', 'present', 'okta', 'entra', 'byoh', 'air-gapped', 'airgapped', 'agentic bi', 'multi-cloud', 'multi cloud', 'bengaluru', 'bangalore', 'full time', 'full-time', 'ai studio'],
            weight: 3,
            reply: "Rukesh is an Associate Product Manager (AI Analytics) at Teradata in Bengaluru (June 2026 – Present).\n\nHighlights:\n• Led multi-cloud delivery for Tera Analyze (Wisdom AI), shipping AI Studio releases across AWS, Azure, and GCP within 4 months (non-air-gapped), while advancing air-gapped & BYOH capabilities.\n• Drove automated group-to-domain mapping across Okta and Microsoft Entra ID for group-based enterprise provisioning.\n• Coordinated 5+ cross-functional teams (Product, Engineering, SRE, Billing, Sales) for Agentic BI GTM readiness, seller playbooks, and pre-prod demo environments.",
            actions: [
                { label: 'Jump to Experience', href: '#experience' },
                { label: 'Connect on LinkedIn', href: LINKEDIN_URL, external: true },
            ],
            next: ['Wingify experience', 'Kimaru.ai experience', 'Key impact metrics'],
        },
        {
            id: 'wingify',
            keywords: ['wingify', 'vwo', 'cro', 'unlock vwo', 'dead click', 'dead-click', 'funnel', 'demo-to-paid', 'apps script', 'onboarding', 'starter'],
            weight: 3,
            reply: "At Wingify (VWO) as a Product Intern (Sept 2025 – May 2026), Rukesh focused on growth, CRO, and analytics:\n\n• Reduced Product Selection drop-off by ~12% by diagnosing dead-click behavior and redesigning the \"Unlock VWO\" flow.\n• Improved demo-to-meeting conversions across SMB, Mid-Market, and Enterprise segments.\n• Automated 7+ weekly/monthly funnel reports via Google Apps Script, saving ~15 hours/week.\n• Increased demo-to-paid conversion by 5% through acquisition and onboarding funnel optimization.",
            actions: [{ label: 'Jump to Experience', href: '#experience' }],
            next: ['Tell me about Teradata', 'Kimaru.ai experience', 'Key impact metrics'],
        },
        {
            id: 'kimaru',
            keywords: ['kimaru', 'dynamic pricing', 'sagemaker', 'supply chain', 'pricing', 'ai engineer'],
            weight: 3,
            reply: "At Kimaru.ai as an AI Engineer Intern (Mar 2025 – Jul 2025), Rukesh bridged product and ML execution:\n\n• Built AI-based dynamic pricing models with cross-functional teams.\n• Owned PRDs, sprint planning, and collaborated with engineering on AWS SageMaker deployments.\n• Improved real-time pricing accuracy by 10% through experimentation and stakeholder alignment.",
            actions: [{ label: 'Jump to Experience', href: '#experience' }],
            next: ['Tell me about Teradata', 'Wingify experience', 'Show AI projects'],
        },
        {
            id: 'fit',
            keywords: ['why hire', 'hire rukesh', 'good fit', 'strengths', 'stand out', 'unique'],
            weight: 3,
            reply: "Rukesh brings a rare combination of enterprise AI delivery, growth analytics, and hands-on engineering fluency:\n\n• Ships complex multi-cloud AI products — Tera Analyze (Wisdom AI) across AWS, Azure, and GCP in 4 months at Teradata.\n• Proven growth & CRO instincts — ~12% drop-off cut, +5% demo-to-paid lift, and ~15 hrs/week saved at Wingify.\n• Bridges business & engineering effortlessly — builds RAG systems, speaks SQL/Python/AWS SageMaker, and aligns 5+ cross-functional teams.",
            actions: [
                { label: 'View Resume', href: RESUME_URL, external: true },
                { label: 'Copy Email', copy: EMAIL },
            ],
            next: ['Tell me about Teradata', 'Key impact metrics', 'Show AI projects'],
        },
        {
            id: 'draft_email',
            keywords: ['draft an email', 'write an email', 'cold email', 'outreach', 'reach out email'],
            weight: 3,
            reply: `Here's a quick outreach draft:\n\nSubject: Connecting re: AI Product / Agentic BI\n\nHi Rukesh,\nI came across your work leading multi-cloud releases for Tera Analyze (Wisdom AI) at Teradata and your growth/CRO impact at Wingify. I'd love to connect and chat about AI product management!\n\nBest,\n[Your Name]`,
            actions: [
                { label: 'Copy Email', copy: EMAIL },
                { label: 'Contact Section', href: '#contact' },
            ],
            next: ['Tell me about Teradata', 'Show AI projects', 'How to contact Rukesh?'],
        },
        {
            id: 'experience',
            keywords: ['experience', 'work', 'career', 'history', 'roles', 'jobs', 'intern', 'internship', 'companies', 'background', 'resume', 'cv', 'sales', 'marketing'],
            weight: 2,
            reply: "Rukesh's career timeline:\n\n1. Teradata — Associate Product Manager (AI Analytics) · June 2026 – Present (Bengaluru)\n2. Wingify (VWO) — Product Intern · Sept 2025 – May 2026\n3. Kimaru.ai — AI Engineer Intern · Mar 2025 – Jul 2025\n4. Product Intern (0-to-1 MVPs, +20% faster delivery, 100% on-time launches) · Oct 2024 – Jan 2025\n5. Sales & Marketing · Sep 2023 – Dec 2023",
            actions: [
                { label: 'View Experience', href: '#experience' },
                { label: 'Open Resume', href: RESUME_URL, external: true },
            ],
            next: ['Tell me about Teradata', 'Wingify experience', 'Kimaru.ai experience'],
        },
        {
            id: 'metrics',
            keywords: ['metrics', 'impact', 'numbers', 'results', 'achievements', 'stats', 'outcomes', 'wins', 'kpi'],
            weight: 3,
            reply: "Top verified impact numbers across Rukesh's work:\n\n• 3 clouds in 4 months — Tera Analyze (Wisdom AI) across AWS, Azure, & GCP at Teradata\n• 2 IdPs — Automated Okta & Entra ID provisioning\n• 5+ teams — Cross-functional Agentic BI GTM coordination\n• ~12% — Drop-off reduction at Wingify\n• +5% — Demo-to-paid conversion lift at Wingify\n• ~15 hrs/week — Saved via automated funnel reporting\n• +20% — Faster MVP roadmap delivery (100% on-time launches)\n• +10% — Dynamic pricing accuracy gain at Kimaru.ai\n• +30% — Accuracy boost on his RAG Medical Chatbot",
            actions: [{ label: 'See About & Metrics', href: '#about' }],
            next: ['Tell me about Teradata', 'Show AI projects', 'How to contact Rukesh?'],
        },
        {
            id: 'rag',
            keywords: ['rag', 'medical', 'chatbot', 'faiss', 'langchain', 'healthcare'],
            weight: 3,
            reply: "AI RAG-based Medical Chatbot:\n\nAn AI-powered medical chatbot built with Retrieval-Augmented Generation (RAG), LLMs, FAISS, and LangChain. Improved response accuracy by 30% using semantic search and document chunking.\n\nStack: Python, LangChain, FastAPI, Transformers, Embeddings, MongoDB, Vector Search.",
            actions: [
                { label: 'View Code on GitHub', href: 'https://github.com/RukeshAthikari28/AI_RAG_ChatBot', external: true },
                { label: 'All Projects', href: '#projects' },
            ],
            next: ['Show AI projects', 'PDF comparison tool', 'Product & AI skills'],
        },
        {
            id: 'pdf',
            keywords: ['pdf', 'comparison', 'compare', 'pymupdf', 'difflib', 'streamlit', 'docker'],
            weight: 3,
            reply: "PDF Comparison Tool:\n\nA Dockerized Streamlit web app enabling users to upload and compare two PDFs side-by-side. Uses PyMuPDF for extraction and a custom difflib engine to detect and highlight differences.",
            actions: [
                { label: 'View Code on GitHub', href: 'https://github.com/RukeshAthikari28/Pdf_comparison_tool', external: true },
                { label: 'All Projects', href: '#projects' },
            ],
            next: ['RAG medical chatbot', 'Sentiment analysis project', 'Product & AI skills'],
        },
        {
            id: 'sentiment',
            keywords: ['sentiment', 'movie', 'nlp', 'nltk', 'tf-idf', 'reviews'],
            weight: 3,
            reply: "Sentiment Analysis on Movie Reviews:\n\nNLP classification system trained on 50,000+ movie reviews with 90% accuracy — 25% over baseline and 20% fewer misclassifications.\n\nStack: NLP, NLTK, scikit-learn, CountVectorizer, TF-IDF, Pandas, Flask.",
            actions: [
                { label: 'View Code on GitHub', href: 'https://github.com/RukeshAthikari28/Sentiment_Analysis_project', external: true },
                { label: 'All Projects', href: '#projects' },
            ],
            next: ['Show AI projects', 'House price prediction', 'Product & AI skills'],
        },
        {
            id: 'projects',
            keywords: ['project', 'projects', 'build', 'built', 'portfolio', 'github', 'code', 'demo', 'case study', 'student', 'house', 'ml project'],
            weight: 2,
            reply: "Rukesh's 5 featured AI & ML projects:\n\n1. AI RAG-based Medical Chatbot — +30% response accuracy (LLMs, LangChain, FAISS)\n2. PDF Comparison Tool — Streamlit + PyMuPDF + Docker\n3. Sentiment Analysis on Movie Reviews — 90% accuracy across 50k+ reviews\n4. Student Performance Prediction — 90%+ accuracy (XGBoost, scikit-learn)\n5. House Price Prediction — 85%+ over baseline (Random Forest, XGBoost)\n\nClick any card in Projects to view details or jump straight to GitHub!",
            actions: [
                { label: 'Explore Projects', href: '#projects' },
                { label: 'GitHub Profile', href: GITHUB_URL, external: true },
            ],
            next: ['RAG medical chatbot', 'PDF comparison tool', 'Sentiment analysis project'],
        },
        {
            id: 'skills',
            keywords: ['skill', 'skills', 'tech', 'stack', 'tools', 'python', 'sql', 'aws', 'cloud', 'azure', 'gcp', 'tableau', 'excel', 'fastapi', 'docker', 'llm', 'genai', 'product management', 'analytics', 'langgraph'],
            weight: 2,
            reply: "Rukesh blends Product Management with hands-on AI & cloud fluency:\n\n• Product Management: Strategy, PRDs & User Stories, Roadmap Prioritization, Stakeholder Mgmt, GTM, User Research, Agile & Scrum\n• Growth & CRO: Funnel Optimization, CRO, Product Analytics, Behaviour Analysis, Report Automation\n• Data Analytics: Pandas, NumPy, Matplotlib, Seaborn, Tableau, Excel\n• Generative AI & ML: Python, LangChain, LangGraph, Hugging Face, Groq, TensorFlow, scikit-learn, Streamlit\n• Cloud, APIs & DBs: AWS (SageMaker, Lambda, EC2, S3, RDS, Fargate), Docker, FastAPI, Flask, MySQL, PostgreSQL, MongoDB",
            actions: [{ label: 'Filter Skills', href: '#skills' }],
            next: ['Certifications', 'Show AI projects', 'Tell me about Teradata'],
        },
        {
            id: 'certifications',
            keywords: ['cert', 'certification', 'certifications', 'certificate', 'certificates', 'course', 'badge', 'google cloud', 'pendo', 'ibm', 'csrbox', 'linkedin learning'],
            weight: 2,
            reply: "Rukesh holds 4 verified certifications:\n\n1. AI for Product Management — Google Cloud × Pendo × Mind the Product\n2. IBM SkillsBuild Summer Internship (Data Analytics) — CSRBOX × IBM (Jun–Aug 2024)\n3. Explore a Career in Machine Learning Engineering — LinkedIn Learning (11h 50m)\n4. Explore a Career in Database Development — LinkedIn Learning (7h 2m)",
            actions: [{ label: 'View Certifications', href: '#certificates' }],
            next: ['Education', 'Product & AI skills', 'Tell me about Teradata'],
        },
        {
            id: 'education',
            keywords: ['education', 'college', 'university', 'degree', 'btech', 'b.tech', 'vit', 'vit-ap', 'school', 'narayana', 'zphs', 'study', 'studied', 'graduate', 'graduated'],
            weight: 2,
            reply: "Rukesh's academic background:\n\n• VIT-AP University — B.Tech (2022 – 2026)\n• Narayana Junior College — Intermediate (2019 – 2021)\n• ZPHS School — 10th Standard (2018 – 2019)",
            actions: [{ label: 'Jump to Education', href: '#education' }],
            next: ['Certifications', 'Tell me about Teradata', 'How to contact Rukesh?'],
        },
        {
            id: 'contact',
            keywords: ['contact', 'reach', 'email', 'mail', 'phone', 'call', 'number', 'linkedin', 'hire', 'connect', 'message', 'location', 'where'],
            weight: 2,
            reply: `You can reach Rukesh directly:\n\n• Email: ${EMAIL}\n• Phone: +91 8328658441\n• Location: Bengaluru, India\n• LinkedIn: in/rukeshathikari28\n• GitHub: @RukeshAthikari28`,
            actions: [
                { label: 'Copy Email', copy: EMAIL },
                { label: 'LinkedIn', href: LINKEDIN_URL, external: true },
                { label: 'Contact Section', href: '#contact' },
            ],
            next: ['View Resume', 'Tell me about Teradata', 'Show AI projects'],
        },
        {
            id: 'resume',
            keywords: ['resume', 'cv', 'pdf resume', 'download resume'],
            weight: 3,
            reply: "You can view or download Rukesh's latest resume directly on Google Drive below.",
            actions: [
                { label: 'Open Resume', href: RESUME_URL, external: true },
                { label: 'Copy Email', copy: EMAIL },
            ],
            next: ['Tell me about Teradata', 'Key impact metrics', 'How to contact Rukesh?'],
        },
        {
            id: 'who',
            keywords: ['who', 'about rukesh', 'about him', 'introduce', 'bio', 'summary', 'tell me about rukesh', 'rukesh'],
            weight: 1,
            reply: "Rukesh Athikari is an Associate Product Manager (AI Analytics) at Teradata in Bengaluru. He combines product strategy, growth/CRO analytics, and hands-on AI & cloud fluency to ship measurable enterprise and consumer products — from Tera Analyze (Wisdom AI) across AWS/Azure/GCP to funnel optimization at Wingify (VWO) and dynamic pricing at Kimaru.ai.",
            actions: [
                { label: 'Read About', href: '#about' },
                { label: 'View Resume', href: RESUME_URL, external: true },
            ],
            next: ['Tell me about Teradata', 'Key impact metrics', 'Show AI projects'],
        },
    ];

    function matchIntent(rawQuery) {
        const q = rawQuery.toLowerCase().trim();
        if (!q) return null;

        let bestIntent = null;
        let bestScore = 0;

        INTENTS.forEach((intent) => {
            let score = 0;
            const w = intent.weight || 1;
            intent.keywords.forEach((kw) => {
                if (intent.exactBonus && q === kw) {
                    score += 5;
                } else if (q.includes(kw)) {
                    score += w + (kw.includes(' ') ? 1.5 : 0);
                }
            });
            if (score > bestScore) {
                bestScore = score;
                bestIntent = intent;
            }
        });

        if (bestIntent && bestScore > 0) return bestIntent;

        return {
            reply: "Right now I'm running in instant portfolio mode, so I can answer anything about Rukesh's Teradata APM role, Wingify & Kimaru.ai work, AI projects, skills, certifications, education, resume, or contact info!\n\n(To enable open-ended live LLM replies on GitHub Pages, connect the free Cloudflare Worker in worker/DEPLOY.md.)",
            actions: [
                { label: 'Experience', href: '#experience' },
                { label: 'Projects', href: '#projects' },
                { label: 'Contact', href: '#contact' },
            ],
            next: DEFAULT_SUGGESTIONS.slice(0, 3),
        };
    }

    /* Infer helpful contextual action buttons for live LLM replies */
    function inferActions(query, replyText) {
        const combined = `${query} ${replyText}`.toLowerCase();
        const actions = [];
        if (combined.includes('rag') && combined.includes('chatbot')) {
            actions.push({ label: 'RAG Repo', href: 'https://github.com/RukeshAthikari28/AI_RAG_ChatBot', external: true });
        } else if (combined.includes('pdf') && combined.includes('compar')) {
            actions.push({ label: 'PDF Tool Repo', href: 'https://github.com/RukeshAthikari28/Pdf_comparison_tool', external: true });
        } else if (combined.includes('sentiment')) {
            actions.push({ label: 'Sentiment Repo', href: 'https://github.com/RukeshAthikari28/Sentiment_Analysis_project', external: true });
        }
        if (combined.includes('resume') || combined.includes('cv')) {
            actions.push({ label: 'View Resume', href: RESUME_URL, external: true });
        }
        if (combined.includes('email') || combined.includes('contact') || combined.includes('reach out')) {
            actions.push({ label: 'Copy Email', copy: EMAIL });
        }
        if (combined.includes('linkedin')) {
            actions.push({ label: 'LinkedIn', href: LINKEDIN_URL, external: true });
        }
        if (combined.includes('teradata') || combined.includes('wingify') || combined.includes('kimaru')) {
            actions.push({ label: 'Experience', href: '#experience' });
        }
        return actions.slice(0, 3);
    }

    async function fetchLiveReply(history) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 14000);
        try {
            const res = await fetch(CHAT_API_URL.trim(), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: history }),
                signal: controller.signal,
            });
            clearTimeout(timer);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
                throw new Error('Empty reply');
            }
            return data.reply.trim();
        } catch (err) {
            clearTimeout(timer);
            throw err;
        }
    }

    function scrollBottom() {
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function renderSuggestions(list) {
        if (!suggestionsEl) return;
        suggestionsEl.innerHTML = '';
        (list || DEFAULT_SUGGESTIONS).forEach((text) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chat-chip';
            btn.textContent = text;
            btn.addEventListener('click', () => handleUserMessage(text));
            suggestionsEl.appendChild(btn);
        });
    }

    function buildActions(actions) {
        if (!actions || !actions.length) return null;
        const wrap = document.createElement('div');
        wrap.className = 'chat-actions';
        actions.forEach((act) => {
            if (act.copy) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'chat-action-btn';
                btn.innerHTML = `<i class="bx bx-copy" aria-hidden="true"></i><span>${act.label}</span>`;
                btn.addEventListener('click', async () => {
                    try {
                        await navigator.clipboard.writeText(act.copy);
                        btn.innerHTML = `<i class="bx bx-check" aria-hidden="true"></i><span>Copied!</span>`;
                        const toast = document.getElementById('toast');
                        if (toast) {
                            toast.textContent = 'Email copied to clipboard';
                            toast.classList.add('show');
                            setTimeout(() => toast.classList.remove('show'), 2400);
                        }
                    } catch (e) { /* ignore clipboard errors */ }
                });
                wrap.appendChild(btn);
            } else {
                const link = document.createElement('a');
                link.className = 'chat-action-btn';
                link.href = act.href;
                if (act.external) {
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.innerHTML = `<span>${act.label}</span><i class="bx bx-link-external" aria-hidden="true"></i>`;
                } else {
                    link.innerHTML = `<span>${act.label}</span><i class="bx bx-right-arrow-alt" aria-hidden="true"></i>`;
                    link.addEventListener('click', () => {
                        if (window.innerWidth <= 480) closeChat();
                    });
                }
                wrap.appendChild(link);
            }
        });
        return wrap;
    }

    function appendUserBubble(text) {
        const msg = document.createElement('div');
        msg.className = 'chat-msg chat-msg-user';
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';
        bubble.textContent = text;
        msg.appendChild(bubble);
        messagesEl.appendChild(msg);
        scrollBottom();
    }

    function createTypingBubble() {
        const msg = document.createElement('div');
        msg.className = 'chat-msg chat-msg-bot';
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble chat-typing';
        bubble.innerHTML = '<span></span><span></span><span></span>';
        msg.appendChild(bubble);
        messagesEl.appendChild(msg);
        scrollBottom();
        return { msg, bubble };
    }

    function revealText(msg, bubble, data, instant) {
        bubble.className = 'chat-bubble';
        if (instant || reducedMotion) {
            bubble.textContent = data.reply;
            const actionsEl = buildActions(data.actions);
            if (actionsEl) msg.appendChild(actionsEl);
            renderSuggestions(data.next || DEFAULT_SUGGESTIONS);
            scrollBottom();
            isBusy = false;
            sendBtn.disabled = false;
            return;
        }

        bubble.textContent = '';
        const tokens = data.reply.split(/(\s+)/);
        let idx = 0;

        function step() {
            if (idx < tokens.length) {
                const chunk = tokens.slice(idx, idx + 3).join('');
                bubble.textContent += chunk;
                idx += 3;
                scrollBottom();
                setTimeout(step, 20);
            } else {
                const actionsEl = buildActions(data.actions);
                if (actionsEl) msg.appendChild(actionsEl);
                renderSuggestions(data.next || DEFAULT_SUGGESTIONS);
                scrollBottom();
                isBusy = false;
                sendBtn.disabled = false;
            }
        }
        step();
    }

    let isBusy = false;

    async function handleUserMessage(text) {
        const clean = text.trim();
        if (!clean || isBusy) return;

        isBusy = true;
        sendBtn.disabled = true;
        appendUserBubble(clean);
        input.value = '';
        conversationHistory.push({ role: 'user', content: clean });

        const { msg, bubble } = createTypingBubble();

        if (isLiveConfigured) {
            try {
                const replyText = await fetchLiveReply(conversationHistory.slice(-12));
                conversationHistory.push({ role: 'assistant', content: replyText });
                revealText(msg, bubble, {
                    reply: replyText,
                    actions: inferActions(clean, replyText),
                    next: DEFAULT_SUGGESTIONS,
                }, false);
                return;
            } catch (err) {
                // Gracefully fall back to local grounded engine if proxy fails
                if (subtitleEl) subtitleEl.textContent = "Rukesh's AI twin · Instant mode";
            }
        }

        setTimeout(() => {
            const match = matchIntent(clean);
            conversationHistory.push({ role: 'assistant', content: match.reply });
            revealText(msg, bubble, match, false);
        }, 380);
    }

    function resetChat() {
        messagesEl.innerHTML = '';
        conversationHistory = [];
        isBusy = false;
        sendBtn.disabled = false;
        const msg = document.createElement('div');
        msg.className = 'chat-msg chat-msg-bot';
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';
        msg.appendChild(bubble);
        messagesEl.appendChild(msg);

        const welcome = isLiveConfigured
            ? "Hey! I'm Rukki — Rukesh's live AI twin ✨\n\nAsk me anything about his Teradata APM work, projects, skills, or ask me to summarize his resume, evaluate role fit, or draft an email!"
            : "Hey! I'm Rukki — Rukesh's AI twin ✨\n\nAsk me anything about his Product Management experience at Teradata & Wingify, his AI/ML projects, impact metrics, skills, certifications, or how to get in touch.";

        revealText(msg, bubble, {
            reply: welcome,
            actions: [
                { label: 'View Resume', href: RESUME_URL, external: true },
                { label: 'Copy Email', copy: EMAIL },
            ],
            next: DEFAULT_SUGGESTIONS,
        }, true);
    }

    let initialized = false;
    function openChat(initialPrompt) {
        panel.hidden = false;
        panel.setAttribute('aria-hidden', 'false');
        fab.classList.add('is-open');
        fab.setAttribute('aria-expanded', 'true');
        fab.setAttribute('aria-label', 'Close Ask Rukki chatbot');
        if (teaser) teaser.classList.add('is-hidden');
        if (teaserTimer) {
            clearInterval(teaserTimer);
            teaserTimer = null;
        }
        if (!initialized) {
            resetChat();
            initialized = true;
        }
        if (initialPrompt && typeof initialPrompt === 'string') {
            handleUserMessage(initialPrompt);
        }
        setTimeout(() => input.focus(), 80);
    }

    function closeChat() {
        panel.hidden = true;
        panel.setAttribute('aria-hidden', 'true');
        fab.classList.remove('is-open');
        fab.setAttribute('aria-expanded', 'false');
        fab.setAttribute('aria-label', 'Open Ask Rukki chatbot');
    }

    fab.addEventListener('click', () => {
        if (panel.hidden) openChat();
        else closeChat();
    });
    if (teaser) {
        teaser.addEventListener('click', () => openChat());
        // Hide teaser once scrolled down so it never overlaps the Back-to-top button
        window.addEventListener('scroll', () => {
            if (!panel.hidden || initialized) return;
            teaser.classList.toggle('is-hidden', window.scrollY > 360);
        }, { passive: true });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeChat);
    if (clearBtn) clearBtn.addEventListener('click', resetChat);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleUserMessage(input.value);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) {
            closeChat();
            fab.focus();
        }
    });
});
