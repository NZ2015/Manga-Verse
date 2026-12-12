
import { buildPrompt } from "./prompts.js";

export async function generateStory(config) {
    const prompt = buildPrompt(config);

    // Le générateur IA sera connecté ici.
    return {
        title: config.title || "Nouvelle histoire",
        prompt,
        content: "",
        status: "ready"
    };
}
