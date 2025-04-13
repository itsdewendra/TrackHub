export interface BaseProblem {
    id: string;
    title: string;
    url: string;
    platform: string;
    tags: string[];
    solvedCount: number | null;
    difficulty: string;
}

export interface CodeforcesProblem extends BaseProblem {
    platform: 'codeforces';
    rating: number | null;
    contestId: string | null;
    contestName: string | null;
    contestType?: string;
    problemIndex: string | null;
}

export type Problem = CodeforcesProblem;

export type SortField = 'title' | 'difficulty' | 'rating' | 'solvedCount';
export type SortOrder = 'asc' | 'desc';
export type SolvedStatusFilter = 'all' | 'solved' | 'unsolved';

export type ProblemsPageFilters = {
    searchQuery: string;
    selectedRatingRange: string | null;
    selectedTags: string[];
    contestTypeKeyword: string | null;
    problemIndex: string | null;
    sortBy: SortField;
    sortOrder: SortOrder;
    solvedStatus: SolvedStatusFilter;
};

export interface CfContest {
    id: number;
    name: string;
    type: 'CF' | 'ICPC' | 'IOI';
    durationSeconds: number;
    startTimeSeconds?: number;
    relativeTimeSeconds?: number;
}

export interface ContestMapValue {
    name: string;
    type: string;
}

export type ContestMap = Map<string, ContestMapValue>;

export interface ProblemFiltersCardProps {
    filters: ProblemsPageFilters;
    updateFilters: (newFilters: Partial<ProblemsPageFilters>) => void;
    addTag: (tag: string) => void;
    removeTag: (tag: string) => void;
    toggleSortOrder: () => void;
    clearFilters: () => void;
    handleApplyFilters: () => void;
    isLoading: boolean;
}

export interface ProblemResultsTableProps {
    problems: Problem[];
    isLoading: boolean;
    hasAppliedFilters: boolean;
    currentPage: number;
    totalPages: number;
    solvedProblemIds: Set<string>;
    toggleSolvedStatus: (problemId: string) => void;
    onPageChange: (page: number) => void;
}