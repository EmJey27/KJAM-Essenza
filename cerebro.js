const supabaseUrl = 'https://inuapjmbwtzavjgevnfw.supabase.co';
const supabaseKey = 'sb_publishable_gDZnHwhR9FCB87GcjVdlbw_zFpmwvJA';
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

const canvas = document.getElementById('canvas-cerebro');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip-cerebro');
const inspectorPanel = document.getElementById('inspector-panel');
const inspectorTipo = document.getElementById('inspector-tipo');
const inspectorContenido = document.getElementById('inspector-contenido');
const inputBuscar = document.getElementById('buscar-nodo');

let comentariosData = [];
let nodos = [];
let aristas = [];

// Cámara (Pan & Zoom estilo Obsidian)
let camara = { x: 0, y: 0, zoom: 1 };
let arrastrandoMapa = false;
let inicioArrastreMapa = { x: 0, y: 0 };

let nodoHover = null;
let nodoArrastrando = null;
let nodoSeleccionado = null;
let filtroBusqueda = '';

function ajustarCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
ajustarCanvas();
window.addEventListener('resize', ajustarCanvas);

async function cargarCerebro() {
    const { data, error } = await supabaseClient
        .from('COMENTARIO')
        .select('*')
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Error cargando datos:', error);
        return;
    }

    comentariosData = data || [];
    construirRed(comentariosData);

    // Si había un nodo abierto en el inspector, refrescarlo con las respuestas nuevas
    if (nodoSeleccionado) {
        const actualizado = nodos.find(n => n.uid === nodoSeleccionado.uid);
        if (actualizado) abrirInspector(actualizado);
    }
}

function construirRed(data) {
    const previas = new Map(nodos.map(n => [n.uid, { x: n.x, y: n.y }]));
    nodos = [];
    aristas = [];

    const etiquetasUnicas = new Set();

    // 1. Crear nodos de comentarios y respuestas
    data.forEach((c, idx) => {
        const esRespuesta = Boolean(c.respuesta_a);
        const uid = `post-${c.id}`;
        const pos = previas.get(uid);
        const angulo = (idx / Math.max(data.length, 1)) * Math.PI * 2;
        const radioSpawn = 160 + (idx % 3) * 55;

        const tags = Array.isArray(c.etiquetas) ? c.etiquetas : [];
        tags.forEach(t => etiquetasUnicas.add(t));

        nodos.push({
            uid,
            tipo: esRespuesta ? 'respuesta' : 'apunte',
            comentario: c,
            label: c.nombre || 'Anónimo',
            x: pos ? pos.x : Math.cos(angulo) * radioSpawn,
            y: pos ? pos.y : Math.sin(angulo) * radioSpawn,
            vx: 0,
            vy: 0,
            radio: esRespuesta ? 8 : 11
        });
    });

    // 2. Crear nodos centrales para cada Etiqueta (#tema)
    const listaTags = Array.from(etiquetasUnicas);
    listaTags.forEach((tag, idx) => {
        const uid = `tag-${tag}`;
        const pos = previas.get(uid);
        const angulo = (idx / Math.max(listaTags.length, 1)) * Math.PI * 2;

        nodos.push({
            uid,
            tipo: 'tag',
            tag,
            label: tag,
            x: pos ? pos.x : Math.cos(angulo) * 95,
            y: pos ? pos.y : Math.sin(angulo) * 95,
            vx: 0,
            vy: 0,
            radio: 14
        });
    });

    // 3. Crear aristas (Post -> Tag y Respuesta -> Post Padre)
    data.forEach(c => {
        const nodoPost = nodos.find(n => n.uid === `post-${c.id}`);
        if (!nodoPost) return;

        if (c.respuesta_a) {
            const nodoPadre = nodos.find(n => n.uid === `post-${Number(c.respuesta_a)}`);
            if (nodoPadre) {
                aristas.push({ source: nodoPadre, target: nodoPost, tipo: 'respuesta' });
            }
        }

        const tags = Array.isArray(c.etiquetas) ? c.etiquetas : [];
        tags.forEach(tag => {
            const nodoTag = nodos.find(n => n.uid === `tag-${tag}`);
            if (nodoTag) {
                aristas.push({ source: nodoPost, target: nodoTag, tipo: 'tag' });
            }
        });
    });
}

function simularFisica() {
    const repulsion = 2600;
    const distIdeal = 125;
    const kResorte = 0.012;
    const gravedad = 0.0045;
    const damping = 0.85;

    for (let i = 0; i < nodos.length; i++) {
        for (let j = i + 1; j < nodos.length; j++) {
            const a = nodos[i];
            const b = nodos[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distSq = dx * dx + dy * dy + 1;
            const dist = Math.sqrt(distSq);
            const f = repulsion / distSq;

            const fx = (dx / dist) * f;
            const fy = (dy / dist) * f;
            a.vx -= fx;
            a.vy -= fy;
            b.vx += fx;
            b.vy += fy;
        }
    }

    aristas.forEach(ar => {
        const dx = ar.target.x - ar.source.x;
        const dy = ar.target.y - ar.source.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const diff = dist - distIdeal;
        const fx = (dx / dist) * diff * kResorte;
        const fy = (dy / dist) * diff * kResorte;

        ar.source.vx += fx;
        ar.source.vy += fy;
        ar.target.vx -= fx;
        ar.target.vy -= fy;
    });

    nodos.forEach(n => {
        if (n === nodoArrastrando) return;
        n.vx += -n.x * gravedad;
        n.vy += -n.y * gravedad;
        n.vx *= damping;
        n.vy *= damping;
        n.x += n.vx;
        n.y += n.vy;
    });
}

function coincideBusqueda(n) {
    if (!filtroBusqueda) return true;
    const q = filtroBusqueda.toLowerCase();
    if (n.label.toLowerCase().includes(q)) return true;
    if (n.comentario) {
        const texto = (n.comentario.mensaje || '').toLowerCase();
        const tags = (n.comentario.etiquetas || []).join(' ').toLowerCase();
        return texto.includes(q) || tags.includes(q);
    }
    return false;
}

function dibujar() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2 + camara.x, h / 2 + camara.y);
    ctx.scale(camara.zoom, camara.zoom);

    const foco = nodoHover || nodoSeleccionado;
    const vecinos = new Set();
    if (foco) {
        vecinos.add(foco.uid);
        aristas.forEach(ar => {
            if (ar.source.uid === foco.uid) vecinos.add(ar.target.uid);
            if (ar.target.uid === foco.uid) vecinos.add(ar.source.uid);
        });
    }

    // Aristas
    aristas.forEach(ar => {
        const activa = foco && (ar.source.uid === foco.uid || ar.target.uid === foco.uid);
        ctx.beginPath();
        ctx.moveTo(ar.source.x, ar.source.y);
        ctx.lineTo(ar.target.x, ar.target.y);

        if (activa) {
            ctx.strokeStyle = '#f2cf5b';
            ctx.lineWidth = 2 / camara.zoom;
        } else if (ar.tipo === 'tag') {
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
            ctx.lineWidth = 1.1 / camara.zoom;
        } else {
            ctx.strokeStyle = 'rgba(110, 168, 254, 0.28)';
            ctx.lineWidth = 1.1 / camara.zoom;
        }
        ctx.stroke();
    });

    // Nodos
    nodos.forEach(n => {
        const esFoco = foco && foco.uid === n.uid;
        const esVecino = vecinos.has(n.uid);
        const match = coincideBusqueda(n);
        const atenuado = (foco && !esVecino) || (!match);

        ctx.beginPath();
        ctx.arc(n.x, n.y, esFoco ? n.radio + 3 : n.radio, 0, Math.PI * 2);

        if (n.tipo === 'tag') {
            ctx.fillStyle = atenuado ? 'rgba(212, 175, 55, 0.2)' : '#d4af37';
        } else if (n.tipo === 'respuesta') {
            ctx.fillStyle = atenuado ? 'rgba(110, 168, 254, 0.2)' : '#6ea8fe';
        } else {
            ctx.fillStyle = atenuado ? 'rgba(230, 230, 230, 0.2)' : '#f0f0f0';
        }

        ctx.fill();
        ctx.lineWidth = (esFoco ? 2.5 : 1.3) / camara.zoom;
        ctx.strokeStyle = esFoco ? '#ffffff' : '#080808';
        ctx.stroke();

        // Texto debajo del nodo
        ctx.font = `${n.tipo === 'tag' ? 'bold ' : ''}${Math.max(11, 12 / camara.zoom)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = atenuado ? 'rgba(220,220,220,0.22)' : (n.tipo === 'tag' ? '#f2cf5b' : '#e6e6e6');
        ctx.fillText(n.label, n.x, n.y + n.radio + 15);
    });

    ctx.restore();
}

function animar() {
    simularFisica();
    dibujar();
    requestAnimationFrame(animar);
}
animar();

// Conversión de coordenadas pantalla -> mundo del grafo
function pantallaAMundo(clientX, clientY) {
    const x = (clientX - window.innerWidth / 2 - camara.x) / camara.zoom;
    const y = (clientY - window.innerHeight / 2 - camara.y) / camara.zoom;
    return { x, y };
}

function detectarNodo(clientX, clientY) {
    const { x, y } = pantallaAMundo(clientX, clientY);
    for (let i = nodos.length - 1; i >= 0; i--) {
        const n = nodos[i];
        const dx = x - n.x;
        const dy = y - n.y;
        if (Math.sqrt(dx * dx + dy * dy) <= n.radio + 6) return n;
    }
    return null;
}

// Eventos de Mouse (Hover, Drag nodo, Pan fondo, Zoom rueda, Clic)
let seMovioMouse = false;

canvas.addEventListener('mousedown', (e) => {
    seMovioMouse = false;
    const n = detectarNodo(e.clientX, e.clientY);
    if (n) {
        nodoArrastrando = n;
    } else {
        arrastrandoMapa = true;
        inicioArrastreMapa = { x: e.clientX - camara.x, y: e.clientY - camara.y };
    }
});

window.addEventListener('mousemove', (e) => {
    seMovioMouse = true;

    if (nodoArrastrando) {
        const { x, y } = pantallaAMundo(e.clientX, e.clientY);
        nodoArrastrando.x = x;
        nodoArrastrando.y = y;
        nodoArrastrando.vx = 0;
        nodoArrastrando.vy = 0;
        return;
    }

    if (arrastrandoMapa) {
        camara.x = e.clientX - inicioArrastreMapa.x;
        camara.y = e.clientY - inicioArrastreMapa.y;
        return;
    }

    const n = detectarNodo(e.clientX, e.clientY);
    nodoHover = n;

    if (n) {
        canvas.style.cursor = 'pointer';
        if (n.tipo === 'tag') {
            const total = aristas.filter(a => a.target.uid === n.uid).length;
            tooltip.innerHTML = `<strong style="color:#d4af37;">${n.tag}</strong><br><span style="color:#ccc;">${total} apunte(s) conectado(s)</span>`;
        } else {
            const c = n.comentario;
            const extracto = c.mensaje.length > 90 ? c.mensaje.slice(0, 90) + '...' : c.mensaje;
            tooltip.innerHTML = `<strong>${c.nombre}</strong><br><span style="color:#ccc;">${extracto}</span>`;
        }
        tooltip.style.display = 'block';
        tooltip.style.left = Math.min(e.clientX + 14, window.innerWidth - 280) + 'px';
        tooltip.style.top = Math.min(e.clientY + 14, window.innerHeight - 90) + 'px';
    } else {
        canvas.style.cursor = 'grab';
        tooltip.style.display = 'none';
    }
});

window.addEventListener('mouseup', () => {
    nodoArrastrando = null;
    arrastrandoMapa = false;
});

canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    camara.zoom = Math.min(Math.max(camara.zoom * factor, 0.35), 2.8);
}, { passive: false });

canvas.addEventListener('click', (e) => {
    if (seMovioMouse && nodoArrastrando) return;
    const n = detectarNodo(e.clientX, e.clientY);
    if (n) {
        nodoSeleccionado = n;
        abrirInspector(n);
    }
});

let etiquetasFormCerebro = [];

function normalizarEtiquetaCerebro(valor) {
    let tag = valor.trim().replace(/\s+/g, '');
    if (!tag) return '';
    if (!tag.startsWith('#')) tag = '#' + tag;
    return tag;
}

function renderizarEtiquetasCerebro() {
    const cont = document.getElementById('cerebro-tags-seleccionadas');
    if (!cont) return;
    cont.innerHTML = etiquetasFormCerebro.map(tag => `
        <span class="mini-tag-pill">
            ${tag}
            <button type="button" onclick="quitarEtiquetaCerebro('${tag.replace(/'/g, "\\'")}')">✕</button>
        </span>
    `).join('');
}

window.agregarEtiquetaDesdeInputCerebro = function() {
    const input = document.getElementById('cerebro-input-tag');
    if (!input) return;
    const tag = normalizarEtiquetaCerebro(input.value);
    if (tag && !etiquetasFormCerebro.includes(tag)) {
        etiquetasFormCerebro.push(tag);
        renderizarEtiquetasCerebro();
    }
    input.value = '';
    input.focus();
};

window.quitarEtiquetaCerebro = function(tag) {
    etiquetasFormCerebro = etiquetasFormCerebro.filter(t => t !== tag);
    renderizarEtiquetasCerebro();
};

async function subirImagenSiExiste(archivoInputId, btnElemento) {
    const inputFile = document.getElementById(archivoInputId);
    const archivo = inputFile && inputFile.files ? inputFile.files[0] : null;
    if (!archivo) return null;

    if (btnElemento) btnElemento.textContent = 'Subiendo imagen...';

    const extension = archivo.name.split('.').pop();
    const nombreArchivo = `${Date.now()}_${Math.random().toString(36).substring(7)}.${extension}`;

    const { error: uploadError } = await supabaseClient
        .storage
        .from('comunidad')
        .upload(nombreArchivo, archivo);

    if (uploadError) {
        throw new Error('Error al subir imagen: ' + uploadError.message);
    }

    const { data: urlData } = supabaseClient
        .storage
        .from('comunidad')
        .getPublicUrl(nombreArchivo);

    return urlData.publicUrl;
}

function bloqueFormularioMultimedia(tituloForm, esNuevoApunte, idPadre) {
    etiquetasFormCerebro = [];
    const sugerencias = Array.from(new Set(
        comentariosData.flatMap(c => Array.isArray(c.etiquetas) ? c.etiquetas : [])
    ));

    const datalistOptions = sugerencias
        .map(t => `<option value="${t.replace(/^#/, '')}">`)
        .join('');

    return `
        <form class="form-respuesta-rapida" onsubmit="procesarEnvioCerebro(event, ${esNuevoApunte ? 'true' : 'false'}, ${idPadre || 'null'})">
            <h4>${tituloForm}</h4>
            <input type="text" id="cerebro-nombre" placeholder="Tu nombre" required>
            <textarea id="cerebro-mensaje" rows="3" placeholder="Escribe tu aporte, idea o respuesta..." required></textarea>

            <div>
                <label style="display:block;font-size:0.78rem;color:#aaa;margin-bottom:0.3rem;">Etiquetas (#tema)</label>
                <div style="display:flex;gap:0.4rem;">
                    <input type="text" id="cerebro-input-tag" list="cerebro-sugerencias-tags" placeholder="Ej. #Amaderado y pulsa + Añadir" style="flex:1;" onkeydown="if(event.key==='Enter'){event.preventDefault();agregarEtiquetaDesdeInputCerebro();}">
                    <datalist id="cerebro-sugerencias-tags">${datalistOptions}</datalist>
                    <button type="button" class="btn-outline" onclick="agregarEtiquetaDesdeInputCerebro()">+ Añadir</button>
                </div>
                <div id="cerebro-tags-seleccionadas" class="mini-tags-preview"></div>
            </div>

            <div>
                <label for="cerebro-imagen" style="display:block;font-size:0.78rem;color:#aaa;margin-bottom:0.3rem;">Imagen adjunta (opcional)</label>
                <input type="file" id="cerebro-imagen" accept="image/png,image/jpeg,image/webp,image/gif" class="mini-file-input">
            </div>

            <button type="submit" class="btn-enviar-rapido" id="btn-enviar-cerebro">
                ${esNuevoApunte ? 'Publicar Apunte en el Grafo' : 'Publicar Respuesta'}
            </button>
        </form>
    `;
}

window.abrirFormularioNuevoApunte = function() {
    nodoSeleccionado = null;
    inspectorPanel.classList.add('abierto');
    inspectorTipo.textContent = 'NUEVO APUNTE EN EL GRAFO';
    inspectorContenido.innerHTML = `
        <p style="font-size:0.84rem;color:#aaa;line-height:1.45;">
            Crea un nuevo nodo principal conectado por sus etiquetas. También puedes adjuntar una imagen.
        </p>
        ${bloqueFormularioMultimedia('Crear Apunte', true, null)}
    `;
};

function abrirInspector(n) {
    inspectorPanel.classList.add('abierto');

    if (n.tipo === 'tag') {
        inspectorTipo.textContent = `ETIQUETA · ${n.tag}`;
        const relacionados = comentariosData.filter(c => Array.isArray(c.etiquetas) && c.etiquetas.includes(n.tag));

        let html = `<p style="font-size:0.85rem;color:#aaa;">Apuntes conectados bajo <strong style="color:#d4af37;">${n.tag}</strong> (${relacionados.length}):</p>`;
        relacionados.forEach(c => {
            html += `
                <div class="nota-principal" style="cursor:pointer;" onclick="seleccionarPorId(${c.id})">
                    <div class="nota-meta">
                        <strong>${c.nombre}</strong>
                        <span>${new Date(c.created_at).toLocaleDateString('es-ES')}</span>
                    </div>
                    <p class="nota-texto">${c.mensaje}</p>
                </div>
            `;
        });
        inspectorContenido.innerHTML = html;
        return;
    }

    const c = n.comentario;
    const idHiloPrincipal = c.respuesta_a ? Number(c.respuesta_a) : c.id;
    const principal = comentariosData.find(item => item.id === idHiloPrincipal) || c;
    const respuestas = comentariosData.filter(item => Number(item.respuesta_a) === principal.id);

    inspectorTipo.textContent = c.respuesta_a ? 'HILO DE RESPUESTA' : 'APUNTE DE COMUNIDAD';

    const tagsHtml = (principal.etiquetas && principal.etiquetas.length)
        ? `<div class="tags-lista">${principal.etiquetas.map(t => `<span class="tag-chip" onclick="seleccionarTag('${t}')">${t}</span>`).join('')}</div>`
        : '';

    const imgHtml = principal.imagen_url
        ? `<img src="${principal.imagen_url}" alt="Adjunto" class="nota-img">`
        : '';

    let respuestasHtml = `<div class="respuestas-lista"><h4 style="font-size:0.82rem;color:#aaa;">Respuestas (${respuestas.length})</h4>`;
    if (respuestas.length === 0) {
        respuestasHtml += `<p style="font-size:0.8rem;color:#777;">Aún no hay respuestas. Sé el primero en aportar.</p>`;
    } else {
        respuestas.forEach(r => {
            const tagsResp = (r.etiquetas && r.etiquetas.length)
                ? `<div class="tags-lista" style="margin-top:0.4rem;">${r.etiquetas.map(t => `<span class="tag-chip" onclick="seleccionarTag('${t}')">${t}</span>`).join('')}</div>`
                : '';
            const imgResp = r.imagen_url
                ? `<img src="${r.imagen_url}" alt="Adjunto respuesta" class="nota-img">`
                : '';

            respuestasHtml += `
                <div class="respuesta-item">
                    <div style="display:flex;justify-content:space-between;gap:0.5rem;">
                        <strong>${r.nombre}</strong>
                        <span style="font-size:0.75rem;color:#888;">${new Date(r.created_at).toLocaleDateString('es-ES')}</span>
                    </div>
                    <p style="margin-top:5px;color:#e5e5e5;white-space:pre-wrap;line-height:1.45;">${r.mensaje}</p>
                    ${imgResp}
                    ${tagsResp}
                </div>
            `;
        });
    }
    respuestasHtml += `</div>`;

    inspectorContenido.innerHTML = `
        <div class="nota-principal">
            <div class="nota-meta">
                <strong>${principal.nombre}</strong>
                <span>${new Date(principal.created_at).toLocaleDateString('es-ES')}</span>
            </div>
            <p class="nota-texto">${principal.mensaje}</p>
            ${imgHtml}
            ${tagsHtml}
        </div>

        ${respuestasHtml}

        ${bloqueFormularioMultimedia(`↵ Responder a ${principal.nombre}`, false, principal.id)}
    `;
}

window.procesarEnvioCerebro = async function(e, esNuevoApunte, idPadre) {
    e.preventDefault();
    const btn = document.getElementById('btn-enviar-cerebro');
    const nombre = document.getElementById('cerebro-nombre').value.trim();
    const mensaje = document.getElementById('cerebro-mensaje').value.trim();
    const inputTagSuelto = document.getElementById('cerebro-input-tag');

    // Si el usuario escribió una etiqueta y no pulsó "+ Añadir", la tomamos igual
    if (inputTagSuelto && inputTagSuelto.value.trim()) {
        const tagExtra = normalizarEtiquetaCerebro(inputTagSuelto.value);
        if (tagExtra && !etiquetasFormCerebro.includes(tagExtra)) {
            etiquetasFormCerebro.push(tagExtra);
        }
    }

    if (!nombre || !mensaje) return;

    const textoOriginalBtn = btn ? btn.textContent : 'Publicar';
    if (btn) btn.textContent = 'Guardando...';

    try {
        const imagenUrl = await subirImagenSiExiste('cerebro-imagen', btn);
        if (btn) btn.textContent = 'Guardando en BD...';

        const { data: insertado, error } = await supabaseClient
            .from('COMENTARIO')
            .insert([{
                nombre,
                mensaje,
                respuesta_a: esNuevoApunte ? null : idPadre,
                etiquetas: etiquetasFormCerebro,
                imagen_url: imagenUrl
            }])
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }

        etiquetasFormCerebro = [];
        await cargarCerebro();

        // Enfocar en el nuevo nodo creado o en su hilo principal
        if (insertado) {
            const targetUid = esNuevoApunte ? `post-${insertado.id}` : `post-${idPadre}`;
            const nodoTarget = nodos.find(item => item.uid === targetUid);
            if (nodoTarget) {
                nodoSeleccionado = nodoTarget;
                abrirInspector(nodoTarget);
            }
        }
    } catch (err) {
        console.error('Error al publicar desde el cerebro:', err);
        alert('No se pudo publicar: ' + err.message);
        if (btn) btn.textContent = textoOriginalBtn;
    }
};

window.seleccionarPorId = function(id) {
    const n = nodos.find(item => item.uid === `post-${id}`);
    if (n) {
        nodoSeleccionado = n;
        abrirInspector(n);
    }
};

window.seleccionarTag = function(tag) {
    const n = nodos.find(item => item.uid === `tag-${tag}`);
    if (n) {
        nodoSeleccionado = n;
        abrirInspector(n);
    }
};

window.cerrarInspector = function() {
    inspectorPanel.classList.remove('abierto');
    nodoSeleccionado = null;
};

window.recentrarVista = function() {
    camara = { x: 0, y: 0, zoom: 1 };
};

inputBuscar.addEventListener('input', (e) => {
    filtroBusqueda = e.target.value.trim();
});

cargarCerebro();