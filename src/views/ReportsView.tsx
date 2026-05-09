import React, { useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Category } from '../types';

const ReportsView: React.FC = () => {
    const { receipts, budget, setBudget, needsBudget, setNeedsBudget, wantsBudget, setWantsBudget } = useAppContext();
    const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM format

    const filteredReceipts = useMemo(() => {
        return receipts.filter(r => r.date.startsWith(filterMonth) && r.transactionType === 'expense');
    }, [receipts, filterMonth]);
    
    const totalSpent = useMemo(() => {
        return filteredReceipts.reduce((sum, r) => sum + (parseFloat(r.total.replace(/[^0-9.-]+/g,"")) || 0), 0);
    }, [filteredReceipts]);

    const spendingByCategory = useMemo(() => {
        const categoryMap = new Map<string, number>(); // Changed to string to accommodate userCategory
        for (const receipt of filteredReceipts) {
            const amount = parseFloat(receipt.total.replace(/[^0-9.-]+/g,"")) || 0;
            const displayCategory = receipt.userCategory || receipt.category; // Use userCategory if available
            categoryMap.set(displayCategory, (categoryMap.get(displayCategory) || 0) + amount);
        }
        return Array.from(categoryMap.entries())
                    .sort((a,b) => b[1] - a[1]);
    }, [filteredReceipts]);

    const spendingByClassification = useMemo(() => {
        const classificationMap = new Map<'Need' | 'Want', number>();
        for (const receipt of filteredReceipts) {
            if (receipt.classification) {
                const amount = parseFloat(receipt.total.replace(/[^0-9.-]+/g,"")) || 0;
                classificationMap.set(receipt.classification, (classificationMap.get(receipt.classification) || 0) + amount);
            }
        }
        return Array.from(classificationMap.entries())
                    .sort((a,b) => b[1] - a[1]);
    }, [filteredReceipts]);

    const needsSpent = useMemo(() => {
        return spendingByClassification.find(([cls]) => cls === 'Need')?.[1] || 0;
    }, [spendingByClassification]);

    const wantsSpent = useMemo(() => {
        return spendingByClassification.find(([cls]) => cls === 'Want')?.[1] || 0;
    }, [spendingByClassification]);

    const maxSpending = useMemo(() => {
        if (spendingByCategory.length === 0) return 1; // Avoid division by zero
        return Math.max(...spendingByCategory.map(([, amount]) => amount));
    }, [spendingByCategory]);

    const budgetProgress = budget > 0 ? (totalSpent / budget) * 100 : 0;
    
    const getProgressColor = (spent: number, total: number) => {
        if (total === 0) return 'bg-gray-400';
        const progress = (spent / total) * 100;
        if (progress > 100) return 'bg-red-500';
        if (progress > 80) return 'bg-yellow-500';
        return 'bg-green-500';
    }

    const availableMonths = useMemo(() => {
        const months = new Set(receipts.map(r => r.date.slice(0, 7)));
        return Array.from(months).sort().reverse();
    }, [receipts]);
    
    const handleBarClick = (category: string) => {
        const spending = spendingByCategory.find(([cat]) => cat === category)?.[1] || 0;
        alert(`Details for ${category}:\n\nTotal Spent: $${spending.toFixed(2)}`);
    };


    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                 <h1 className="text-2xl font-bold">Analytics & Reports</h1>
                 <input
                    type="month"
                    value={filterMonth}
                    onChange={(e) => setFilterMonth(e.target.value)}
                    className="bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 px-2 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                 />
            </div>

            {/* Overall Monthly Budget Tracker */}
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4">Overall Monthly Budget</h2>
                <div className="flex items-center gap-4 mb-4">
                    <label htmlFor="budget" className="font-medium">Set Overall Budget:</label>
                    <input 
                        type="number"
                        id="budget"
                        value={budget}
                        onChange={(e) => setBudget(Number(e.target.value))}
                        className="w-32 p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md"
                    />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between font-mono text-lg">
                        <span className="font-bold text-red-500">${totalSpent.toFixed(2)}</span>
                        <span className="font-bold text-gray-500 dark:text-gray-400">/ ${budget.toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                        <div 
                            className={`h-4 rounded-full transition-all duration-500 ${getProgressColor(totalSpent, budget)}`} 
                            style={{ width: `${Math.min(budgetProgress, 100)}%` }}
                        ></div>
                    </div>
                     <p className={`text-sm font-medium text-right ${budgetProgress > 100 ? 'text-red-500' : 'text-gray-500'}`}>
                        {budgetProgress > 100 
                            ? `Over budget by $${(totalSpent - budget).toFixed(2)}`
                            : `$${(budget - totalSpent).toFixed(2)} remaining`
                        }
                    </p>
                </div>
            </div>

            {/* Needs vs. Wants Budget & Spending */}
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4">Needs vs. Wants Budget</h2>
                
                {/* Needs Budget */}
                <div className="mb-6">
                    <div className="flex items-center gap-4 mb-2">
                        <label htmlFor="needsBudget" className="font-medium text-lg">Needs Budget:</label>
                        <input 
                            type="number"
                            id="needsBudget"
                            value={needsBudget}
                            onChange={(e) => setNeedsBudget(Number(e.target.value))}
                            className="w-32 p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md"
                        />
                    </div>
                    <div className="space-y-1">
                        <div className="flex justify-between font-mono">
                            <span className="font-bold text-red-500">${needsSpent.toFixed(2)} spent</span>
                            <span className="font-bold text-gray-500 dark:text-gray-400">/ ${needsBudget.toFixed(2)} budget</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                            <div 
                                className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(needsSpent, needsBudget)}`} 
                                style={{ width: `${Math.min((needsSpent / needsBudget) * 100, 100)}%` }}
                            ></div>
                        </div>
                        <p className={`text-sm font-medium text-right ${((needsSpent / needsBudget) * 100) > 100 ? 'text-red-500' : 'text-gray-500'}`}>
                            {((needsSpent / needsBudget) * 100) > 100 
                                ? `Over budget by $${(needsSpent - needsBudget).toFixed(2)}`
                                : `$${(needsBudget - needsSpent).toFixed(2)} remaining`
                            }
                        </p>
                    </div>
                </div>

                {/* Wants Budget */}
                <div>
                    <div className="flex items-center gap-4 mb-2">
                        <label htmlFor="wantsBudget" className="font-medium text-lg">Wants Budget:</label>
                        <input 
                            type="number"
                            id="wantsBudget"
                            value={wantsBudget}
                            onChange={(e) => setWantsBudget(Number(e.target.value))}
                            className="w-32 p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md"
                        />
                    </div>
                    <div className="space-y-1">
                        <div className="flex justify-between font-mono">
                            <span className="font-bold text-red-500">${wantsSpent.toFixed(2)} spent</span>
                            <span className="font-bold text-gray-500 dark:text-gray-400">/ ${wantsBudget.toFixed(2)} budget</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                            <div 
                                className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(wantsSpent, wantsBudget)}`} 
                                style={{ width: `${Math.min((wantsSpent / wantsBudget) * 100, 100)}%` }}
                            ></div>
                        </div>
                        <p className={`text-sm font-medium text-right ${((wantsSpent / wantsBudget) * 100) > 100 ? 'text-red-500' : 'text-gray-500'}`}>
                            {((wantsSpent / wantsBudget) * 100) > 100 
                                ? `Over budget by $${(wantsSpent - wantsBudget).toFixed(2)}`
                                : `$${(wantsBudget - wantsBudget).toFixed(2)} remaining`
                            }
                        </p>
                    </div>
                </div>
            </div>

            {/* Spending by Category */}
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4">Spending by Category</h2>
                {spendingByCategory.length > 0 ? (
                     <div className="w-full h-64 overflow-x-auto" role="figure" aria-label="Bar chart showing spending by category">
                        <svg 
                            width={spendingByCategory.length * 60} 
                            height="256"
                            className="min-w-full"
                        >
                             <line x1="0" y1="230" x2="100%" y2="230" className="stroke-gray-300 dark:stroke-gray-600" strokeWidth="1" />
                            {spendingByCategory.map(([category, amount], index) => {
                                const chartAreaHeight = 210; // Reserve space for labels and tooltips
                                const barHeight = Math.max((amount / maxSpending) * chartAreaHeight, 1); // Ensure bar is visible
                                const x = index * 60;
                                const y = 230 - barHeight;

                                const displayName = category.length > 10 ? category.substring(0, 9) + '...' : category;

                                return (
                                    <g key={category} className="group cursor-pointer" onClick={() => handleBarClick(category)}>
                                        <title>{`${category}: $${amount.toFixed(2)}`}</title>
                                        <rect
                                            x={x + 10}
                                            y={y}
                                            width="40"
                                            rx="4"
                                            ry="4"
                                            height={barHeight}
                                            className="fill-cyan-500 transition-all duration-300 group-hover:fill-cyan-400"
                                        />
                                        <text
                                            x={x + 30}
                                            y={235}
                                            dy="0.71em"
                                            textAnchor="middle"
                                            className="fill-gray-500 dark:fill-gray-400 font-medium text-xs"
                                        >
                                            {displayName}
                                        </text>
                                        <text
                                            x={x + 30}
                                            y={y - 5}
                                            textAnchor="middle"
                                            className="font-bold fill-gray-800 dark:fill-gray-200 opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                                        >
                                            ${amount.toFixed(2)}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">No expense data for this month.</p>
                )}
            </div>
        </div>
    );
};

export default ReportsView;
