import React, { useMemo } from "react";
import { ProblemResultsTableProps } from "../../types/problemTypes";
import { ITEMS_PER_PAGE } from "../../data/data";
import { BarChart, Check, CheckSquare, Filter, Loader2, Square, X } from "lucide-react";
import { formatDisplayString, getDifficultyColor } from "../../services/problemsHelper";
import Pagination from "./Pagination";

const ProblemResultsTable: React.FC<ProblemResultsTableProps> = React.memo(({
    problems,
    isLoading,
    hasAppliedFilters,
    currentPage,
    totalPages,
    solvedProblemIds,
    toggleSolvedStatus,
    onPageChange
}) => {
    const currentPaginatedProblems = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return problems.slice(startIndex, endIndex);
    }, [problems, currentPage]);

    const renderTableBody = () => {
        return currentPaginatedProblems.map(problem => {
            const isSolved = solvedProblemIds.has(problem.id);
            return (
                <tr
                    key={problem.id}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors duration-150 ease-in-out ${isSolved ? 'opacity-70 dark:opacity-60' : ''}`}
                >
                    <td className="px-3 py-4 whitespace-nowrap align-top text-center">
                        <button
                            onClick={() => toggleSolvedStatus(problem.id)}
                            title={isSolved ? "Mark as unsolved" : "Mark as solved"}
                            className={`p-1 rounded-md transition-colors ${isSolved ? 'text-green-600 dark:text-green-500 hover:bg-green-100 dark:hover:bg-green-900/30' : 'text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                            aria-pressed={isSolved}
                            aria-label={isSolved ? `Mark problem ${problem.title} as unsolved` : `Mark problem ${problem.title} as solved`}
                        >
                            {isSolved ? <CheckSquare size={18} /> : <Square size={18} />}
                        </button>
                    </td>
                    <td className="px-4 py-4 align-top">
                        <div className="flex flex-col">
                            <a
                                href={problem.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`text-sm font-medium hover:underline break-words ${isSolved ? 'text-purple-800 dark:text-purple-300 line-through' : 'text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300'}`}
                            >
                                {problem.title}
                            </a>
                            {problem.problemIndex && (
                                <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Index: {problem.problemIndex}
                                </span>
                            )}
                        </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap align-top">
                        <div className="flex flex-col space-y-1 items-start">
                            {problem.rating != null ? (
                                <span className="flex items-center gap-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    <BarChart size={14} className="text-blue-500 flex-shrink-0" />
                                    {problem.rating}
                                </span>
                            ) : (
                                <span className="text-sm text-gray-500 dark:text-gray-400">N/A</span>
                            )}
                            <span
                                className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${getDifficultyColor(problem.difficulty)} text-center min-w-[60px]`}
                            >
                                {problem.difficulty}
                            </span>
                        </div>
                    </td>
                    <td className="px-4 py-4 align-top">
                        <span className="text-sm text-gray-600 dark:text-gray-400 break-words">
                            {problem.contestName || 'Problemset'}
                        </span>
                    </td>
                    <td className="px-4 py-4 align-top max-w-xs">
                        <div className="flex flex-wrap gap-1">
                            {problem.tags && problem.tags.length > 0 ? (
                                <>
                                    {problem.tags.slice(0, 3).map((tag, index) => (
                                        <span
                                            key={index}
                                            title={formatDisplayString(tag)}
                                            className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md text-xs truncate"
                                        >
                                            {formatDisplayString(tag)}
                                        </span>
                                    ))}
                                    {problem.tags.length > 3 && (
                                        <span
                                            title={`${problem.tags.length - 3} more tags`}
                                            className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400 rounded-md text-xs font-medium"
                                        >
                                            +{problem.tags.length - 3}
                                        </span>
                                    )}
                                </>
                            ) : (
                                <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                                    N/A
                                </span>
                            )}
                        </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap align-top">
                        {problem.solvedCount != null ? (
                            <span className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                                <Check size={15} className="text-green-600 dark:text-green-500 flex-shrink-0" />
                                {problem.solvedCount.toLocaleString()}
                            </span>
                        ) : (
                            <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                                N/A
                            </span>
                        )}
                    </td>
                </tr>
            );
        });
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm min-h-[300px] flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Codeforces Problems
                </h2>
                {hasAppliedFilters && !isLoading && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        {problems.length.toLocaleString()} result{problems.length !== 1 ? 's' : ''}
                        {totalPages > 1 ? ` - Page ${currentPage} of ${totalPages}` : ''}
                    </span>
                )}
            </div>
            <div className="flex-grow">
                {!hasAppliedFilters && !isLoading && (
                    <div className="flex flex-col items-center justify-center h-full text-center py-10 text-gray-500 dark:text-gray-400">
                        <Filter size={48} className=" mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2">
                            Filter Codeforces Problems
                        </p>
                        <p className="text-sm">
                            Click "Apply Filters" to load problems.
                        </p>
                    </div>
                )}
                {isLoading && (
                    <div className="flex justify-center items-center h-full py-16">
                        <Loader2 size={40} className="animate-spin text-purple-600 dark:text-purple-400" />
                        <span className="ml-3 text-lg text-gray-600 dark:text-gray-400">
                            Loading Problems...
                        </span>
                    </div>
                )}
                {!isLoading && hasAppliedFilters && problems.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center py-10 text-gray-500 dark:text-gray-400">
                        <X size={48} className="mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2">
                            No Problems Found
                        </p>
                        <p className="text-sm">
                            Try adjusting or clearing filters.
                        </p>
                    </div>
                )}
                {!isLoading && problems.length > 0 && (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px]">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                                    <th scope="col" className="px-3 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap w-[5%]">Status</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-2/5">Problem</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Rating / Level</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Contest / Source</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tags</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Accepted</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {renderTableBody()}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {problems.length > 0 && totalPages > 1 && !isLoading && (
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={onPageChange}
                        className="flex justify-center"
                    />
                </div>
            )}
        </div>
    );
});

export default ProblemResultsTable;