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

        .kjams-user-turn {
            align-self: flex-end;
            max-width: 88%;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 0.28rem;
        }

        .kjams-msg {
            padding: 0.72rem 0.88rem;
            border-radius: 10px;
            font-size: 0.84rem;
            line-height: 1.5;
            word-wrap: break-word;
            white-space: pre-wrap;
        }

        .kjams-msg.bot {
            max-width: 86%;
            align-self: flex-start;
            background: #1a1a1a;
            color: #f0f0f0;
            border: 1px solid #2a2a2a;
            border-left: 3px solid #d4af37;
            white-space: normal;
        }

        .kjams-msg.user {
            background: #d4af37;
            color: #080808;
            font-weight: 500;
        }

        .kjams-msg.typing {
            color: #b8b8b8;
            font-style: italic;
        }

        /* Acciones Copiar / Editar en mensajes del usuario */
        .kjams-msg-actions {
            display: flex;
            gap: 0.35rem;
            opacity: 0.75;
            transition: opacity 0.2s ease;
        }

        .kjams-user-turn:hover .kjams-msg-actions {
            opacity: 1;
        }

        .kjams-action-btn {
            background: #161616;
            border: 1px solid #2e2e2e;
            color: #b0b0b0;
            font-size: 0.7rem;
            padding: 0.18rem 0.48rem;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.18s ease;
        }

        .kjams-action-btn:hover {
            border-color: #d4af37;
            color: #d4af37;
        }

        /* Modo edición inline */
        .kjams-edit-box {
            width: 100%;
            min-width: 240px;
            background: #181818;
            border: 1px solid #d4af37;
            border-radius: 10px;
            padding: 0.55rem;
            display: flex;
            flex-direction: column;
            gap: 0.45rem;
        }

        .kjams-edit-textarea {
            width: 100%;
            background: #0d0d0d;
            border: 1px solid #333;
            color: #f0f0f0;
            border-radius: 6px;
            padding: 0.48rem 0.6rem;
            font-size: 0.83rem;
            line-height: 1.4;
            resize: vertical;
            min-height: 62px;
            outline: none;
        }

        .kjams-edit-textarea:focus {
            border-color: #d4af37;
        }

        .kjams-edit-controls {
            display: flex;
            justify-content: flex-end;
            gap: 0.4rem;
        }

        .kjams-btn-cancel {
            background: transparent;
            border: 1px solid #3a3a3a;
            color: #bdbdbd;
            padding: 0.28rem 0.65rem;
            border-radius: 5px;
            font-size: 0.75rem;
            cursor: pointer;
        }

        .kjams-btn-cancel:hover {
            border-color: #777;
            color: #fff;
        }

        .kjams-btn-save {
            background: #d4af37;
            border: none;
            color: #080808;
            font-weight: 700;
            padding: 0.28rem 0.72rem;
            border-radius: 5px;
            font-size: 0.75rem;
            cursor: pointer;
        }

        .kjams-btn-save:hover {
            background: #f2cf5b;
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
    // 3. LÓGICA DE IA + COPIAR / EDITAR + SUPABASE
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
    let turnos = []; // [{ userText, botText, userEl, botEl }]
    let yaSaludo = false;
    let enviando = false;

    function escaparHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatearRespuestaIA(texto) {
        let limpio = escaparHtml(texto);
        limpio = limpio.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        limpio = limpio.replace(/\*(.+?)\*/g, '<em>$1</em>');
        limpio = limpio.replace(/(#[a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)/g, '<span style="color:#f2cf5b;font-weight:600;">$1</span>');
        limpio = limpio.replace(/\n/g, '<br>');
        return limpio;
    }

    async function sincronizarConocimiento() {
        if (!SUPABASE_URL.startsWith('http')) return;
        try {
            const resp = await fetch(`${SUPABASE_URL}/rest/v1/COMENTARIO?select=nombre,mensaje,etiquetas,created_at&order=created_at.desc&limit=50`, {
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

    function obtenerHistorialParaAPI() {
        const historial = [];
        turnos.forEach(t => {
            historial.push({ role: 'user', text: t.userText });
            if (t.botText) historial.push({ role: 'model', text: t.botText });
        });
        return historial;
    }

    function crearMensajeBot(htmlContenido, esTyping = false) {
        const div = document.createElement('div');
        div.className = `kjams-msg bot${esTyping ? ' typing' : ''}`;
        div.innerHTML = htmlContenido;
        messagesBox.appendChild(div);
        messagesBox.scrollTop = messagesBox.scrollHeight;
        return div;
    }

    function renderizarBurbujaUsuario(turno) {
        turno.userEl.innerHTML = '';

        const burbuja = document.createElement('div');
        burbuja.className = 'kjams-msg user';
        burbuja.textContent = turno.userText;

        const acciones = document.createElement('div');
        acciones.className = 'kjams-msg-actions';

        const btnCopiar = document.createElement('button');
        btnCopiar.type = 'button';
        btnCopiar.className = 'kjams-action-btn';
        btnCopiar.textContent = '📋 Copiar';
        btnCopiar.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(turno.userText);
                btnCopiar.textContent = '✓ Copiado';
                setTimeout(() => { btnCopiar.textContent = '📋 Copiar'; }, 1500);
            } catch {
                btnCopiar.textContent = 'Error al copiar';
                setTimeout(() => { btnCopiar.textContent = '📋 Copiar'; }, 1500);
            }
        });

        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.className = 'kjams-action-btn';
        btnEditar.textContent = '✏️ Editar';
        btnEditar.addEventListener('click', () => {
            if (enviando) return;
            activarEdicionInline(turno);
        });

        acciones.appendChild(btnCopiar);
        acciones.appendChild(btnEditar);
        turno.userEl.appendChild(burbuja);
        turno.userEl.appendChild(acciones);
    }

    function activarEdicionInline(turno) {
        turno.userEl.innerHTML = '';

        const box = document.createElement('div');
        box.className = 'kjams-edit-box';

        const textarea = document.createElement('textarea');
        textarea.className = 'kjams-edit-textarea';
        textarea.value = turno.userText;

        const controls = document.createElement('div');
        controls.className = 'kjams-edit-controls';

        const btnCancelar = document.createElement('button');
        btnCancelar.type = 'button';
        btnCancelar.className = 'kjams-btn-cancel';
        btnCancelar.textContent = 'Cancelar';
        btnCancelar.addEventListener('click', () => {
            renderizarBurbujaUsuario(turno);
        });

        const btnGuardar = document.createElement('button');
        btnGuardar.type = 'button';
        btnGuardar.className = 'kjams-btn-save';
        btnGuardar.textContent = 'Guardar y enviar';
        btnGuardar.addEventListener('click', () => {
            const nuevoTexto = textarea.value.trim();
            if (!nuevoTexto) return;
            if (nuevoTexto === turno.userText) {
                renderizarBurbujaUsuario(turno);
                return;
            }
            regenerarDesdeTurno(turno, nuevoTexto);
        });

        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                btnGuardar.click();
            } else if (e.key === 'Escape') {
                btnCancelar.click();
            }
        });

        controls.appendChild(btnCancelar);
        controls.appendChild(btnGuardar);
        box.appendChild(textarea);
        box.appendChild(controls);
        turno.userEl.appendChild(box);

        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    }

    async function consultarIA(preguntaUsuario) {
        await sincronizarConocimiento();
        const conocimientoComunidad = construirContextoTexto();

        const resp = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mensaje: preguntaUsuario,
                historial: obtenerHistorialParaAPI(),
                conocimientoComunidad
            })
        });

        const data = await resp.json();
        if (!resp.ok) {
            throw new Error(data.error || 'No se pudo conectar con la IA');
        }
        return data.respuesta;
    }

    function construirHtmlRespuestaBot(respuestaIA) {
        return `
            ${formatearRespuestaIA(respuestaIA)}
            <div style="margin-top:6px;">
                <a href="foro.html" class="kjams-link-btn">💬 Foro</a>
                <a href="cerebro.html" class="kjams-link-btn">🧠 Cerebro Digital</a>
            </div>
        `;
    }

    function construirHtmlError(err) {
        const esLocalSinApi = window.location.port === '5500' || window.location.protocol === 'file:';
        return esLocalSinApi
            ? 'Estás en Live Server local, donde <code>/api/chat</code> aún no corre. Súbelo a <strong>Vercel</strong> o ejecuta <code>npx vercel dev</code> para probar la IA en vivo.'
            : `Hubo un inconveniente al conectar con la IA: <em>${escaparHtml(err.message)}</em>.`;
    }

    async function regenerarDesdeTurno(turnoEditado, nuevoTexto) {
        const idx = turnos.indexOf(turnoEditado);
        if (idx === -1 || enviando) return;

        // Eliminar del DOM la respuesta anterior de este turno y todos los turnos siguientes
        if (turnoEditado.botEl) turnoEditado.botEl.remove();
        for (let i = idx + 1; i < turnos.length; i++) {
            if (turnos[i].userEl) turnos[i].userEl.remove();
            if (turnos[i].botEl) turnos[i].botEl.remove();
        }

        // Recortar historial hasta justo antes del turno editado
        turnos = turnos.slice(0, idx);

        turnoEditado.userText = nuevoTexto;
        turnoEditado.botText = '';
        turnoEditado.botEl = null;
        renderizarBurbujaUsuario(turnoEditado);

        enviando = true;
        chatInput.disabled = true;
        sendBtn.disabled = true;

        const nodoPensando = crearMensajeBot('🤖KJAMSencia está reevaluando tu consulta...', true);

        try {
            const respuestaIA = await consultarIA(nuevoTexto);
            nodoPensando.remove();

            const botEl = crearMensajeBot(construirHtmlRespuestaBot(respuestaIA));
            turnoEditado.botText = respuestaIA;
            turnoEditado.botEl = botEl;
            turnos.push(turnoEditado);
        } catch (err) {
            nodoPensando.remove();
            const botEl = crearMensajeBot(construirHtmlError(err));
            turnoEditado.botEl = botEl;
            turnos.push(turnoEditado);
        } finally {
            enviando = false;
            chatInput.disabled = false;
            sendBtn.disabled = false;
            chatInput.focus();
        }
    }

    async function manejarEnvio(texto) {
        const limpio = texto.trim();
        if (!limpio || enviando) return;

        const userWrapper = document.createElement('div');
        userWrapper.className = 'kjams-user-turn';

        const nuevoTurno = {
            userText: limpio,
            botText: '',
            userEl: userWrapper,
            botEl: null
        };

        renderizarBurbujaUsuario(nuevoTurno);
        messagesBox.appendChild(userWrapper);
        messagesBox.scrollTop = messagesBox.scrollHeight;

        chatInput.value = '';
        enviando = true;
        chatInput.disabled = true;
        sendBtn.disabled = true;

        const nodoPensando = crearMensajeBot('🤖KJAMSencia está analizando tu consulta...', true);

        try {
            const respuestaIA = await consultarIA(limpio);
            nodoPensando.remove();

            const botEl = crearMensajeBot(construirHtmlRespuestaBot(respuestaIA));
            nuevoTurno.botText = respuestaIA;
            nuevoTurno.botEl = botEl;
            turnos.push(nuevoTurno);
        } catch (err) {
            nodoPensando.remove();
            const botEl = crearMensajeBot(construirHtmlError(err));
            nuevoTurno.botEl = botEl;
            turnos.push(nuevoTurno);
        } finally {
            enviando = false;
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
                crearMensajeBot(
                    `¡Hola! Soy tu agente favorito <strong>🤖KJAMSencia</strong>, impulsado por IA.<br>Pregúntame cualquier duda sobre perfumes, notas olfativas o sobre los apuntes de nuestra comunidad.`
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