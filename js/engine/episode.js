
export function createSeason(seasonNumber, episodeCount = 12) {
    return {
        season: seasonNumber,
        episodes: Array.from(
            { length: episodeCount },
            (_, index) => ({
                number: index + 1,
                title: `Épisode ${index + 1}`,
                synopsis: "",
                content: "",
                status: "draft"
            })
        )
    };
}

export function createSeries(seasons = 12) {
    return Array.from(
        { length: seasons },
        (_, index) => createSeason(index + 1, 12)
    );
}
