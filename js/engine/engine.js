
import { generateStory } from "./generator.js";
import { saveMemory, getMemory } from "./memory.js";

export async function createManga(config) {
    const memory = getMemory(config.projectId);

    const result = await generateStory({
        ...config,
        memory
    });

    saveMemory(config.projectId, result);

    return result;
}
