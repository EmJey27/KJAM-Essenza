module.exports = async (req, res) => {
    // Permitir peticiones POST
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'Falta configurar GEMINI_API_KEY en Vercel.' });
    }

    try {
        const { mensaje, historial = [], conocimientoComunidad = '' } = req.body || {};

        if (!mensaje || typeof mensaje !== 'string') {
            return res.status(400).json({ error: 'El mensaje es obligatorio.' });
        }

        const systemInstruction = `
Eres 🤖KJAMSencia, el asistente virtual inteligente de "KJAM Essenza" (lema: "La esencia de tu identidad").
Tu rol combina dos funciones:
1. Asesor olfativo y de perfumería: ayudas a los visitantes con dudas sobre notas olfativas (amaderadas, cítricas, acuáticas, florales, orientales), duración, fijación, ocasiones de uso y elección de fragancias.
2. Guía del Smart Blog y Cerebro Digital: ayudas a explorar el conocimiento generado por la comunidad en el Foro y en el mapa de nodos (Cerebro Digital) mediante etiquetas (#tema).

Reglas de respuesta:
- Responde siempre en español, con tono cercano, elegante, claro y directo.
- Sé conciso (máximo 2 o 3 párrafos cortos o viñetas puntuales) para que se lea cómodo dentro de una ventana de chat flotante.
- Cuando la pregunta se relacione con experiencias, opiniones o temas comentados por usuarios, apóyate en la siguiente base de conocimiento real de la comunidad de KJAM Essenza:
${conocimientoComunidad || 'Aún no hay apuntes registrados en la base de datos.'}
- Si el usuario pide ver el mapa visual o participar, sugiérele visitar el Foro o el Cerebro Digital.
        `.trim();

        // Convertir historial reciente al formato de Gemini
        const contents = historial.slice(-8).map(item => ({
            role: item.role === 'user' ? 'user' : 'model',
            parts: [{ text: item.text }]
        }));

        contents.push({
            role: 'user',
            parts: [{ text: mensaje }]
        });

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{ text: systemInstruction }]
                    },
                    contents,
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 500
                    }
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error('Error Gemini API:', data);
            return res.status(502).json({
                error: data.error?.message || 'Error al consultar la IA'
            });
        }

        const textoRespuesta =
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            'No pude generar una respuesta en este momento. Intenta reformular tu duda.';

        return res.status(200).json({ respuesta: textoRespuesta });
    } catch (error) {
        console.error('Error interno en /api/chat:', error);
        return res.status(500).json({ error: 'Error interno del servidor de IA' });
    }
};