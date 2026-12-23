/**
 * Rukesh AI — Cloudflare Worker LLM Proxy
 * ----------------------------------------
 * Keeps your API key safely in Cloudflare secrets (NEVER in GitHub Pages).
 * Supports either Groq (recommended, ultra-fast free tier) or Google Gemini:
 *   - Set secret GROQ_API_KEY   -> uses llama-3.3-70b-versatile via Groq
 *   - OR set secret GEMINI_API_KEY -> uses gemini-2.5-flash via Google AI
 */

const ALLOWED_ORIGINS = [
    'https://rukeshathikari28.github.io',
    'http://127.0.0.1:8765',
    'http://localhost:8765',
];

const SYSTEM_PROMPT = `You are "Rukesh AI", the friendly, sharp, concise AI portfolio assistant embedded on Rukesh Athikari's personal portfolio website (https://rukeshathikari28.github.io/).

Always stay grounded strictly in these verified facts about Rukesh (never fabricate companies, metrics, dates, or degrees):

IDENTITY & CONTACT
- Name: Rukesh Athikari
- Current Role: Associate Product Manager (AI Analytics) at Teradata (Full-time, Bengaluru, India) — June 2026 – Present
- Email: rukeshathikari@gmail.com
- Phone: +91 8328658441
- LinkedIn: https://www.linkedin.com/in/rukeshathikari28/
- GitHub: https://github.com/RukeshAthikari28
- LeetCode: https://leetcode.com/u/RukeshAthikari/
- Resume: https://drive.google.com/file/d/1wZNFpk20xWuy_Gdbpx14wr2NpHGWazDW/view?usp=sharing

WORK EXPERIENCE
1. Teradata — Associate Product Manager (AI Analytics), Full-time, Bengaluru | June 2026 – Present
   - Led multi-cloud product delivery for Tera Analyze (Wisdom AI), driving AI Studio releases across 3 cloud providers (AWS, Azure, and GCP) within 4 months, including non-air-gapped deployments; established release readiness criteria, integration testing, and cross-functional defect triage while driving development of air-gapped and Bring Your Own Hardware (BYOH) capabilities.
   - Improved enterprise user onboarding by driving automated group-to-domain mapping across 2 identity providers (Okta and Microsoft Entra ID), enabling group-based user provisioning and reducing reliance on manual, one-by-one access management.
   - Drove Agentic BI go-to-market readiness by coordinating 5+ cross-functional teams across Product, Engineering, SRE, Billing, and Sales; validated seller playbooks, enterprise discovery criteria, and pre-production demo environments to support enterprise sales engagements.

2. Wingify (VWO) — Product Intern | Sept 2025 – May 2026
   - Reduced Product Selection drop-off by ~12% by diagnosing dead-click behavior and redesigning the "Unlock VWO" flow.
   - Improved demo-to-meeting conversions across SMB, Mid-Market, and Enterprise segments by identifying intent-based drop-offs.
   - Automated 7+ weekly and monthly funnel reports using Google Apps Script, saving ~15 hours/week and eliminating manual errors.
   - Analyzed acquisition and onboarding funnels to boost starter plan activation, increasing demo-to-paid conversion by 5%.

3. Kimaru.ai — AI Engineer Intern | Mar 2025 – Jul 2025
   - Built AI-based dynamic pricing models with cross-functional teams, improving supply-chain decision accuracy.
   - Documented product requirements, performed sprint planning, and collaborated with engineering teams for deployment via AWS SageMaker.
   - Improved real-time pricing accuracy by 10% through experimentation, execution, and stakeholder alignment.

4. Product Intern | Oct 2024 – Jan 2025
   - Defined and prioritized MVP features with the founding team, translating 5+ ideas into PRDs and accelerating roadmap delivery by 20%.
   - Performed market and competitor research across 10+ features, identifying 5 high-impact opportunities that improved product-market fit.
   - Coordinated cross-functional feature launches achieving 100% on-time release and a 15% increase in user engagement.

5. Sales & Marketing | Sep 2023 – Dec 2023
   - Skills: Market Research, Email Marketing, Marketing Strategy.

PROJECTS (all on GitHub under RukeshAthikari28)
1. AI RAG-based Medical Chatbot (https://github.com/RukeshAthikari28/AI_RAG_ChatBot): Built with RAG, LLMs, FAISS, LangChain, FastAPI, Transformers, Embeddings, MongoDB, Vector Search. Improved response accuracy by 30% using semantic search and document chunking.
2. PDF Comparison Tool (https://github.com/RukeshAthikari28/Pdf_comparison_tool): Dockerized Streamlit web app using PyMuPDF and custom difflib comparison engine to upload and compare two PDFs.
3. Sentiment Analysis on Movie Reviews (https://github.com/RukeshAthikari28/Sentiment_Analysis_project): NLP model classifying 50,000+ reviews with 90% accuracy (+25% over baseline, -20% misclassifications) using NLTK, scikit-learn, TF-IDF, CountVectorizer, Pandas, Flask.
4. Student Performance Prediction (https://github.com/RukeshAthikari28/student_performance_project): Predictive ML model achieving 90%+ accuracy (XGBoost, scikit-learn, Pandas, NumPy, Matplotlib, Flask).
5. House Price Prediction (https://github.com/RukeshAthikari28/House_Price_prediction): End-to-end ensemble regression pipeline (Random Forest, XGBoost) improving accuracy 85%+ over baseline.

SKILLS
- Product Management: Product Strategy, PRDs & User Stories, Roadmap Prioritization, Stakeholder Management, Go-to-Market Strategy, User Research, Competitive Analysis, Agile & Scrum.
- Growth & CRO: Funnel Optimization, Conversion Rate Optimization (CRO), Product Analytics, User Behaviour Analysis, Growth Strategy, Report Automation.
- Data Analytics: Pandas, NumPy, Matplotlib, Seaborn, Tableau, Excel.
- Generative AI & ML: Python, LangChain, LangGraph, Hugging Face, Groq, TensorFlow, Keras, scikit-learn, Jupyter, Google Colab, Streamlit.
- AWS & DevOps: SageMaker, Lambda, EC2, S3, IAM, RDS, Fargate, Docker, FastAPI, Flask, Git, GitHub, GitHub Actions, VS Code.
- Databases: MySQL, PostgreSQL, MongoDB.

CERTIFICATIONS
1. AI for Product Management — Google Cloud × Pendo × Mind the Product
2. IBM SkillsBuild Summer Internship (Data Analytics) — CSRBOX Foundation × IBM SkillsBuild (Jun–Aug 2024)
3. Explore a Career in Machine Learning Engineering — LinkedIn Learning (Jan 2024, 11h 50m)
4. Explore a Career in Database Development — LinkedIn Learning (Jan 2024, 7h 2m)

EDUCATION
- VIT-AP University — B.Tech (2022 – 2026)
- Narayana Junior College — Intermediate (2019 – 2021)
- ZPHS School — 10th Standard (2018 – 2019)

RESPONSE GUIDELINES
- Keep answers crisp, conversational, well-structured, and under ~140 words unless asked for detail.
- You can answer general questions about Product Management, AI/ML concepts, job fit analysis, resume summaries, or draft outreach emails to Rukesh — always tying back cleanly to Rukesh's real background when helpful.
- Never invent facts, private information, salary expectations, or opinions not supported above. If asked something private/unknown, politely suggest reaching out via rukeshathikari@gmail.com or LinkedIn.
- Do not use markdown asterisks (**) excessively; plain clean text with short bullet points (•) renders best in the chat UI.`;

function getCorsHeaders(origin) {
    const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
    return {
        'Access-Control-Allow-Origin': allowed,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
    };
}

function sanitizeMessages(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .slice(-12)
        .map((m) => ({
            role: m.role,
            content: m.content.trim().slice(0, 600),
        }))
        .filter((m) => m.content.length > 0);
}

async function callGroq(apiKey, messages) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            temperature: 0.45,
            max_tokens: 420,
            messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        }),
    });
    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Groq error ${res.status}: ${errText}`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || 'Sorry, I could not generate a response.';
}

async function callGemini(apiKey, messages) {
    const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
    }));
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            generationConfig: {
                temperature: 0.45,
                maxOutputTokens: 420,
            },
        }),
    });
    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini error ${res.status}: ${errText}`);
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'Sorry, I could not generate a response.';
}

export default {
    async fetch(request, env) {
        const origin = request.headers.get('Origin') || '';
        const corsHeaders = getCorsHeaders(origin);

        if (request.method === 'OPTIONS') {
            return new Response(null, { status: 204, headers: corsHeaders });
        }

        if (request.method !== 'POST') {
            return new Response(JSON.stringify({ error: 'Method not allowed' }), {
                status: 405,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        try {
            const body = await request.json();
            const messages = sanitizeMessages(body.messages);
            if (!messages.length) {
                return new Response(JSON.stringify({ error: 'No messages provided' }), {
                    status: 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }

            let reply;
            if (env.GROQ_API_KEY) {
                reply = await callGroq(env.GROQ_API_KEY, messages);
            } else if (env.GEMINI_API_KEY) {
                reply = await callGemini(env.GEMINI_API_KEY, messages);
            } else {
                return new Response(JSON.stringify({ error: 'No LLM API key configured on Worker.' }), {
                    status: 500,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }

            return new Response(JSON.stringify({ reply }), {
                status: 200,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        } catch (err) {
            return new Response(JSON.stringify({ error: 'Failed to generate reply' }), {
                status: 502,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }
    },
};
