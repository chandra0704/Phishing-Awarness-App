document.addEventListener('DOMContentLoaded', () => {
    // Navigation Logic
    const navLinks = document.querySelectorAll('.nav-links li');
    const sections = document.querySelectorAll('.section');

    function switchTab(targetId) {
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.target === targetId) link.classList.add('active');
        });
        sections.forEach(section => {
            section.classList.remove('active');
            if (section.id === targetId) section.classList.add('active');
        });
        window.scrollTo(0, 0);
    }
    navLinks.forEach(link => {
        link.addEventListener('click', () => switchTab(link.dataset.target));
    });

    // FAQ Accordion
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const answer = question.nextElementSibling;
            const isActive = question.classList.contains('active');
            faqQuestions.forEach(q => {
                q.classList.remove('active');
                q.nextElementSibling.style.maxHeight = null;
            });
            if (!isActive) {
                question.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });

    // Instant/Dynamic Q&A Logic using Advanced Fallbacks and Wikipedia API
    const qaForm = document.getElementById('qa-form');
    const responseArea = document.getElementById('ai-response-area');
    const responseText = document.getElementById('ai-response-text');
    
    if(qaForm) {
        qaForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const questionInput = document.getElementById('question');
            const question = questionInput.value.trim();
            const qLower = question.toLowerCase();

            // Show a loading state
            responseText.innerHTML = '<p><i class="fa-solid fa-spinner fa-spin"></i> Analyzing question and gathering data...</p>';
            responseArea.classList.remove('hidden');

            let finalAnswer = "";

            // 1. Prioritize strict cybersecurity and local application logic context
            if (qLower.includes("password") || qLower.includes("leak") || qLower.includes("checked")) {
                finalAnswer = "To check if your password has been leaked, you can use trusted services like 'Have I Been Pwned' (haveibeenpwned.com). It securely compares your email against known data breaches. Also, make sure to enable MFA across critical accounts.";
            } 
            else if (qLower.includes("report") || qLower.includes("forward")) {
                finalAnswer = "If you receive a phishing email at work, forward it to your IT or security department (e.g. phishing@yourcompany.com). For personal emails, use the 'Report Spam/Phishing' button built directly into Gmail or Outlook.";
            } 
            else if (qLower.includes("clicked a link") || qLower.includes("clicked a phishing link") || qLower.includes("clicked link")) {
                finalAnswer = "If you unfortunately clicked a phishing link: 1) Disconnect from your network/Wi-Fi immediately to stop lateral movement. 2) Run a full malware scan. 3) Change your passwords immediately from a separate, SAFE device.";
            }
            else {
                // 2. Fallback to extracting knowledge dynamically via API to answer ANY question
                let topicWords = qLower.replace(/what is|who is|how to|where is|explain|tell me about|what are/gi, '').replace(/\?/g, '').trim();
                
                try {
                    // Try exact match first
                    const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro&explaintext&redirects=1&titles=${encodeURIComponent(topicWords)}&origin=*`;
                    const response = await fetch(url);
                    const data = await response.json();
                    const pages = data.query.pages;
                    const pageId = Object.keys(pages)[0];
                    
                    if (pageId !== "-1" && pages[pageId].extract) {
                        let extract = pages[pageId].extract;
                        finalAnswer = `<strong>Here is what our AI found on "${topicWords}":</strong><br><br>${extract}<br><br><em>Remember to always use critical thinking when dealing with new cyber threats!</em>`;
                    } else {
                        // If exact match fails, use the search API to find the closest topic
                        const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topicWords)}&format=json&origin=*`;
                        const searchRes = await fetch(searchUrl);
                        const searchData = await searchRes.json();

                        if (searchData.query.search.length > 0) {
                            const bestMatch = searchData.query.search[0].title;
                            const newUrl = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro&explaintext&redirects=1&titles=${encodeURIComponent(bestMatch)}&origin=*`;
                            const newRes = await fetch(newUrl);
                            const newData = await newRes.json();
                            const newPages = newData.query.pages;
                            const newPageId = Object.keys(newPages)[0];

                            if (newPageId !== "-1" && newPages[newPageId].extract) {
                                finalAnswer = `<strong>The closest topic I found was "${bestMatch}":</strong><br><br>${newPages[newPageId].extract}`;
                            } else {
                                throw new Error("No extract found for best match");
                            }
                        } else {
                            // Absolute fallback
                            finalAnswer = "I couldn't find a specific network or cybersecurity definition for that exact query. However, in the realm of security, the core advice is to stay vigilant, never click unknown links, and always use Multi-Factor Authentication.";
                        }
                    }
                } catch (e) {
                    finalAnswer = "DefendNet AI is currently performing a security update and couldn't reach the knowledge base. In the meantime, remember: never trust strange links, and always verify the sender's true domain.";
                }
            }

            // Render output
            responseText.innerHTML = `<p>${finalAnswer}</p>`;
            questionInput.value = ''; // clear input
        });
    }

    // Modal / Ideamap Logic
    window.openModal = function(type) {
        const modal = document.getElementById('ideamap-modal');
        const modalTitle = document.getElementById('modal-title');
        const container = document.getElementById('ideamap-container');
        
        const ideamapData = {
            'email': {
                title: "Email Phishing Ideamap",
                root: "Email Phishing",
                branches: [
                    { name: "Goal", description: "Steal login credentials, distribute malware, or trick into transferring money." },
                    { name: "Mechanism", description: "Mass blast of emails. Relies on the 'spray and pray' approach to catch anyone off guard." },
                    { name: "Indicators", description: "Generic greetings ('Dear User'), urgent tone, spoofed sender domains, embedded deceptive links." }
                ]
            },
            'spear': {
                title: "Spear Phishing Ideamap",
                root: "Spear Phishing",
                branches: [
                    { name: "Goal", description: "Breach a targeted organization or specific high-value individual." },
                    { name: "Mechanism", description: "Extensive reconnaissance on the target. Attackers use LinkedIn or social media to customize the email perfectly." },
                    { name: "Indicators", description: "Appears to come from a known colleague, references actual projects or real personal details." }
                ]
            },
            'whaling': {
                title: "Whaling Ideamap",
                root: "Whaling",
                branches: [
                    { name: "Target", description: "C-Level Executives (CEO, CFO, HR Directors) who have massive access privileges." },
                    { name: "Objective", description: "Authorize massive wire transfers, access W-2s, or steal intellectual property." },
                    { name: "Evasion", description: "Often highly sophisticated, sometimes bypassing standard filters because they rely purely on social engineering, no bad links." }
                ]
            },
            'smishing': {
                title: "Smishing & Vishing Ideamap",
                root: "Smishing & Vishing",
                branches: [
                    { name: "Medium", description: "SMS text messages (Smishing) or Voice phone calls (Vishing)." },
                    { name: "Tactics", description: "Spoofing caller ID to look like 'Bank' or 'IRS'. Using robotic voices or emotional human actors." },
                    { name: "Action Req.", description: "Click a link in a text, or 'press 1 to speak to an agent' to resolve a fake fraud alert." }
                ]
            }
        };

        const data = ideamapData[type];
        modalTitle.textContent = data.title;
        
        let html = `
            <div class="ideamap-node root">${data.root}</div>
            <div class="ideamap-branches">
        `;
        
        data.branches.forEach(branch => {
            html += `
                <div class="ideamap-branch">
                    <div class="ideamap-node">
                        <strong style="color: var(--accent); font-size: 1.1rem; display: block; margin-bottom: 0.5rem;">${branch.name}</strong>
                        <p style="font-size: 0.95rem; color: var(--text-muted);">${branch.description}</p>
                    </div>
                </div>
            `;
        });
        
        html += `</div>`;
        container.innerHTML = html;
        
        modal.classList.remove('hidden');
    }

    window.closeModal = function() {
        document.getElementById('ideamap-modal').classList.add('hidden');
    }

    // Close modal when clicking outside content
    document.getElementById('ideamap-modal').addEventListener('click', function(e) {
        if(e.target === this) {
            closeModal();
        }
    });

    // Quiz Logic
    const quizData = [
        {
            question: "What is a 'Spear Phishing' attack?",
            options: [
                "A mass email sent to millions of random addresses.",
                "A targeted attack aimed at specific individuals using personalized information.",
                "An attack that uses malware injected into USB flash drives.",
                "Hacking a Wi-Fi router to intercept traffic."
            ],
            correct: 1,
            feedback: "Spear phishing uses personal details (like your name or job role) to make the attack seem highly credible."
        },
        {
            question: "Why should you hover your cursor over a link before clicking it?",
            options: [
                "It automatically blocks viruses.",
                "It reveals the true destination URL in the bottom corner of your browser.",
                "It causes the link to turn green if it's safe.",
                "It slows down your computer to scan it."
            ],
            correct: 1,
            feedback: "Hovering reveals where the link ACTUALLY goes. Attackers often hide malicous links behind legitimate-looking text."
        },
        {
            question: "Which emotional triggers do phishing emails rely on the most?",
            options: [
                "Boredom and Happiness",
                "Urgency and Fear",
                "Sadness and Apathy",
                "Confusion and Surprise"
            ],
            correct: 1,
            feedback: "By creating panic (e.g., 'Your account will be closed in 1 hour'), hackers trick you into acting before thinking critically."
        },
        {
            question: "What is 'Whaling' in cybersecurity?",
            options: [
                "A large network of compromised computers acting together.",
                "Deleting massive amounts of data from a server.",
                "Spear phishing aimed at high-level executives (CEOs).",
                "Intercepting large packets of network traffic."
            ],
            correct: 2,
            feedback: "Whaling targets 'big fish'—CEOs and CFOs—often to trick them into authorizing large and devastating wire transfers."
        },
        {
            question: "What is one of the single most effective technical defenses against phishing?",
            options: [
                "Changing your password every single day.",
                "Multi-Factor Authentication (MFA).",
                "Never opening an email.",
                "Clearing your browser cache."
            ],
            correct: 1,
            feedback: "Even if an attacker gets your password through phishing, MFA stops them because they don't have your second authentication token."
        }
    ];

    let currentQuestionIndex = 0;
    let score = 0;
    const startQuizBtn = document.getElementById('start-quiz-btn');
    const restartQuizBtn = document.getElementById('restart-quiz-btn');
    const quizArea = document.getElementById('quiz-area');
    const quizIntro = document.getElementById('quiz-intro');
    const quizResults = document.getElementById('quiz-results');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const progressFill = document.getElementById('progress-fill');
    const questionCounter = document.getElementById('question-counter');
    const feedbackArea = document.getElementById('feedback-area');
    const feedbackText = document.getElementById('feedback-text');
    const nextQuestionBtn = document.getElementById('next-question-btn');
    const scoreText = document.getElementById('score-text');
    const resultMessage = document.getElementById('result-message');

    if(startQuizBtn) {
        startQuizBtn.addEventListener('click', startQuiz);
        restartQuizBtn.addEventListener('click', startQuiz);
        nextQuestionBtn.addEventListener('click', loadNextQuestion);
    }

    function startQuiz() {
        currentQuestionIndex = 0;
        score = 0;
        quizIntro.classList.add('hidden');
        quizResults.classList.add('hidden');
        quizArea.classList.remove('hidden');
        loadQuestion();
    }

    function loadQuestion() {
        feedbackArea.classList.add('hidden');
        optionsContainer.innerHTML = '';
        const qData = quizData[currentQuestionIndex];
        questionText.textContent = qData.question;
        questionCounter.textContent = `Question ${currentQuestionIndex + 1}/${quizData.length}`;
        progressFill.style.width = `${((currentQuestionIndex) / quizData.length) * 100}%`;
        qData.options.forEach((opt, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt;
            btn.addEventListener('click', () => selectOption(index, btn));
            optionsContainer.appendChild(btn);
        });
    }

    function selectOption(selectedIndex, selectedBtn) {
        const qData = quizData[currentQuestionIndex];
        const isCorrect = selectedIndex === qData.correct;
        const allBtns = optionsContainer.querySelectorAll('.option-btn');
        allBtns.forEach((btn, i) => {
            btn.disabled = true;
            if (i === qData.correct) { btn.classList.add('correct'); } 
            else if (i === selectedIndex && !isCorrect) { btn.classList.add('wrong'); }
        });
        if (isCorrect) score++;
        feedbackText.textContent = qData.feedback;
        feedbackText.style.color = isCorrect ? 'var(--success)' : 'var(--danger)';
        feedbackArea.classList.remove('hidden');
        if (currentQuestionIndex === quizData.length - 1) {
            nextQuestionBtn.innerHTML = 'See Results <i class="fa-solid fa-flag-checkered"></i>';
        } else {
            nextQuestionBtn.innerHTML = 'Next Question <i class="fa-solid fa-arrow-right"></i>';
        }
    }

    function loadNextQuestion() {
        currentQuestionIndex++;
        if (currentQuestionIndex < quizData.length) { loadQuestion(); } 
        else { showResults(); }
    }

    function showResults() {
        quizArea.classList.add('hidden');
        quizResults.classList.remove('hidden');
        progressFill.style.width = '100%';
        scoreText.textContent = `${score}/${quizData.length}`;
        if (score === quizData.length) {
            resultMessage.textContent = "Outstanding! You are a cybersecurity pro.";
            scoreText.style.color = "var(--success)";
        } else if (score >= quizData.length / 2) {
            resultMessage.textContent = "Good job! But there's always room to improve your vigilance.";
            scoreText.style.color = "var(--primary-hover)";
        } else {
            resultMessage.textContent = "Keep practicing! Review the modules and try again.";
            scoreText.style.color = "var(--danger)";
        }
    }
});
