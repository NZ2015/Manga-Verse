
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Méthode non autorisée."
        });
    }

    return res.status(501).json({
        success: false,
        message: "Le fournisseur IA n'est pas encore connecté."
    });
}
