import { toast } from "sonner";
import { LEVEL_ORDER_MAP, LOCAL_STORAGE_SOLVED_KEY } from "../data/data";

export const parseRatingRange = (rangeString: string): { min: number; max: number } => {
    if (rangeString.includes('+')) {
        const min = parseInt(rangeString.replace('+', '').trim(), 10);
        return { min, max: Infinity };
    }
    const parts = rangeString.split('-').map(s => parseInt(s.trim(), 10));
    return { min: parts[0], max: parts[1] };
};

export const mapRatingToLevel = (rating: number | null | undefined): string => {
    if (rating == null) return "Unknown";
    if (rating < 1200) return "Easy";
    if (rating < 1600) return "Medium";
    if (rating < 2100) return "Hard";
    if (rating < 2600) return "Expert";
    return "Expert+";
};

export const getLevelSortValue = (level: string): number => {
    return LEVEL_ORDER_MAP[level.toLowerCase()] ?? 99;
};

export const getSolvedProblemIdsFromStorage = (): Set<string> => {
    try {
        const storedJson = localStorage.getItem(LOCAL_STORAGE_SOLVED_KEY);
        if (storedJson) {
            const ids = JSON.parse(storedJson);
            if (Array.isArray(ids)) {
                return new Set(ids.map(String));
            }
        }
    } catch (error) {
        console.error("Failed to read solved problems from localStorage:", error);
    }
    return new Set();
};

export const saveSolvedProblemIdsToStorage = (ids: Set<string>): void => {
    try {
        const idsArray = Array.from(ids);
        localStorage.setItem(LOCAL_STORAGE_SOLVED_KEY, JSON.stringify(idsArray));
    } catch (error) {
        console.error("Failed to save solved problems to localStorage:", error);
        toast.error("Could not save solved status.");
    }
};

export const formatDisplayString = (str: string | null): string => {
    if (!str) {
        return "N/A";
    }
    return str
        .replace(/[-_]/g, " ")
        .split(" ")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(" ");
};

export const getDifficultyColor = (levelCategory: string): string => {
    const lc = levelCategory?.toLowerCase() || 'unknown';
    if (lc === "expert+" || lc === "expert") return "text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30";
    if (lc === "hard") return "text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30";
    if (lc === "medium") return "text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30";
    if (lc === "easy") return "text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30";
    return "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800";
};