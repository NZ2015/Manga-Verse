
import { buildPrompt } from "./prompts.js";

export async function generateStory(config) {
    const prompt = buildPrompt(config);

    const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            prompt,
            projectId: config.projectId
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Erreur de génération IA");
    }

    return data;
}

