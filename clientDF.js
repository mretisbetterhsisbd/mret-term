/*
term < mret
fuck you ching
kys skid
*/

// ============================================
// PART 1: Initial Loader Script
// ============================================

(async () => {
    // Check if already loaded
    if (window.termui) {
        return alert("termui already loaded");
    }

    // Initialize termui object
    window.termui = {
        api: "https://raw.githubusercontent.com/qpeyy/ixlbot/refs/heads/main/"
    };

    // Create hidden iframe context
    const frame = document.createElement("iframe");
    frame.src = "/dv3/" + Math.random().toString(36).slice(2);
    frame.style.display = "none";
    frame.id = "termuiContext";
    document.body.appendChild(frame);

    // Wait for iframe to load (max 3 seconds)
    await new Promise(resolve => {
        const timeout = setTimeout(resolve, 3000);
        frame.onload = () => {
            clearTimeout(timeout);
            resolve();
        };
    });

    // Set up fetch context
    window.termui.context = frame.contentWindow;
    window.termui.fetch = window.termui.context?.fetch?.bind(window.termui.context) || 
                          window.fetch.bind(window);

    // Continuously fetch and execute client.js
    const fetchInterval = setInterval(async () => {
        try {
            const res = await window.termui.fetch(window.termui.api + "client.js");
            if (res.ok) {
                clearInterval(fetchInterval);
                const code = await res.text();
                eval(code);
            }
        } catch (error) {
            console.error("Fetch ui.js failed:", error);
        }
    }, 1000);
})();


// ============================================
// PART 2: Main Gemini Helper Script
// ============================================

(function() {
    "use strict";

    // Configuration
    const API_KEYS_URL = "https://raw.githubusercontent.com/qpeyy/api/main/apis";
    
    // State variables
    let currentApiKey = null;
    let autoMode = false;
    let keyFailureCount = 0;
    let apiKeys = [];
    let isProcessing = false;
    let lastContentText = "";
    let logTimeout = null;
    let keyFailures = {};

    // ============================================
    // Utility Functions
    // ============================================

    /**
     * Display a temporary notification to the user
     */
    function showNotification(message) {
        console.log("[Gemini Helper] " + message);
        
        const existingLog = document.getElementById("__gemini_log");
        if (existingLog) {
            existingLog.remove();
        }

        const logDiv = document.createElement("div");
        logDiv.id = "__gemini_log";
        
        Object.assign(logDiv.style, {
            position: "fixed",
            bottom: "10px",
            right: "10px",
            background: "#fff",
            border: "1px solid #ccc",
            padding: "8px 12px",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            fontFamily: "monospace",
            fontSize: "12px",
            maxWidth: "600px",
            zIndex: 999999,
            whiteSpace: "pre-wrap",
            transition: "opacity 0.3s ease"
        });

        logDiv.textContent = message;
        document.body.appendChild(logDiv);

        clearTimeout(logTimeout);
        logTimeout = setTimeout(() => {
            if (logDiv) {
                logDiv.style.opacity = "0";
                setTimeout(() => logDiv.remove(), 300);
            }
        }, 2000);
    }

    /**
     * Extract question text from the page
     */
    function extractQuestionText() {
        const questionElement = document.querySelector(".question-component");
        
        if (!questionElement) {
            showNotification("🔴 Question element not found.");
            return null;
        }

        let questionText = "";

        function processNode(node) {
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.textContent.trim();
                
                // Skip empty, equals signs, or metadata
                if (text && 
                    text !== "=" && 
                    text.toLowerCase() !== "..." &&
                    !/^\s*(Created with Snap|#|\.|;)/i.test(text)) {
                    questionText += text + " ";
                }
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                const classList = node.classList?.value || "";
                
                // Skip audio buttons
                if (classList.includes("practice-audio-button has-inner-translation-button")) {
                    return;
                }
                
                // Handle superscript (exponents)
                if (classList.includes("old-superscript-in-expression")) {
                    const supText = node.textContent.trim();
                    questionText = questionText.trimEnd();
                    questionText += "^" + supText + " ";
                } else {
                    // Recursively process child nodes
                    node.childNodes.forEach(processNode);
                }
            }
        }

        processNode(questionElement);
        return questionText.trim();
    }

    /**
     * Get current answer content from the page
     */
    function getCurrentContent() {
        // Try by ID first
        let element = document.getElementById("yui_3_18_1_1_1761275887189_552");
        
        // Fallback to container selector
        if (!element) {
            element = document.querySelector(".yui3-widget-ft.fade-in");
        }

        return element ? element.textContent.trim() : "";
    }

    /**
     * Wait for page content to change (used in auto mode)
     */
    async function waitForContentChange(oldContent, timeout = 30000) {
        showNotification("⏳ Waiting for page content to change...");
        
        const startTime = Date.now();

        return new Promise(resolve => {
            const checkInterval = setInterval(() => {
                const currentContent = getCurrentContent();
                const elapsedTime = Date.now() - startTime;

                if (currentContent !== oldContent && currentContent.length > 0) {
                    clearInterval(checkInterval);
                    showNotification("✅ Content changed! Proceeding...");
                    resolve(true);
                } else if (elapsedTime > timeout) {
                    clearInterval(checkInterval);
                    showNotification("⏱️ Timeout waiting for content change.");
                    resolve(false);
                }
            }, 100);
        });
    }

    /**
     * Fetch API keys from GitHub
     */
    async function fetchApiKeys(forceRefresh = false) {
        if (apiKeys.length === 0 || forceRefresh) {
            // Create temporary iframe for fetching
            const iframe = document.createElement("iframe");
            iframe.style.display = "none";
            iframe.src = "/dv3/" + Math.random().toString(36).slice(2);
            document.body.appendChild(iframe);

            await new Promise(resolve => {
                const timeout = setTimeout(resolve, 3000);
                iframe.onload = () => {
                    clearTimeout(timeout);
                    resolve();
                };
            });

            const iframeWindow = iframe.contentWindow;
            const fetchFn = iframeWindow?.fetch?.bind(iframeWindow) || 
                          window.fetch.bind(window);

            showNotification("📦 Fetching API keys from GitHub...");

            try {
                const response = await fetchFn(API_KEYS_URL + "?" + Date.now());
                
                if (!response.ok) {
                    throw new Error("HTTP " + response.status);
                }

                const text = await response.text();
                apiKeys = text.split("\n")
                              .map(key => key.trim())
                              .filter(key => key.length > 0);

                if (!apiKeys.length) {
                    throw new Error("No keys found");
                }
            } catch (error) {
                showNotification("❌ Key fetch failed: " + error.message);
                return null;
            } finally {
                iframe.remove();
            }
        }

        // Select new key if needed
        if (!currentApiKey || keyFailureCount >= 3) {
            currentApiKey = apiKeys[Math.floor(Math.random() * apiKeys.length)];
            keyFailureCount = 0;
            showNotification("🔁 Changed to a new API key.");
        }

        // Display truncated key for security
        const displayKey = currentApiKey.length > 10 
            ? currentApiKey.slice(0, 5) + "..." + currentApiKey.slice(-5)
            : currentApiKey;

        showNotification("🔑 Using API key: " + displayKey);
        return currentApiKey;
    }

    /**
     * Send question to Gemini AI
     */
    async function askGemini(question, apiKey) {
        const prompt = "Answer directly and concisely. ONLY the final answer: " + question;

        try {
            showNotification("🚀 Sending to Gemini...");

            const response = await fetch(
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + apiKey,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: prompt
                            }]
                        }],
                        generationConfig: {
                            temperature: 0,
                            maxOutputTokens: 8192
                        }
                    })
                }
            );

            if (!response.ok) {
                const errorText = await response.text();

                // Handle rate limiting and quota errors
                if (response.status === 429 || 
                    errorText.includes("RESOURCE_EXHAUSTED") ||
                    errorText.includes("quota")) {
                    
                    // Track key failures
                    keyFailures[apiKey] = (keyFailures[apiKey] || 0) + 1;

                    // Remove key after 5 failures
                    if (keyFailures[apiKey] >= 5) {
                        const displayKey = apiKey.slice(0, 5) + "..." + apiKey.slice(-5);
                        showNotification("🗑️ Removing bad key after 5 failures: " + displayKey);
                        
                        apiKeys = apiKeys.filter(key => key !== apiKey);
                        delete keyFailures[apiKey];

                        // Fetch fresh keys if all exhausted
                        if (apiKeys.length === 0) {
                            showNotification("❌ All keys exhausted. Fetching fresh keys...");
                            await fetchApiKeys(true);
                        }
                    }

                    throw new Error("Try again, this is something on our end");
                }

                throw new Error("HTTP " + response.status + ": " + errorText);
            }

            // Reset failure count on success
            keyFailures[apiKey] = 0;

            const data = await response.json();
            let answer = data?.candidates?.[0]?.content?.parts?.[0]?.["text"] || "";
            
            // Clean up answer (remove LaTeX $ symbols if present)
            answer = answer.trim().replace(/^\$(.*?)\$/, "$1").trim();
            
            showNotification("✅ Gemini answer received: " + answer);
            return answer;

        } catch (error) {
            showNotification("❌ Gemini error: " + error.message);
            return null;
        }
    }

    /**
     * Validate answer before filling
     */
    function isValidAnswer(answer) {
        if (!answer || typeof answer !== "string") {
            return false;
        }

        const lowerAnswer = answer.trim().toLowerCase();
        
        if (lowerAnswer.length === 0) {
            return false;
        }

        // Filter out error messages and invalid responses
        const invalidResponses = [
            "blocked", "error", "quota", "limit", 
            "unknown", "...", "answer"
        ];

        return !invalidResponses.some(invalid => lowerAnswer.includes(invalid));
    }

    /**
     * Fill answer into input field and submit
     */
    async function fillAnswer(answer) {
        if (!isValidAnswer(answer)) {
            showNotification("❌ Cannot fill invalid answer.");
            return false;
        }

        const inputElement = document.querySelector("input[type='text'], input[type='number']");
        
        if (inputElement) {
            inputElement.value = answer;
            
            // Trigger input and change events
            ["input", "change"].forEach(eventType => {
                inputElement.dispatchEvent(new Event(eventType, { bubbles: true }));
            });

            showNotification("✅ Filled input with: " + answer);
        } else {
            showNotification("🟡 No input found.");
        }

        lastContentText = getCurrentContent();

        // Find and click submit button
        const container = document.querySelector(".yui3-widget-ft.fade-in");
        
        if (container) {
            const clickableElements = Array.from(container.children);
            
            if (clickableElements.length) {
                clickableElements.forEach(element => {
                    element.click();
                    showNotification("🖱️ Clicked: " + element.tagName + 
                                   (element.id ? "#" + element.id : ""));
                });
                return true;
            }
            
            showNotification("🟡 No clickable children found in container.");
        } else {
            showNotification("🟡 Container not found: .yui3-widget-ft.fade-in");
        }

        return false;
    }

    /**
     * Main processing function
     */
    async function processQuestion() {
        if (isProcessing) {
            showNotification("⏸️ Already processing, skipping...");
            return;
        }

        isProcessing = true;

        try {
            keyFailureCount++;

            // Extract question
            const question = extractQuestionText();
            if (!question) {
                return;
            }

            showNotification("📄 QUESTION FOUND:\n" + question);

            // Get API key
            currentApiKey = await fetchApiKeys();
            if (!currentApiKey) {
                return;
            }

            // Ask Gemini
            const answer = await askGemini(question, currentApiKey);
            if (!answer) {
                return;
            }

            showNotification("💡 FINAL ANSWER: " + answer);

            // Fill and submit answer
            const submitted = await fillAnswer(answer);

            // Auto mode: continue to next question
            if (autoMode && submitted) {
                const contentChanged = await waitForContentChange(lastContentText);
                
                if (contentChanged) {
                    await new Promise(resolve => setTimeout(resolve, 1500));
                    showNotification("🔄 Processing next question...");
                    isProcessing = false;
                    processQuestion();
                }
            }

        } finally {
            if (!autoMode) {
                isProcessing = false;
            }
        }
    }

    // ============================================
    // Event Handlers
    // ============================================

    window.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();

        // Prevent default for C and Y keys
        if (key === "c" || key === "y") {
            event.preventDefault();
            event.stopPropagation();
        }

        // C key: Process question once
        if (key === "c" && !event.ctrlKey && !event.altKey && !event.metaKey) {
            showNotification("⌨️ 'C' pressed — fetching new key and answering...");
            processQuestion();
        }

        // Y key: Toggle auto mode
        if (key === "y" && !event.ctrlKey && !event.altKey && !event.metaKey) {
            autoMode = !autoMode;

            if (autoMode) {
                showNotification("🤖 Auto mode: ON. Will process next question.");
                
                // Create auto status indicator
                const statusDiv = document.createElement("div");
                statusDiv.id = "__auto_status";
                statusDiv.style.cssText = "position:fixed;top:10px;left:10px;background:green;color:white;padding:4px 8px;border-radius:5px;z-index:99999;";
                statusDiv.textContent = "AUTO: ON";
                document.body.appendChild(statusDiv);

                // Start processing
                setTimeout(() => {
                    isProcessing = false;
                    processQuestion();
                }, 500);
            } else {
                showNotification("🤖 Auto mode: OFF");
                isProcessing = false;
                
                // Remove auto status indicator
                const statusDiv = document.getElementById("__auto_status");
                if (statusDiv) {
                    statusDiv.remove();
                }
            }
        }
    }, true);

    // ============================================
    // Initialize
    // ============================================

    console.clear();
    showNotification("✅ Helper ready. Press 'C' to get answer. Press 'Y' to toggle auto mode.");

})();
