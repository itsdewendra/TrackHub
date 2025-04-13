import { ArrowUpDown, Filter, Loader2, Search, Tag, X } from "lucide-react";
import { CF_CONTEST_TYPE_KEYWORDS, CF_PROBLEM_INDICES, CF_RATING_RANGES, CF_TAGS } from "../../data/data";
import { ProblemFiltersCardProps, SolvedStatusFilter, SortField } from "../../types/problemTypes";
import React from "react";
import { formatDisplayString } from "../../services/problemsHelper";

const ProblemFiltersCard: React.FC<ProblemFiltersCardProps> = React.memo(({
    filters,
    updateFilters,
    addTag,
    removeTag,
    toggleSortOrder,
    clearFilters,
    handleApplyFilters,
    isLoading
}) => {
    const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        handleApplyFilters();
    };

    const handleTagSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (e.target.value) {
            addTag(e.target.value);
            e.target.value = "";
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
            <form onSubmit={handleFormSubmit}>
                <div className="flex flex-col space-y-5">
                    <div className="relative">
                        <label
                            htmlFor="search-input"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                            Search
                        </label>
                        <div className="absolute inset-y-0 left-0 pl-3 pt-7 flex items-center pointer-events-none">
                            <Search size={18} className="text-gray-400" />
                        </div>
                        <input
                            id="search-input"
                            type="text"
                            value={filters.searchQuery}
                            onChange={(e) => updateFilters({ searchQuery: e.target.value })}
                            placeholder="Title, tag, contest ID/name..."
                            className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition duration-150 ease-in-out text-sm"
                        />
                    </div>

                    <fieldset className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
                        <legend className="sr-only">Refine Filters</legend>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <label htmlFor="rating-range-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Rating Range
                                </label>
                                <select
                                    id="rating-range-select"
                                    value={filters.selectedRatingRange || ""}
                                    onChange={(e) => updateFilters({ selectedRatingRange: e.target.value || null })}
                                    className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition duration-150 ease-in-out text-sm"
                                >
                                    <option value="">Any Rating</option>
                                    {CF_RATING_RANGES.map(range => (
                                        <option key={range} value={range}>{range}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label htmlFor="contest-type-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Contest Type
                                </label>
                                <select
                                    id="contest-type-select"
                                    value={filters.contestTypeKeyword || ""}
                                    onChange={(e) => updateFilters({ contestTypeKeyword: e.target.value || null })}
                                    className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition duration-150 ease-in-out text-sm"
                                >
                                    <option value="">Any Type</option>
                                    {CF_CONTEST_TYPE_KEYWORDS.map(ct => (
                                        <option key={ct.value} value={ct.value}>{ct.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label htmlFor="problem-index-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Problem Index
                                </label>
                                <select
                                    id="problem-index-select"
                                    value={filters.problemIndex || ""}
                                    onChange={(e) => updateFilters({ problemIndex: e.target.value || null })}
                                    className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition duration-150 ease-in-out text-sm"
                                >
                                    <option value="">Any</option>
                                    {CF_PROBLEM_INDICES.map(i => (
                                        <option key={i} value={i}>Index {i}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="tag-select-display" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Tags (Require all)
                            </label>
                            <div id="tag-select-display" className="flex flex-wrap gap-2 p-2 border border-gray-200 dark:border-gray-600 rounded-md min-h-[40px] items-center bg-white dark:bg-gray-700">
                                {filters.selectedTags.length === 0 ? (
                                    <span className="text-sm text-gray-500 dark:text-gray-400 italic px-1">
                                        No tags selected
                                    </span>
                                ) : (
                                    filters.selectedTags.map(tag => (
                                        <div key={tag} className="flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-md text-xs font-medium">
                                            <Tag size={14} className="flex-shrink-0" />
                                            <span className="whitespace-nowrap">
                                                {formatDisplayString(tag)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => removeTag(tag)}
                                                title={`Remove tag: ${formatDisplayString(tag)}`}
                                                className="ml-1 text-purple-500 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-200 rounded-full hover:bg-purple-200 dark:hover:bg-purple-700 p-0.5 flex-shrink-0"
                                                aria-label={`Remove tag ${formatDisplayString(tag)}`}
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="mt-1">
                                <select
                                    id="tag-select-add"
                                    value=""
                                    onChange={handleTagSelect}
                                    className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition duration-150 ease-in-out text-sm"
                                    aria-label="Add tag filter"
                                >
                                    <option value="" disabled>— Add tag filter —</option>
                                    {CF_TAGS
                                        .filter(tag => !filters.selectedTags.includes(tag))
                                        .sort((a, b) => formatDisplayString(a).localeCompare(formatDisplayString(b)))
                                        .map(tag => (
                                            <option key={tag} value={tag}>
                                                {formatDisplayString(tag)}
                                            </option>
                                        ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label htmlFor="solved-status-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Solved Status
                            </label>
                            <select
                                id="solved-status-select"
                                value={filters.solvedStatus}
                                onChange={(e) => updateFilters({ solvedStatus: e.target.value as SolvedStatusFilter })}
                                className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition duration-150 ease-in-out text-sm"
                            >
                                <option value="all">All Problems</option>
                                <option value="solved">Solved Only</option>
                                <option value="unsolved">Unsolved Only</option>
                            </select>
                        </div>
                    </fieldset>

                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-gray-200 dark:border-gray-700 mt-2">
                        <div className="flex items-center gap-2">
                            <label htmlFor="sort-by-select" className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                Sort by:
                            </label>
                            <select
                                id="sort-by-select"
                                value={filters.sortBy}
                                onChange={(e) => updateFilters({ sortBy: e.target.value as SortField })}
                                className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent text-sm transition duration-150 ease-in-out"
                            >
                                <option value="rating">Rating</option>
                                <option value="solvedCount">Accepted</option>
                                <option value="title">Title</option>
                            </select>
                            <button
                                type="button"
                                onClick={toggleSortOrder}
                                title={`Sort order: ${filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}. Click to switch.`}
                                className="p-2 bg-gray-100 dark:bg-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors"
                                aria-label={`Current sort order: ${filters.sortOrder}. Toggle sort order.`}
                            >
                                <ArrowUpDown
                                    size={16}
                                    className={`transition-transform duration-200 ${filters.sortOrder === "asc" ? "" : "rotate-180"}`}
                                />
                            </button>
                        </div>
                        <div className="flex gap-3 w-full sm:w-auto">
                            <button
                                type="button"
                                onClick={clearFilters}
                                title="Reset all filters"
                                className="w-full sm:w-auto px-4 py-2 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors text-sm font-medium"
                            >
                                Clear Filters
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                title={isLoading ? "Loading..." : "Apply filters and fetch problems"}
                                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        <span>Loading...</span>
                                    </>
                                ) : (
                                    <>
                                        <Filter size={16} />
                                        <span>Apply Filters</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
});

export default ProblemFiltersCard;