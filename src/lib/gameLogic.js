// Helper to calculate total XP required to reach a specific level
// Level 1: 0 XP
// Level 2: 50 XP
// Level 3: 150 XP
// Level 4: 350 XP
// Formula: 50 * (2^level - 1)
export const getTotalXpForLevel = (level) => 50 * (Math.pow(2, level) - 1);

// Helper to handle XP gain and leveling (Cumulative XP System)
export const calculateLevelProgress = (currentLevel, currentXp, currentCoins, xpGain) => {
    let newLevel = currentLevel;
    let newXp = currentXp + xpGain;
    let newCoins = currentCoins;

    // While total XP is enough to reach the next level, level up
    // Next level threshold = 50 * (2^newLevel - 1)
    while (newXp >= getTotalXpForLevel(newLevel)) {
        newLevel += 1;
        newCoins += 10; // Award 10 coins per level up
    }

    return { newLevel, newXp, newCoins };
};

// Helper for UI Progress Bar
export const getLevelProgress = (level, xp) => {
    const levelStartXp = getTotalXpForLevel(level - 1); // XP needed to START this level
    const nextLevelXp = getTotalXpForLevel(level);       // XP needed to REACH next level
    
    const progressXp = xp - levelStartXp;
    const neededXp = nextLevelXp - levelStartXp;
    
    const percent = neededXp > 0 ? Math.min(100, Math.max(0, (progressXp / neededXp) * 100)) : 100;
    
    return {
        current: xp, // Total XP
        target: nextLevelXp, // Total XP target for next level
        percent,
        levelStartXp,
        nextLevelXp
    };
};
