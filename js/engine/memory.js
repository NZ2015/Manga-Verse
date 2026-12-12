
const MEMORY_KEY = "mangaverse_engine_memory";

export function getMemory(projectId) {
    const memories = JSON.parse(
        localStorage.getItem(MEMORY_KEY) || "{}"
    );

    return memories[projectId] || [];
}

export function saveMemory(projectId, entry) {
    const memories = JSON.parse(
        localStorage.getItem(MEMORY_KEY) || "{}"
    );

    memories[projectId] = [
        ...(memories[projectId] || []),
        entry
    ];

    localStorage.setItem(
        MEMORY_KEY,
        JSON.stringify(memories)
    );
}
