
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Méthode non autorisée."
        });
    }

    try {
        const { prompt } = req.body || {};

        if (!prompt || typeof prompt !== "string") {
            return res.status(400).json({
                success: false,
                message: "Une instruction est nécessaire."
            });
        }

        if (prompt.length > 12000) {
            return res.status(400).json({
                success: false,
                message: "La demande est trop longue."
            });
        }

        const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;

        if (!accountId || !apiToken) {
            return res.status(503).json({
                success: false,
                message: "Le service IA n'est pas encore configuré."
            });
        }

        const response = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/zai-org/glm-4.7-flash`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messages: [
                        {
                            role: "system",
                            content: "Tu es le moteur narratif de MangaVerse AI. Tu écris des histoires originales et cohérentes en français."
                        },
                        {
                            role: "user",
                            content: prompt
                        }
                    ],
                    max_tokens: 1200
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            return res.status(502).json({
                success: false,
                message: "Le modèle IA n'a pas pu répondre."
            });
        }

        return res.status(200).json({
            success: true,
            content: data.result?.response || ""
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Erreur du moteur MangaVerse AI."
        });
    }
}


