
export function buildPrompt(config) {
    return `
Tu es le moteur narratif de MangaVerse AI.

Titre : ${config.title || "Sans titre"}
Genre : ${config.genre || "Aventure"}
Format : ${config.format || "Manga"}
Nombre de saisons : ${config.seasons || 12}
Épisodes par saison : ${config.episodesPerSeason || 12}
Longueur : ${config.length || "Longue"}

Respecte la continuité de l'histoire.
Conserve les personnalités des personnages.
Respecte les règles de l'univers.
Évite les contradictions narratives.

Mémoire précédente :
${JSON.stringify(config.memory || [])}

Produis une histoire originale et cohérente.
`;
}
