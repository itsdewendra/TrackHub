export const platformNames: Map<string, string> = new Map([
    ["leetcode", "LeetCode"],
    ["codechef", "CodeChef"],
    ["codeforces", "CodeForces"],
]);

export const contestsSupportedPlatforms: string[] = [
    "leetcode",
    "codechef",
    "codeforces",
];


// problem page
export const ITEMS_PER_PAGE = 20;
export const CODEFORCES_PLATFORM_ID = "codeforces";
export const LOCAL_STORAGE_SOLVED_KEY = "cf_solved_problems";

export const CF_RATING_RANGES = [
    "800-999", "1000-1199", "1200-1399", "1400-1599",
    "1600-1799", "1800-1899", "1900-2099", "2100-2299",
    "2300-2399", "2400-2599", "2600-2799", "2800-2999",
    "3000-3199", "3200-3499", "3500+"
];

export const CF_CONTEST_TYPE_KEYWORDS = [
    { value: "educational codeforces round", label: "Educational" },
    { value: "div. 1", label: "Div. 1" },
    { value: "div. 2", label: "Div. 2" },
    { value: "div. 3", label: "Div. 3" },
    { value: "div. 4", label: "Div. 4" },
    { value: "global round", label: "Global Round" },
    { value: "kotlin heroes", label: "Kotlin Heroes" },
    { value: "technocup", label: "Technocup" }
];

export const CF_TAGS = [
    "arrays", "strings", "hash-table", "dynamic-programming", "math", "greedy",
    "sorting", "binary-search", "dfs", "bfs", "tree", "graphs", "stack", "queue",
    "heap", "two-pointers", "sliding-window", "bit-manipulation", "recursion",
    "backtracking", "divide-and-conquer", "trie", "segment-tree", "union-find",
    "shortest-path", "topological-sort", "binary-indexed-tree", "line-sweep",
    "geometry", "game-theory", "combinatorics", "probability", "implementation",
    "number-theory", "data-structures", "constructive-algorithms", "brute-force"
];

export const CF_PROBLEM_INDICES = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

export const LEVEL_ORDER_MAP: Record<string, number> = {
    'easy': 1, 'medium': 2, 'hard': 3, 'expert': 4, 'expert+': 5, 'unknown': 99
};