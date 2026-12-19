(() => {
    // =========================================================
    // CONFIGURACIÓN DE SUPABASE (Usa tus mismas credenciales)
    // =========================================================
    const SUPABASE_URL = 'https://inuapjmbwtzavjgevnfw.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_gDZnHwhR9FCB87GcjVdlbw_zFpmwvJA';

    if (document.getElementById('kjams-chatbot-root')) return;

    // =========================================================
    // 1. ESTILOS AISLADOS DEL COMPONENTE
    // =========================================================
    const estilos = `
        #kjams-chatbot-root * {
            box-sizing: border-box;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .kjams-launcher {
            position: fixed;
            bottom: 22px;
            right: 22px;
            z-index: 9999;
            background: linear-gradient(135deg, #161616 0%, #0b0b0b 100%);
            color: #f0f0f0;
            border: 1.5px solid #d4af37;
            border-radius: 999px;
            padding: 0.72rem 1.15rem;
            display: flex;
            align-items: center;
            gap: 0.55rem;
            cursor: pointer;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.8), 0 0 14px rgba(212, 175, 55, 0.22);
            transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
            font-size: 0.9rem;
            font-weight: 600;
            letter-spacing: 0.3px;
        }

        .kjams-launcher:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.9), 0 0 20px rgba(212, 175, 55, 0.42);
            background: #1d1d1d;
        }

        .kjams-launcher-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #4ade80;
            box-shadow: 0 0 8px #4ade80;
        }

        .kjams-window {
            position: fixed;
            bottom: 82px;
            right: 22px;
            width: 380px;
            max-width: calc(100vw - 24px);
            height: 520px;
            max-height: calc(100vh - 105px);
            background: rgba(14, 14, 14, 0.97);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(212, 175, 55, 0.45);
            border-radius: 12px;
            display: none;
            flex-direction: column;
            overflow: hidden;
            z-index: 9999;
            box-shadow: 0 18px 45px rgba(0, 0, 0, 0.92);
        }

        .kjams-window.abierto {
            display: flex;
            animation: kjamsFadeUp 0.22s ease;
        }

        @keyframes kjamsFadeUp {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .kjams-header {
            background: #161616;
            border-bottom: 1px solid #292929;
            padding: 0.85rem 1rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .kjams-header-info {
            display: flex;
            flex-direction: column;
        }

        .kjams-header-title {
            color: #d4af37;
            font-weight: 700;
            font-size: 0.95rem;
            display: flex;
            align-items: center;
            gap: 0.4rem;
        }

        .kjams-header-sub {
            color: #9a9a9a;
            font-size: 0.72rem;
            margin-top: 2px;
        }

        .kjams-close {
            background: none;
            border: none;
            color: #9a9a9a;
            font-size: 1.1rem;
            cursor: pointer;
            padding: 0.2rem 0.45rem;
            border-radius: 4px;
            transition: color 0.2s;
        }

        .kjams-close:hover {
            color: #d4af37;
        }

        .kjams-messages {
            flex: 1;
            padding: 1rem;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
            scroll-behavior: smooth;
        }

        .kjams-msg {
            max-width: 86%;
            padding: 0.72rem 0.88rem;
            border-radius: 10px;
            font-size: 0.84rem;
            line-height: 1.5;
            word-wrap: break-word;
        }

        .kjams-msg.bot {
            align-self: flex-start;
            background: #1a1a1a;
            color: #f0f0f0;
            border: 1px solid #2a2a2a;
            border-left: 3px solid #d4af37;
        }

        .kjams-msg.user {
            align-self: flex-end;
            background: #d4af37;
            color: #080808;
            font-weight: 500;
        }

        .kjams-msg.typing {
            color: #b8b8b8;
            font-style: italic;
        }

        .kjams-link-btn {
            display: inline-block;
            margin-top: 0.55rem;
            margin-right: 0.4rem;
            background: transparent;
            border: 1px solid #d4af37;
            color: #d4af37;
            text-decoration: none;
            padding: 0.3rem 0.62rem;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 600;
            transition: 0.2s;
        }

        .kjams-link-btn:hover {
            background: #d4af37;
            color: #080808;
        }

        .kjams-chips {
            padding: 0.45rem 0.75rem;
            display: flex;
            gap: 0.4rem;
            overflow-x: auto;
            border-top: 1px solid #222;
            background: #111;
            scrollbar-width: none;
        }

        .kjams-chips::-webkit-scrollbar {
            display: none;
        }

        .kjams-chip {
            white-space: nowrap;
            background: #1b1b1b;
            border: 1px solid #333;
            color: #d4af37;
            padding: 0.3rem 0.62rem;
            border-radius: 999px;
            font-size: 0.74rem;
            cursor: pointer;
            transition: 0.2s;
        }

        .kjams-chip:hover {
            border-color: #d4af37;
            background: rgba(212, 175, 55, 0.14);
        }

        .kjams-form {
            display: flex;
            gap: 0.45rem;
            padding: 0.7rem;
            background: #141414;
            border-top: 1px solid #262626;
        }

        .kjams-input {
            flex: 1;
            background: #0c0c0c;
            border: 1px solid #333;
            color: #f0f0f0;
            padding: 0.52rem 0.75rem;
            border-radius: 6px;
            font-size: 0.83rem;
            outline: none;
        }

        .kjams-input:focus {
            border-color: #d4af37;
        }

        .kjams-send {
            background: #d4af37;
            color: #080808;
            border: none;
            border-radius: 6px;
            padding: 0 0.9rem;
            font-weight: 700;
            cursor: pointer;
            font-size: 0.88rem;
            transition: background 0.2s;
        }

        .kjams-send:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        .kjams-send:hover:not(:disabled) {
            background: #f2cf5b;
        }

        @media (max-width: 480px) {
            .kjams-window {
                right: 12px;
                bottom: 76px;
                height: 460px;
            }
            .kjams-launcher {
                right: 14px;
                bottom: 16px;
            }
        }
    `;

    const styleTag = document.createElement('style');
    styleTag.textContent = estilos;
    document.head.appendChild(styleTag);

    // =========================================================
    // 2. ESTRUCTURA HTML DEL WIDGET FLOTANTE
    // =========================================================
    const root = document.createElement('div');
    root.id = 'kjams-chatbot-root';
    root.innerHTML = `
        <button type="button" class="kjams-launcher" id="kjams-toggle-btn" aria-label="Abrir asistente KJAMSencia">
            <span class="kjams-launcher-dot"></span>
            <span>🤖KJAMSencia</span>
        </button>

        <section class="kjams-window" id="kjams-window" aria-label="Chat con KJAMSencia">
            <header class="kjams-header">
                <div class="kjams-header-info">
                    <span class="kjams-header-title">🤖KJAMSencia</span>
                    <span class="kjams-header-sub">IA Olfativa &amp; Base de Conocimiento</span>
                </div>
                <button type="button" class="kjams-close" id="kjams-close-btn" title="Cerrar">✕</button>
            </header>

            <div class="kjams-messages" id="kjams-messages"></div>

            <div class="kjams-chips" id="kjams-chips">
                <button type="button" class="kjams-chip" data-query="¿Qué perfume me recomiendas para uso diario?">🌿 Perfume diario</button>
                <button type="button" class="kjams-chip" data-query="¿Qué opina la comunidad en los últimos apuntes?">💬 Resumen comunidad</button>
                <button type="button" class="kjams-chip" data-query="¿Qué es una nota amaderada vs cítrica?">✨ Notas olfativas</button>
                <button type="button" class="kjams-chip" data-query="¿Cómo uso el Cerebro Digital?">🧠 Cerebro Digital</button>
            </div>

            <form class="kjams-form" id="kjams-form">
                <input type="text" class="kjams-input" id="kjams-input" placeholder="Escribe tu pregunta o duda..." autocomplete="off" required>
                <button type="submit" class="kjams-send" id="kjams-send-btn" title="Enviar">➤</button>
            </form>
        </section>
    `;
    document.body.appendChild(root);

    // =========================================================
    // 3. LÓGICA DE IA + CONTEXTO DE SUPABASE
    // =========================================================
    const toggleBtn = document.getElementById('kjams-toggle-btn');
    const closeBtn = document.getElementById('kjams-close-btn');
    const chatWindow = document.getElementById('kjams-window');
    const messagesBox = document.getElementById('kjams-messages');
    const chatForm = document.getElementById('kjams-form');
    const chatInput = document.getElementById('kjams-input');
    const sendBtn = document.getElementById('kjams-send-btn');
    const chipsContainer = document.getElementById('kjams-chips');

    let baseConocimiento = [];
    let historialChat = [];
    let yaSaludo = false;

    function escaparHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatearRespuestaIA(texto) {
        let limpio = escaparHtml(texto);
        // Negritas **texto**
        limpio = limpio.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        // Cursivas *texto*
        limpio = limpio.replace(/\*(.+?)\*/g, '<em>$1</em>');
        // Hashtags resaltados en dorado
        limpio = limpio.replace(/(#[a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)/g, '<span style="color:#f2cf5b;font-weight:600;">$1</span>');
        // Saltos de línea
        limpio = limpio.replace(/\n/g, '<br>');
        return limpio;
    }

    async function sincronizarConocimiento() {
        if (!SUPABASE_URL.startsWith('http')) return;
        try {
            const resp = await fetch(`${SUPABASE_URL}/rest/v1/COMENTARIO?select=nombre,mensaje,etiquetas,created_at&order=created_at.desc&limit=25`, {
                headers: {
                    apikey: SUPABASE_KEY,
                    Authorization: `Bearer ${SUPABASE_KEY}`
                }
            });
            if (resp.ok) {
                const data = await resp.json();
                if (Array.isArray(data)) baseConocimiento = data;
            }
        } catch (err) {
            console.warn('KJAMSencia: error sincronizando Supabase:', err);
        }
    }

    function construirContextoTexto() {
        if (baseConocimiento.length === 0) return '';
        return baseConocimiento
            .map(c => {
                const tags = Array.isArray(c.etiquetas) && c.etiquetas.length ? ` [Etiquetas: ${c.etiquetas.join(', ')}]` : '';
                return `- ${c.nombre || 'Anónimo'}: "${c.mensaje}"${tags}`;
            })
            .join('\n');
    }

    function agregarMensaje(htmlContenido, remitente = 'bot', esTyping = false) {
        const div = document.createElement('div');
        div.className = `kjams-msg ${remitente}${esTyping ? ' typing' : ''}`;
        div.innerHTML = htmlContenido;
        messagesBox.appendChild(div);
        messagesBox.scrollTop = messagesBox.scrollHeight;
        return div;
    }

    async function consultarIA(preguntaUsuario) {
        await sincronizarConocimiento();
        const conocimientoComunidad = construirContextoTexto();

        const resp = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mensaje: preguntaUsuario,
                historial: historialChat,
                conocimientoComunidad
            })
        });

        const data = await resp.json();
        if (!resp.ok) {
            throw new Error(data.error || 'No se pudo conectar con la IA');
        }
        return data.respuesta;
    }

    async function manejarEnvio(texto) {
        const limpio = texto.trim();
        if (!limpio) return;

        agregarMensaje(escaparHtml(limpio), 'user');
        chatInput.value = '';
        chatInput.disabled = true;
        sendBtn.disabled = true;

        const nodoPensando = agregarMensaje('🤖KJAMSencia está analizando tu consulta...', 'bot', true);

        try {
            const respuestaIA = await consultarIA(limpio);
            nodoPensando.remove();

            const htmlFinal = `
                ${formatearRespuestaIA(respuestaIA)}
                <div style="margin-top:6px;">
                    <a href="foro.html" class="kjams-link-btn">💬 Foro</a>
                    <a href="cerebro.html" class="kjams-link-btn">🧠 Cerebro Digital</a>
                </div>
            `;
            agregarMensaje(htmlFinal, 'bot');

            historialChat.push({ role: 'user', text: limpio });
            historialChat.push({ role: 'model', text: respuestaIA });
        } catch (err) {
            nodoPensando.remove();
            console.error('Error KJAMSencia IA:', err);

            // Aviso claro si se prueba en Live Server local (sin serverless /api/chat)
            const esLocalSinApi = window.location.port === '5500' || window.location.protocol === 'file:';
            const detalle = esLocalSinApi
                ? 'Estás en Live Server local, donde <code>/api/chat</code> aún no corre. Súbelo a <strong>Vercel</strong> (con <code>GEMINI_API_KEY</code> configurada) o ejecuta <code>vercel dev</code> para probar la IA en vivo.'
                : `Hubo un inconveniente al conectar con la IA: <em>${escaparHtml(err.message)}</em>.`;

            agregarMensaje(detalle, 'bot');
        } finally {
            chatInput.disabled = false;
            sendBtn.disabled = false;
            chatInput.focus();
        }
    }

    toggleBtn.addEventListener('click', async () => {
        chatWindow.classList.toggle('abierto');
        if (chatWindow.classList.contains('abierto')) {
            chatInput.focus();
            if (!yaSaludo) {
                yaSaludo = true;
                await sincronizarConocimiento();
                agregarMensaje(
                    `¡Hola! Soy <strong>🤖KJAMSencia</strong>, impulsado por IA.<br>Pregúntame cualquier duda sobre perfumes, notas olfativas o sobre los <strong>${baseConocimiento.length}</strong> apuntes de nuestra comunidad.`,
                    'bot'
                );
            }
        }
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.remove('abierto');
    });

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        manejarEnvio(chatInput.value);
    });

    chipsContainer.addEventListener('click', (e) => {
        const chip = e.target.closest('.kjams-chip');
        if (chip) manejarEnvio(chip.dataset.query);
    });
})();