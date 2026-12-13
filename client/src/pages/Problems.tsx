import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { CfContest, ContestMap, Problem, ProblemsPageFilters } from "../types/problemTypes";
import { getLevelSortValue, getSolvedProblemIdsFromStorage, mapRatingToLevel, parseRatingRange, saveSolvedProblemIdsToStorage } from "../services/problemsHelper";
import ProblemFiltersCard from "../components/ui/ProblemFiltersCard";
import ProblemResultsTable from "../components/ui/ProblemResultsTable";
import { CODEFORCES_PLATFORM_ID, ITEMS_PER_PAGE } from "../data/data";
import { Info } from "lucide-react";

const useSolvedProblems = () => {
    const [solvedProblemIds, setSolvedProblemIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        setSolvedProblemIds(getSolvedProblemIdsFromStorage());
    }, []);

    const toggleSolvedStatus = useCallback((problemId: string) => {
        setSolvedProblemIds(prevIds => {
            const newSolvedIds = new Set(prevIds);
            let wasSolved: boolean;
            if (newSolvedIds.has(problemId)) {
                newSolvedIds.delete(problemId);
                wasSolved = true;
            } else {
                newSolvedIds.add(problemId);
                wasSolved = false;
            }
            saveSolvedProblemIdsToStorage(newSolvedIds);

            if (wasSolved) {
                toast.info("Marked as unsolved.");
            } else {
                toast.success("Marked as solved!");
            }
            return newSolvedIds;
        });
    }, []);

    return { solvedProblemIds, toggleSolvedStatus };
}

const useProblemFilters = () => {
    const [filters, setFilters] = useState<ProblemsPageFilters>({
        searchQuery: "",
        selectedRatingRange: null,
        selectedTags: [],
        contestTypeKeyword: null,
        problemIndex: null,
        sortBy: "rating",
        sortOrder: "asc",
        solvedStatus: "all"
    });

    const updateFilters = useCallback((newFilters: Partial<ProblemsPageFilters>) => {
        setFilters(prevFilters => ({ ...prevFilters, ...newFilters }));
    }, []);

    const addTag = useCallback((tag: string) => {
        if (tag) {
            setFilters(prev => {
                if (prev.selectedTags.includes(tag)) {
                    return prev;
                }
                return { ...prev, selectedTags: [...prev.selectedTags, tag] };
            });
        }
    }, []);

    const removeTag = useCallback((tagToRemove: string) => {
        setFilters(prev => ({
            ...prev,
            selectedTags: prev.selectedTags.filter(tag => tag !== tagToRemove)
        }));
    }, []);

    const toggleSortOrder = useCallback(() => {
        setFilters(prev => ({
            ...prev,
            sortOrder: prev.sortOrder === "asc" ? "desc" : "asc"
        }));
    }, []);

    const clearFilters = useCallback(() => {
        setFilters({
            searchQuery: "",
            selectedRatingRange: null,
            selectedTags: [],
            contestTypeKeyword: null,
            problemIndex: null,
            sortBy: "rating",
            sortOrder: "asc",
            solvedStatus: "all"
        });
        // toast.info("Filters cleared.");
    }, []);

    return { filters, updateFilters, addTag, removeTag, toggleSortOrder, clearFilters };
}

const useProblemData = (filters: ProblemsPageFilters, solvedProblemIds: Set<string>) => {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [hasAppliedFilters, setHasAppliedFilters] = useState<boolean>(false);
    const [problems, setProblems] = useState<Problem[]>([]);
    const [filteredProblems, setFilteredProblems] = useState<Problem[]>([]);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [contestMap, setContestMap] = useState<ContestMap>(new Map());

    const fetchContestList = useCallback(async (): Promise<ContestMap> => {
        try {
            const response = await axios.get<{ status: string, result: CfContest[] }>(
                "https://codeforces.com/api/contest.list?gym=false"
            );
            if (response.data.status !== "OK") {
                throw new Error("Failed to fetch contest list from Codeforces API");
            }
            const newContestMap: ContestMap = new Map();
            response.data.result.forEach(contest => {
                newContestMap.set(contest.id.toString(), { name: contest.name, type: contest.type });
            });
            setContestMap(newContestMap);
            return newContestMap;
        } catch (error) {
            console.error("Error fetching contest list:", error);
            return new Map();
        }
    }, []);

    const fetchAndAugmentProblems = useCallback(async (currentContestMap: ContestMap): Promise<Problem[]> => {
        const response = await axios.get("https://codeforces.com/api/problemset.problems");
        if (response.data.status !== "OK") {
            throw new Error(`CF API Error: ${response.data.comment || 'Unknown error'}`);
        }
        const { problems: cfProblems, problemStatistics } = response.data.result;

        const augmentedProblems = cfProblems.map((problem: {
            contestId?: number;
            index?: string;
            name?: string;
            rating?: number;
            tags?: string[];
        }, index: number): Problem => {
            const rating = problem.rating ?? null;
            const displayLevel = mapRatingToLevel(rating);
            const solvedCount = problemStatistics[index]?.solvedCount ?? null;
            const contestIdStr = problem.contestId?.toString() ?? null;
            const contestInfo = contestIdStr ? currentContestMap.get(contestIdStr) : null;

            return {
                id: `cf-${problem.contestId}-${problem.index}`,
                title: problem.name || "Untitled Problem",
                platform: CODEFORCES_PLATFORM_ID,
                url: `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`,
                difficulty: displayLevel,
                tags: problem.tags || [],
                rating: rating,
                contestId: contestIdStr,
                contestName: contestInfo?.name ?? (contestIdStr ? `Contest ${contestIdStr}` : "Problemset"),
                contestType: contestInfo?.type,
                problemIndex: problem.index ?? null,
                solvedCount: solvedCount
            };
        });
        return augmentedProblems;
    }, []);

    const applyFiltersAndSort = useCallback((
        problemList: Problem[],
        currentFilters: ProblemsPageFilters,
        currentSolvedIds: Set<string>,
    ): Problem[] => {
        let filtered = [...problemList];

        if (currentFilters.searchQuery) {
            const query = currentFilters.searchQuery.toLowerCase().trim();
            if (query) {
                filtered = filtered.filter(p =>
                    p.title.toLowerCase().includes(query) ||
                    (p.tags && p.tags.some(tag => tag.toLowerCase().includes(query))) ||
                    (p.contestName && p.contestName.toLowerCase().includes(query)) ||
                    (p.contestId && p.contestId.toLowerCase().includes(query))
                );
            }
        }

        if (currentFilters.selectedRatingRange) {
            const { min, max } = parseRatingRange(currentFilters.selectedRatingRange);
            filtered = filtered.filter(p => p.rating != null && p.rating >= min && p.rating <= max);
        }

        if (currentFilters.selectedTags.length > 0) {
            const filterTagsLowerHyphenated = currentFilters.selectedTags.map(t => t.toLowerCase());
            filtered = filtered.filter(problem => {
                if (!problem.tags || problem.tags.length === 0) {
                    return false;
                }
                const problemTagsNormalized = new Set(
                    problem.tags.map(tag => tag.toLowerCase().replace(/\s+/g, '-'))
                );
                return filterTagsLowerHyphenated.every(filterTag =>
                    problemTagsNormalized.has(filterTag)
                );
            });
        }

        if (currentFilters.problemIndex) {
            const indexUpper = currentFilters.problemIndex.toUpperCase();
            filtered = filtered.filter(p => p.problemIndex?.toUpperCase() === indexUpper);
        }

        if (currentFilters.contestTypeKeyword) {
            const keywordLower = currentFilters.contestTypeKeyword.toLowerCase();
            if (keywordLower.startsWith("div.")) {
                const divNum = keywordLower.replace('div.', '').trim();
                const patterns = [`div. ${divNum}`, `div ${divNum}`, `division ${divNum}`];
                filtered = filtered.filter(p =>
                    p.contestName && patterns.some(pattern => p.contestName!.toLowerCase().includes(pattern))
                );
            } else {
                filtered = filtered.filter(p =>
                    p.contestName && p.contestName.toLowerCase().includes(keywordLower)
                );
            }
        }

        if (currentFilters.solvedStatus !== 'all') {
            filtered = filtered.filter(p => {
                const isSolved = currentSolvedIds.has(p.id);
                return currentFilters.solvedStatus === 'solved' ? isSolved : !isSolved;
            });
        }

        filtered.sort((a, b) => {
            const orderMultiplier = currentFilters.sortOrder === 'asc' ? 1 : -1;
            switch (currentFilters.sortBy) {
                case 'title': {
                    return a.title.localeCompare(b.title) * orderMultiplier;
                }
                case 'difficulty': {
                    const aLV = getLevelSortValue(a.difficulty);
                    const bLV = getLevelSortValue(b.difficulty);
                    if (aLV === bLV) {
                        const aR_ = a.rating ?? (currentFilters.sortOrder === 'asc' ? Infinity : -Infinity);
                        const bR_ = b.rating ?? (currentFilters.sortOrder === 'asc' ? Infinity : -Infinity);
                        if (aR_ === bR_) return a.title.localeCompare(b.title);
                        return (aR_ - bR_) * orderMultiplier;
                    }
                    return (aLV - bLV) * orderMultiplier;
                }
                case 'rating': {
                    const aR = a.rating ?? (currentFilters.sortOrder === 'asc' ? Infinity : -Infinity);
                    const bR = b.rating ?? (currentFilters.sortOrder === 'asc' ? Infinity : -Infinity);
                    if (aR === bR) return a.title.localeCompare(b.title);
                    return (aR - bR) * orderMultiplier;
                }
                case 'solvedCount': {
                    const aS = a.solvedCount ?? (currentFilters.sortOrder === 'asc' ? -Infinity : Infinity);
                    const bS = b.solvedCount ?? (currentFilters.sortOrder === 'asc' ? -Infinity : Infinity);
                    if (aS === bS) return a.title.localeCompare(b.title);
                    return (aS - bS) * orderMultiplier;
                }
                default: {
                    return 0;
                }
            }
        });

        return filtered;
    }, []);

    const fetchAndFilterProblems = useCallback(async () => {
        setIsLoading(true);
        setHasAppliedFilters(true);
        setFilteredProblems([]);
        setProblems([]);
        setCurrentPage(1);
        setTotalPages(1);
        const loadingToastId = toast.loading("Fetching Codeforces data...");

        let currentContestMap: ContestMap = contestMap;
        let fetchError: Error | null = null;

        try {
            if (currentContestMap.size === 0) {
                currentContestMap = await fetchContestList();
            }
        } catch (error) {
             if (error instanceof Error) {
                fetchError = error;
             } else {
                fetchError = new Error("Unknown error fetching contest list");
             }
        }

        try {
            const fetchedProblems = await fetchAndAugmentProblems(currentContestMap);
            toast.dismiss(loadingToastId);
            toast.success(`Loaded ${fetchedProblems.length} problems.`);
            setProblems(fetchedProblems);

            const initiallyFiltered = applyFiltersAndSort(fetchedProblems, filters, solvedProblemIds);
            setFilteredProblems(initiallyFiltered);
            setTotalPages(Math.ceil(initiallyFiltered.length / ITEMS_PER_PAGE));

            if (fetchedProblems.length > 0 && initiallyFiltered.length === 0) {
                toast.info("No problems match the current filters.");
            } else if (fetchedProblems.length === 0) {
                toast.error("Codeforces API returned no problems.", { duration: 5000 });
            }

            if (fetchError) {
                toast.error(`Could not fetch contest details: ${fetchError.message}. Type filter may be inaccurate.`);
            }

        } catch (error) {
            toast.dismiss(loadingToastId);
            console.error("Fetch/Filter error:", error);
            const message = error instanceof Error ? error.message : 'Unknown API error';
            toast.error(`Failed to fetch problems: ${message}`);
            setProblems([]);
            setFilteredProblems([]);
            setTotalPages(1);
            if (fetchError && !(error instanceof Error && error.message === fetchError.message)) {
                 toast.error(`Also failed to fetch contest details: ${fetchError.message}.`);
            }
        } finally {
            setIsLoading(false);
        }
    }, [
        contestMap, fetchContestList, fetchAndAugmentProblems, filters, solvedProblemIds, applyFiltersAndSort
    ]);

    useEffect(() => {
        if (hasAppliedFilters && !isLoading) {
            const newlyFiltered = applyFiltersAndSort(problems, filters, solvedProblemIds);
            setFilteredProblems(newlyFiltered);

            const newTotalPages = Math.ceil(newlyFiltered.length / ITEMS_PER_PAGE);
            setTotalPages(newTotalPages);

            if (currentPage > newTotalPages && newTotalPages > 0) {
                setCurrentPage(1);
            } else if (newTotalPages === 0 && currentPage !== 1) {
                 setCurrentPage(1);
            }
        }
    }, [
        problems, filters, solvedProblemIds, hasAppliedFilters, isLoading, applyFiltersAndSort, currentPage
    ]);

    const handlePageChange = useCallback((page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 300, behavior: 'smooth' });
    }, []);

    return {
        isLoading,
        hasAppliedFilters,
        filteredProblems,
        currentPage,
        totalPages,
        fetchAndFilterProblems,
        handlePageChange,
    };
}

const ProblemsPage: React.FC = () => {
    const {
        filters,
        updateFilters,
        addTag,
        removeTag,
        toggleSortOrder,
        clearFilters
    } = useProblemFilters();

    const {
        solvedProblemIds,
        toggleSolvedStatus
    } = useSolvedProblems();

    const {
        isLoading,
        hasAppliedFilters,
        filteredProblems,
        currentPage,
        totalPages,
        fetchAndFilterProblems,
        handlePageChange
    } = useProblemData(filters, solvedProblemIds);

    useEffect(() => {
        if (!hasAppliedFilters && !isLoading) {
            fetchAndFilterProblems();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-col space-y-6">
                <div className="border-b pb-4 dark:border-gray-700">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-1">
                        Problems
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Configure filters and click "Apply Filters" to load Codeforces problems.
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 inline-flex items-center gap-1.5">
                        <Info size={14} className="text-blue-500 flex-shrink-0" />
                        Solved status stored locally in your browser.
                    </p>
                </div>

                <ProblemFiltersCard
                    filters={filters}
                    updateFilters={updateFilters}
                    addTag={addTag}
                    removeTag={removeTag}
                    toggleSortOrder={toggleSortOrder}
                    clearFilters={clearFilters}
                    handleApplyFilters={fetchAndFilterProblems}
                    isLoading={isLoading}
                />

                <ProblemResultsTable
                    problems={filteredProblems}
                    isLoading={isLoading}
                    hasAppliedFilters={hasAppliedFilters}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    solvedProblemIds={solvedProblemIds}
                    toggleSolvedStatus={toggleSolvedStatus}
                    onPageChange={handlePageChange}
                />
            </div>
        </div>
    );
};

export default ProblemsPage;