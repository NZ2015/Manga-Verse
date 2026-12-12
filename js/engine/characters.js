
export function createCharacter(data) {
    return {
        id: crypto.randomUUID(),
        name: data.name || "Personnage inconnu",
        age: data.age || "",
        personality: data.personality || "",
        appearance: data.appearance || "",
        abilities: data.abilities || [],
        history: data.history || ""
    };
}

export function saveCharacter(character) {
    const characters = JSON.parse(
        localStorage.getItem("mangaverse_characters") || "[]"
    );

    characters.push(character);

    localStorage.setItem(
        "mangaverse_characters",
        JSON.stringify(characters)
    );

    return character;
}
