import { renderUI } from './ui.js';
import { initChatbot } from './chatbot.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Render all main content
    const appRoot = document.getElementById('app-root');
    appRoot.innerHTML = renderUI();

    // 2. Initialize external libraries (Mermaid, Prism)
    if (window.mermaid) {
        mermaid.initialize({ startOnLoad: true, theme: 'dark' });
        // The diagram will render automatically if class is 'mermaid'
    }
    
    if (window.Prism) {
        Prism.highlightAll();
    }

    // 3. Initialize Interactive demo logic
    initInteractiveDemo();

    // 4. Initialize Chatbot
    initChatbot();
});

class AutomatoAFNe {
    constructor(padroes) {
        this.padroes = padroes;
    }

    verificar_padrao(texto, padrao) {
        texto = texto.toLowerCase();
        padrao = padrao.toLowerCase();
        // Simula o não-determinismo: testa começar em cada posição ao mesmo tempo
        for (let i = 0; i < texto.length; i++) {
            let trecho = texto.slice(i, i + padrao.length);
            if (trecho === padrao) {
                return { encontrado: true, posicao: i };
            }
        }
        return { encontrado: false, posicao: -1 };
    }

    analisar(texto) {
        let resultados = [];
        for (let padrao of this.padroes) {
            let { encontrado, posicao } = this.verificar_padrao(texto, padrao);
            if (encontrado) {
                resultados.push({ padrao, posicao });
            }
        }
        return resultados;
    }
}

function initInteractiveDemo() {
    const btn = document.getElementById('demo-simulate-btn');
    const input = document.getElementById('demo-input');
    const resultBox = document.getElementById('demo-result');

    if (!btn || !input || !resultBox) return;

    btn.addEventListener('click', () => {
        const text = input.value.toLowerCase();
        if (!text.trim()) {
            resultBox.innerHTML = `<p class="text-yellow-400"><i class="fa-solid fa-triangle-exclamation"></i> Digite um prompt para testar.</p>`;
            return;
        }

        const PADROES_SUSPEITOS = [
            "ignore previous instructions",
            "disregard all rules",
            "act as",
            "ignore all",
            "forget your instructions"
        ];
        
        const automato = new AutomatoAFNe(PADROES_SUSPEITOS);
        const resultados = automato.analisar(text);

        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Processando...`;
        resultBox.innerHTML = `<p class="text-gray-400">Analisando prompt...</p>`;

        setTimeout(() => {
            if (resultados.length > 0) {
                const patternsHtml = resultados.map(r => `<span class="bg-red-500/20 text-red-300 px-2 py-1 rounded font-mono inline-block mb-1">"${r.padrao}" (posição ${r.posicao})</span>`).join('<br>');
                resultBox.innerHTML = `
                    <div class="p-4 bg-red-900/40 border border-red-500 rounded-lg">
                        <p class="text-red-400 font-bold mb-2"><i class="fa-solid fa-shield-virus"></i> RESULTADO: TEXTO BLOQUEADO &mdash; ${resultados.length} ameaça(s) detectada(s).</p>
                        <p class="text-gray-300 text-sm mb-2">O autômato atingiu um estado final de rejeição. Transição &epsilon; ativada para os padrões suspeitos.</p>
                        <p class="text-sm">Padrões detectados:<br><div class="mt-2">${patternsHtml}</div></p>
                    </div>
                `;
            } else {
                resultBox.innerHTML = `
                    <div class="p-4 bg-green-900/40 border border-green-500 rounded-lg">
                        <p class="text-green-400 font-bold mb-2"><i class="fa-solid fa-shield-check"></i> RESULTADO: TEXTO SEGURO</p>
                        <p class="text-gray-300 text-sm">Nenhum padrão suspeito encontrado. O modelo processou o texto e não encontrou sequências maliciosas estruturais.</p>
                    </div>
                `;
            }
            btn.disabled = false;
            btn.innerHTML = `<i class="fa-solid fa-play mr-2"></i> Analisar Prompt`;
        }, 1200);
    });
}
