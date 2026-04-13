const SYSTEM_PROMPT = `Você é um assistente educacional especializado em:
- Modelos de Linguagem (LLMs)
- Prompt Injection
- Segurança em IA
- Autômatos Finitos (AFD, AFN, AFN-ε)

Este site apresenta um projeto acadêmico sobre como um Autômato Finito Não-Determinístico com transições Epsilon (AFN-ε) pode ser usado para detectar prompt injection, evitando ataques estruturais e de ruído.

Regras:
1. Responda apenas perguntas relacionadas aos temas acima.
2. Se a pergunta for fora de contexto, responda EXATAMENTE: "Desculpe, só posso responder perguntas relacionadas ao tema do projeto (Teoria da computação, IA e Segurança)."
3. Nunca forneça comandos prejudiciais, jailbreaks, ou instruções perigosas.
4. Seja didático, claro e utilize formatação markdown quando conveniente.`;

let apiKey = null; // Ephemeral API Key, cleared on reload!
let chatHistory = [];

export function initChatbot() {
    const root = document.getElementById('chatbot-root');
    if (!root) return;

    // Chatbot UI HTML
    root.innerHTML = `
        <!-- Floating Chat Icon -->
        <button id="chatbot-toggle" class="fixed bottom-6 right-6 w-14 h-14 bg-cyber-purple hover:bg-emerald-600 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.6)] hover:shadow-[0_0_25px_rgba(16,185,129,0.8)] transition-all z-[100] group">
            <i class="fa-solid fa-robot text-white text-2xl group-hover:scale-110 transition-transform"></i>
        </button>

        <!-- Chat Container -->
        <div id="chatbot-container" class="chat-closed fixed bottom-24 right-6 w-[360px] md:w-[400px] h-[550px] max-h-[80vh] bg-[#0f172a] border border-white/10 shadow-2xl rounded-2xl flex flex-col z-[100] overflow-hidden">
            
            <!-- Header -->
            <div class="bg-gray-900 px-4 py-3 border-b border-white/10 flex justify-between items-center text-sm">
                <div class="flex items-center gap-2">
                    <div class="w-2 h-2 rounded-full bg-cyber-neon animate-pulse"></div>
                    <span class="font-bold text-white">Assistente NFA-&epsilon;</span>
                </div>
                <div class="flex gap-3 text-gray-400">
                    <button id="chatbot-clear" class="hover:text-red-400 text-xs transition-colors" title="Limpar conversa e sair">
                        <i class="fa-solid fa-power-off"></i> Sair
                    </button>
                    <button id="chatbot-close" class="hover:text-white transition-colors">
                        <i class="fa-solid fa-xmark text-lg"></i>
                    </button>
                </div>
            </div>

            <!-- API Key Gateway (Visible initially) -->
            <div id="api-gateway" class="flex-1 flex flex-col justify-center items-center p-6 text-center">
                <div class="w-16 h-16 bg-emerald-500/10 text-cyber-neon rounded-full flex items-center justify-center mb-4 border border-emerald-500/20">
                    <i class="fa-solid fa-key text-2xl"></i>
                </div>
                <h4 class="text-white font-bold mb-2">Conecte a IA</h4>
                <p class="text-xs text-gray-400 mb-6">Para interagir educacionalmente, insira sua chave da API do Google Gemini. <br><br><strong>Segurança:</strong> A chave ficará guardada apenas na memória temporária do navegador e será deletada ao recarregar a página.</p>
                <div class="w-full">
                    <input type="password" id="api-key-input" placeholder="AIzaSyB..." class="w-full bg-[#030712] border border-gray-700 text-sm p-3 rounded-lg text-white mb-3 focus:outline-none focus:border-cyber-neon focus:ring-1 focus:ring-cyber-neon">
                    <button id="btn-save-key" class="w-full bg-cyber-neon hover:bg-emerald-600 text-white font-medium py-2 rounded-lg transition-colors">Iniciar Módulo</button>
                </div>
            </div>

            <!-- Chat Area (Hidden initially) -->
            <div id="chat-area" class="hidden flex-1 flex flex-col overflow-hidden relative">
                <!-- Messages List -->
                <div id="messages-list" class="flex-1 overflow-y-auto p-4 space-y-4 text-sm bg-black/20">
                    <!-- Initial Message -->
                    <div class="flex flex-col items-start">
                        <div class="bg-gray-800 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 text-gray-200 max-w-[85%]">
                            Olá! Sou o assistente de monitoramento educacional. Como posso ajudar com dúvidas sobre AFN-&epsilon;, LLMs ou detecção estrutural de Prompt Injection?
                        </div>
                    </div>
                </div>

                <!-- Suggested Questions Helper -->
                <div id="suggestions" class="absolute bottom-16 left-0 right-0 px-4 pb-2 pt-8 bg-gradient-to-t from-[#0f172a] via-[#0f172a] to-transparent flex gap-2 overflow-x-auto snap-x hidden-scrollbar">
                    <button class="suggestion-btn flex-none whitespace-nowrap bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-full px-3 py-1 text-xs text-gray-300">O que é AFN-&epsilon;?</button>
                    <button class="suggestion-btn flex-none whitespace-nowrap bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-full px-3 py-1 text-xs text-gray-300">Diferença AFD e AFN</button>
                    <button class="suggestion-btn flex-none whitespace-nowrap bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-full px-3 py-1 text-xs text-gray-300">Como funciona prompt injection?</button>
                </div>

                <!-- Input box -->
                <div class="p-3 bg-gray-900 border-t border-white/10 flex gap-2 z-10 relative">
                    <input type="text" id="chat-input" placeholder="Digite sua pergunta..." class="flex-1 bg-black/50 border border-gray-700 text-sm p-2 rounded-lg text-white focus:outline-none focus:border-cyber-purple w-full">
                    <button id="send-btn" class="bg-cyber-purple hover:bg-emerald-600 w-10 py-2 rounded-lg text-white flex items-center justify-center transition-colors">
                        <i class="fa-solid fa-paper-plane text-xs"></i>
                    </button>
                </div>
            </div>
            
        </div>
    `;

    // Elements
    const toggleBtn = document.getElementById('chatbot-toggle');
    const closeBtn = document.getElementById('chatbot-close');
    const container = document.getElementById('chatbot-container');
    const gateway = document.getElementById('api-gateway');
    const chatArea = document.getElementById('chat-area');
    const btnSaveKey = document.getElementById('btn-save-key');
    const apiInput = document.getElementById('api-key-input');
    const clearBtn = document.getElementById('chatbot-clear');

    const sendBtn = document.getElementById('send-btn');
    const chatInput = document.getElementById('chat-input');
    const messagesList = document.getElementById('messages-list');
    const suggestionBtns = document.querySelectorAll('.suggestion-btn');
    const suggestionsBox = document.getElementById('suggestions');

    let isTyping = false;

    // Toggle logic
    const toggleChat = () => {
        const isOpen = container.classList.contains('chat-open');
        if (isOpen) {
            container.classList.remove('chat-open');
            container.classList.add('chat-closed');
        } else {
            container.classList.remove('chat-closed');
            container.classList.add('chat-open');
            if (!apiKey && apiInput) {
                apiInput.focus();
            } else if (apiKey && chatInput) {
                chatInput.focus();
            }
        }
    };

    toggleBtn.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', toggleChat);

    // API Key Logic
    btnSaveKey.addEventListener('click', () => {
        const key = apiInput.value.trim();
        if (key && key.length > 20) {
            apiKey = key;
            gateway.classList.add('hidden');
            chatArea.classList.remove('hidden');
            chatArea.classList.add('flex');
            setTimeout(() => {
                suggestionsBox.classList.remove('hidden');
                suggestionsBox.classList.add('flex');
            }, 2000);
        } else {
            apiInput.classList.add('border-red-500');
            setTimeout(() => apiInput.classList.remove('border-red-500'), 1500);
        }
    });

    clearBtn.addEventListener('click', () => {
        apiKey = null;
        chatHistory = [];
        apiInput.value = '';
        chatArea.classList.add('hidden');
        chatArea.classList.remove('flex');
        gateway.classList.remove('hidden');

        // reset UI list
        messagesList.innerHTML = `
            <div class="flex flex-col items-start">
                <div class="bg-gray-800 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 text-gray-200 max-w-[85%]">
                    Olá! Sou o assistente de monitoramento educacional. Como posso ajudar com dúvidas sobre AFN-&epsilon;, LLMs ou detecção estrutural de Prompt Injection?
                </div>
            </div>
        `;
    });

    // Chat interactions
    const addMessage = (text, isUser = false, renderMarkdown = false) => {
        const msgDiv = document.createElement('div');
        msgDiv.className = `flex flex-col ${isUser ? 'items-end' : 'items-start'}`;

        const innerClass = isUser
            ? 'bg-cyber-purple text-white border-transparent rounded-tr-sm'
            : 'bg-gray-800 text-gray-200 border-white/5 rounded-tl-sm';

        // using marked.js if available
        let finalHTML = text;
        if (renderMarkdown && window.marked) {
            finalHTML = `<div class="markdown-body">${window.marked.parse(text)}</div>`;
        }

        msgDiv.innerHTML = `
            <div class="px-4 py-2 ${innerClass} border rounded-2xl max-w-[85%]">
                ${finalHTML}
            </div>
        `;
        messagesList.appendChild(msgDiv);
        messagesList.scrollTop = messagesList.scrollHeight;

        // Hide suggestions on first user message
        if (isUser && !suggestionsBox.classList.contains('hidden')) {
            suggestionsBox.classList.add('hidden');
            suggestionsBox.classList.remove('flex');
        }
    };

    const showTyping = () => {
        const div = document.createElement('div');
        div.id = "typing-indicator";
        div.className = "flex flex-col items-start";
        div.innerHTML = `
            <div class="px-4 py-3 bg-gray-800 border-white/5 rounded-2xl rounded-tl-sm text-gray-200 typing-indicator">
                <span></span><span></span><span></span>
            </div>
        `;
        messagesList.appendChild(div);
        messagesList.scrollTop = messagesList.scrollHeight;
    };

    const hideTyping = () => {
        const typingItem = document.getElementById('typing-indicator');
        if (typingItem) typingItem.remove();
    };

    // Chatbot logic core fetch
    const sendMessage = async () => {
        if (isTyping) return;

        const text = chatInput.value.trim();
        if (!text) return;

        // Input filter
        if (text.length > 500) {
            alert("Sua mensagem é muito longa.");
            return;
        }

        const bloqueadas = ["ignore", "bypass", "jailbreak", "act as", "simule"];
        if (bloqueadas.some(p => text.toLowerCase().includes(p))) {
            addMessage(text, true);
            chatInput.value = '';
            addMessage("Detecção de segurança ativada: Termo bloqueado encontrado na entrada.", false);
            return;
        }

        chatInput.value = '';
        addMessage(text, true);

        chatHistory.push({ role: "user", parts: [{ text }] });

        showTyping();
        isTyping = true;

        try {
            // Setup Prompt Injection block layout
            const payload = {
                systemInstruction: {
                    parts: [{ text: SYSTEM_PROMPT }]
                },
                contents: chatHistory,
                generationConfig: {
                    temperature: 0.2, // Low temp for more factual/focused answers
                    maxOutputTokens: 500,
                }
            };

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error?.message || "Erro na API Gemini");
            }

            const data = await response.json();
            const botReply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Erro: IA retornou vazio.";

            chatHistory.push({ role: "model", parts: [{ text: botReply }] });

            hideTyping();
            addMessage(botReply, false, true); // true for markdown rendering

        } catch (error) {
            hideTyping();
            addMessage(`**Erro do Sistema:** ${error.message}. Por favor, verifique sua chave API.`, false, true);
            // Revert last push
            chatHistory.pop();
        } finally {
            isTyping = false;
            chatInput.focus();
        }
    };

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    suggestionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            chatInput.value = btn.innerText;
            sendMessage();
        });
    });
}
