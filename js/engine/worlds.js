
export function createWorld(data) {
    return {
        id: crypto.randomUUID(),
        name: data.name || "Monde inconnu",
        description: data.description || "",
        history: data.history || "",
        locations: data.locations || [],
        rules: data.rules || [],
        factions: data.factions || []
    };
}

export function saveWorld(world) {
    const worlds = JSON.parse(
        localStorage.getItem("mangaverse_worlds") || "[]"
    );

    worlds.push(world);

    localStorage.setItem(
        "mangaverse_worlds",
        JSON.stringify(worlds)
    );

    return world;
}
