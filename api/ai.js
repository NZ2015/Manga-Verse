
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Méthode non autorisée."
        });
    }

    try {
        const { prompt } = req.body || {};

        if (!prompt) {
            return res.status(400).json({
                success: false,
                message: "Le prompt est obligatoire."
            });
        }

        return res.status(503).json({
            success: false,
            message: "Aucun modèle IA n'est encore connecté.",
            prompt
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Erreur interne du moteur IA."
        });
    }
}

