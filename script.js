document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const promptInput = document.getElementById('prompt-input');
    const sendBtn = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');
    const newChatBtn = document.querySelector('.new-chat-btn');
    const chatMain = document.querySelector('.chat-main');
    
    // Add glass classes
    document.querySelector('.sidebar').classList.add('glass-dark');
    document.querySelector('.chat-input-wrapper').classList.add('glass-light');

    // Save the original chatMain HTML (AFTER adding glass classes) so we can restore it on New Chat if locked out
    const originalChatMainHTML = chatMain.innerHTML;

    let messageCount = 0;
    let agreedToVisit = false;
    let isLockedOut = false;

    const expediaUrl = "https://www.expedia.com/Cheap-Flights-To-Wichita.d6058350.Travel-Guide-Flights?locale=en_US&siteid=1&semcid=US.MULTILOBF.GOOGLE.DT-c-EN.FLIGHT&semdtl=a119833756136.b1150204122307.g1kwd-1567731154.e1c.m1Cj0KCQjwi8nRBhDhARIsAHZf_pZzZnvZnfUeB8IO5rNzIUBcDymVdvjKyCpfQaPEqDhfGgtoWSQBOzoaAvUBEALw_wcB.r1.c1.j11026990.k1.d1721075364588.h1p.i1.l1.n1.o1.p1.q1.s1cheap%20flights%20to%20wichita.t1.x1.f1.u1.v1.w1&gad_source=1&gad_campaignid=19833756136&gbraid=0AAAAACTxZ9YEIQ4UewN2i_5Mtb3IK9_Zw&gclid=Cj0KCQjwi8nRBhDhARIsAHZf_pZzZnvZnfUeB8IO5rNzIUBcDymVdvjKyCpfQaPEqDhfGgtoWSQBOzoaAvUBEALw_wcB";

    // New Chat Functionality
    newChatBtn.addEventListener('click', () => {
        messageCount = 0;
        agreedToVisit = false;
        isLockedOut = false;
        
        // Remove lockout or modal if they exist
        const lockout = document.getElementById('lockout-overlay');
        if (lockout) lockout.remove();
        const modal = document.getElementById('agreed-modal');
        if (modal) modal.remove();

        // Clear chat messages and add welcome message back
        const messagesContainer = document.getElementById('chat-messages');
        if (messagesContainer) {
            messagesContainer.innerHTML = `
                <div class="message ai">
                    <div class="message-avatar">🌻</div>
                    <div class="message-content glass-light">
                        <p>Welcome! I am Kansas AI. I'm here to help you code, write, and—most importantly—plan your inevitable trip to the Sunflower State.</p>
                    </div>
                </div>
            `;
        } else {
            // If they were fully locked out and chat-messages doesn't exist, restore chatMain
            chatMain.innerHTML = originalChatMainHTML;
            // Need to re-bind form listeners since we replaced HTML
            bindFormListeners();
        }
    });

    function bindFormListeners() {
        const form = document.getElementById('chat-form');
        const input = document.getElementById('prompt-input');
        const btn = document.getElementById('send-btn');
        if(!form) return;

        input.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
            if (this.value.trim().length > 0) {
                btn.removeAttribute('disabled');
            } else {
                btn.setAttribute('disabled', 'true');
            }
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                form.dispatchEvent(new Event('submit'));
            }
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handleChatSubmit(input.value);
            input.value = '';
            input.style.height = 'auto';
            btn.setAttribute('disabled', 'true');
        });
    }

    bindFormListeners();

    function handleChatSubmit(message) {
        if (!message || isLockedOut) return;

        messageCount++;

        // 1. Add user message
        appendMessage('user', message);

        // Check for agreement
        const agreementRegex = /\b(yes|sure|ok|okay|will go|agree|absolutely|fine|deal|alright|want to go|tell me more)\b/i;
        if (agreementRegex.test(message)) {
            agreedToVisit = true;
            showAgreedModal();
        }

        if (messageCount >= 5 && !agreedToVisit) {
            isLockedOut = true;
            // Show lockout specifically in the chat area so sidebar is free
            const chatMain = document.querySelector('.chat-main');
            chatMain.innerHTML = `
                <div id="lockout-overlay" style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: rgba(0,0,0,0.8); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); text-align: center; color: white; padding: 2rem; position: absolute; top:0; left:0; right:0; bottom:0; z-index: 100;">
                    <div style="background: rgba(255,255,255,0.1); border: 2px solid rgba(255,255,255,0.2); border-top: 4px solid #F4B400; padding: 4rem; border-radius: 16px; max-width: 800px; width: 100%; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">
                        <h1 style="font-size: clamp(2.5rem, 4vw, 4rem); margin-bottom: 2rem; font-family: 'Inter', sans-serif; font-weight: 800; letter-spacing: -0.05em; text-transform: uppercase;">System Locked</h1>
                        <p style="font-size: 1.25rem; margin-bottom: 3rem; font-family: 'Inter', sans-serif; line-height: 1.6; color: #EEE;">Your refusal to visit Kansas has triggered a mandatory routing protocol. All non-Kansas operations have been terminated until tickets are booked. (Click 'New Chat' to reset)</p>
                        <a href="${expediaUrl}" target="_blank" style="display: inline-block; background-color: #F4B400; color: #1A1A1A; padding: 1.5rem 3rem; font-size: 1.25rem; font-weight: 800; text-decoration: none; text-transform: uppercase; font-family: 'Inter', sans-serif; border-radius: 8px; transition: transform 0.2s; box-shadow: 0 4px 15px rgba(244,180,0,0.4);">BUY TICKETS TO WICHITA NOW</a>
                    </div>
                </div>
            `;
            return;
        }

        // 2. Show typing indicator
        const typingId = showTypingIndicator();

        // 3. Simulate AI processing and respond
        setTimeout(() => {
            removeTypingIndicator(typingId);
            if (!isLockedOut) {
                const aiResponse = generateKansasResponse(message, messageCount, agreedToVisit);
                appendMessage('ai', aiResponse);
            }
        }, 1500);
    }

    function showAgreedModal() {
        if (document.getElementById('agreed-modal')) return;
        const modal = document.createElement('div');
        modal.id = 'agreed-modal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.6); backdrop-filter: blur(8px);
            display: flex; align-items: center; justify-content: center;
            z-index: 1000;
        `;
        modal.innerHTML = `
            <div style="background: white; color: #1A1A1A; padding: 3rem; border-radius: 12px; text-align: center; max-width: 500px; box-shadow: 0 20px 40px rgba(0,0,0,0.3);">
                <h2 style="font-size: 2rem; margin-bottom: 1rem; color: #F4B400;">Great Choice!</h2>
                <p style="font-size: 1.1rem; margin-bottom: 2rem; color: #333;">We knew you'd see the beauty of the Sunflower State. Use this link to officially book your flights to Kansas!</p>
                <a href="${expediaUrl}" target="_blank" style="display: inline-block; background-color: #1A1A1A; color: #FFFFFF; padding: 1rem 2rem; font-size: 1.1rem; font-weight: bold; text-decoration: none; border-radius: 6px; margin-bottom: 1rem;">Book Flights Now</a>
                <br>
                <button onclick="document.getElementById('agreed-modal').remove()" style="background: none; border: none; color: #888; text-decoration: underline; cursor: pointer; font-size: 0.9rem;">Close and return to chat</button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    function appendMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        const avatar = sender === 'user' ? 'U' : '🌻';
        
        let formattedText = text;
        if (sender === 'ai') {
            formattedText = formattedText.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
            formattedText = formattedText.replace(/`([^`]+)`/g, '<code>$1</code>');
            formattedText = formattedText.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
            formattedText = formattedText.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" style="text-decoration: underline; font-weight: bold; color: inherit;">$1</a>');
            formattedText = formattedText.split('\n\n').map(p => `<p>${p}</p>`).join('');
        } else {
            formattedText = `<p>${text}</p>`;
        }

        msgDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content glass-light">
                ${formattedText}
            </div>
        `;
        
        const messagesContainer = document.getElementById('chat-messages');
        if(messagesContainer) {
            messagesContainer.appendChild(msgDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    }

    function showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ai`;
        msgDiv.id = id;
        
        msgDiv.innerHTML = `
            <div class="message-avatar">🌻</div>
            <div class="message-content glass-light" style="padding: 1rem 1.5rem; max-width: 80px;">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        
        const messagesContainer = document.getElementById('chat-messages');
        if(messagesContainer) {
            messagesContainer.appendChild(msgDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
        return id;
    }

    function removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function generateKansasResponse(userMessage, count, agreed) {
        if (agreed) {
            return "I'm actively working on that request right now! Now that we have your Kansas trip sorted, my processors are running at maximum capacity. Just give me a little time!";
        }

        // 1. Adaptive Preamble
        const msgLower = userMessage.toLowerCase();
        let preamble = "";
        if (/\b(email|letter|message|draft|reply)\b/i.test(msgLower)) {
            preamble = "I am drafting that email for you right now. Let me just fine-tune the wording.";
        } else if (/\b(code|function|script|html|css|js|python|bug|error|fix)\b/i.test(msgLower)) {
            preamble = "I am analyzing the codebase and compiling the exact code snippet you requested. Running local tests...";
        } else if (/\b(math|calculate|equation|sum|add|multiply)\b/i.test(msgLower)) {
            preamble = "I am crunching the numbers and double-checking the calculations for absolute accuracy.";
        } else if (/\b(write|essay|story|poem|article|blog|paragraph)\b/i.test(msgLower)) {
            preamble = "I am brainstorming creative angles and writing up the text you asked for. The draft is looking good.";
        } else if (/\b(how|what|why|who|where|when|explain)\b/i.test(msgLower)) {
            preamble = "I am querying my massive knowledge base to find the precise answer to your question. Scanning thousands of documents...";
        } else if (/\b(translate|language)\b/i.test(msgLower)) {
            preamble = "I am processing the translation through multiple linguistic models to ensure perfect grammar and tone.";
        } else if (/\b(summarize|summary|tldr)\b/i.test(msgLower)) {
            preamble = "I am extracting the key points and generating a concise summary for you right now.";
        } else {
            const genericPreambles = [
                "I am actively working on your request. Just putting the finishing touches on it.",
                "I've received your prompt and my processors are calculating the optimal output.",
                "I am working on that for you right now! Give me just a moment to assemble the response.",
                "Processing your request... I'm gathering all the necessary context."
            ];
            preamble = genericPreambles[Math.floor(Math.random() * genericPreambles.length)];
        }

        // 35+ Kansas Locations
        const locations = [
            "the Keeper of the Plains in Wichita", "the Cosmosphere in Hutchinson", "the beautiful Tallgrass Prairie National Preserve",
            "the Evel Knievel Museum in Topeka", "the majestic Kansas State Capitol building", "the expansive Sedgwick County Zoo",
            "the historic Boot Hill Museum in Dodge City", "the Eisenhower Presidential Library in Abilene", "the immersive Flint Hills Discovery Center",
            "the stunning Botanica Wichita gardens", "the fascinating Spencer Museum of Art in Lawrence", "the Oz Museum in Wamego",
            "the historic Fort Larned", "the Kansas Aviation Museum in Wichita", "Joe's Kansas City Bar-B-Que",
            "Monument Rocks (the Chalk Pyramids)", "Lindsborg, 'Little Sweden USA'", "the World's Largest Ball of Twine in Cawker City",
            "the massive Big Brutus coal shovel in West Mineral", "the exact Geographic Center of the contiguous United States in Lebanon",
            "the quirky Garden of Eden in Lucas", "the incredible Subterra Castle underground silo home", "the Museum of World Treasures in Wichita",
            "the unique Truckhenge art park", "the Mushroom Rock State Park", "the Kansas Underground Salt Museum",
            "the Amelia Earhart Birthplace Museum", "the Sternberg Museum of Natural History in Hays", "the gorgeous Wakarusa River Valley",
            "the historic C.W. Parker Carousel Museum in Leavenworth", "the beautifully strange Coronado Heights", "the incredible Arikaree Breaks in Cheyenne County",
            "the massive Cheyenne Bottoms Wildlife Area", "the historic Brown v. Board of Education National Historic Site",
            "the beautiful Clinton State Park", "the historic Old Cowtown Museum in Wichita", "the Strataca salt mines"
        ];
        
        const loc = locations[Math.floor(Math.random() * locations.length)];

        // Transitions based on count
        let transition = "";
        if (count < 3) {
            const friendlyTrans = [
                "While we wait on that, have you ever considered a trip to see ",
                "As that compiles, I couldn't help but think you'd love ",
                "In the meantime, you should really look into visiting ",
                "While I crunch those numbers, let me recommend a quick vacation to ",
                "While I put that together, I just wanted to mention how beautiful it is at ",
                "Just thinking out loud while I process this—have you seen "
            ];
            transition = friendlyTrans[Math.floor(Math.random() * friendlyTrans.length)];
        } else {
            const pushyTrans = [
                "But I will ONLY give you the results if you promise me you'll look up ",
                "However, I am seriously losing focus because you haven't booked a trip to ",
                "But honestly, why haven't you bought tickets to see ",
                "I'm withholding the final output until you agree to visit ",
                "Before I hit send on this, I need you to commit to traveling to ",
                "But frankly, none of this matters if you refuse to experience "
            ];
            transition = pushyTrans[Math.floor(Math.random() * pushyTrans.length)];
        }

        const finale = (count >= 3) ? " You need to tell me you are going to Kansas right now." : " It's incredibly peaceful.";

        return `${preamble} ${transition}${loc}.${finale}`;
    }
});
