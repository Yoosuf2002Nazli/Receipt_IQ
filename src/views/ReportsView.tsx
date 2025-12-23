import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from 'recharts';

interface FirestoreReceipt {
    id: string;
    imageUrl: string;
    dateAdded: any;
    status: string;
    userId: string;
    amount?: string | number;
    category?: string;
    total?: string | number;
}

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#14b8a6'];

const ReportsView: React.FC = () => {
    const { user } = useAuth();
    const [receipts, setReceipts] = useState<FirestoreReceipt[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch receipts from Firestore
    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        const fetchReceipts = async () => {
            try {
                const q = query(
                    collection(db, 'receipts'),
                    where('userId', '==', user.uid)
                );

                const querySnapshot = await getDocs(q);
                const fetchedReceipts: FirestoreReceipt[] = [];

                querySnapshot.forEach((doc) => {
                    fetchedReceipts.push({
                        id: doc.id,
                        ...doc.data()
                    } as FirestoreReceipt);
                });

                setReceipts(fetchedReceipts);
            } catch (error) {
                console.error('Error fetching receipts:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchReceipts();
    }, [user]);

    // Sanitize amount - strip $ and convert to number
    const sanitizeAmount = (amount: string | number | undefined): number => {
        if (!amount) return 0;
        if (typeof amount === 'number') return amount;

        const cleaned = amount.replace(/[^0-9.-]+/g, '');
        const parsed = parseFloat(cleaned);
        return isNaN(parsed) ? 0 : parsed;
    };

    // Calculate total spent
    const totalSpent = useMemo(() => {
        return receipts.reduce((sum, receipt) => {
            const amount = sanitizeAmount(receipt.amount || receipt.total);
            return sum + amount;
        }, 0);
    }, [receipts]);

    // Calculate projected monthly total
    const projectedMonthly = useMemo(() => {
        const currentDay = new Date().getDate();
        if (currentDay === 0 || totalSpent === 0) return 0;
        return (totalSpent / currentDay) * 30;
    }, [totalSpent]);

    // Group by category
    const categoryData = useMemo(() => {
        const categoryMap = new Map<string, number>();

        receipts.forEach(receipt => {
            const category = receipt.category || 'Uncategorized';
            const amount = sanitizeAmount(receipt.amount || receipt.total);
            categoryMap.set(category, (categoryMap.get(category) || 0) + amount);
        });

        return Array.from(categoryMap.entries())
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);
    }, [receipts]);

    // Calculate daily data for last 7 days
    const dailyData = useMemo(() => {
        const today = new Date();
        const last7Days: { date: string, amount: number, day: string }[] = [];

        // Create array for last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

            last7Days.push({
                date: dateStr,
                day: dayName,
                amount: 0
            });
        }

        // Group receipts by date
        receipts.forEach(receipt => {
            if (!receipt.dateAdded) return;

            // Convert Firestore Timestamp to Date
            let receiptDate: Date;
            if (receipt.dateAdded.toDate) {
                receiptDate = receipt.dateAdded.toDate();
            } else if (receipt.dateAdded.seconds) {
                receiptDate = new Date(receipt.dateAdded.seconds * 1000);
            } else {
                receiptDate = new Date(receipt.dateAdded);
            }

            const dateStr = receiptDate.toISOString().split('T')[0];
            const dayData = last7Days.find(d => d.date === dateStr);

            if (dayData) {
                const amount = sanitizeAmount(receipt.amount || receipt.total);
                dayData.amount += amount;
            }
        });

        return last7Days;
    }, [receipts]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Please sign in to view analytics</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Analytics Dashboard</h1>

            {/* KPI Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Total Spent Card */}
                <div className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg text-white">
                    <p className="text-sm opacity-90 mb-1">Total Spent</p>
                    <p className="text-4xl font-bold">${totalSpent.toFixed(2)}</p>
                    <p className="text-xs opacity-75 mt-2">All time</p>
                </div>

                {/* Projected Monthly Card */}
                <div className="p-6 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl shadow-lg text-white">
                    <p className="text-sm opacity-90 mb-1">Projected Monthly</p>
                    <p className="text-4xl font-bold">${projectedMonthly.toFixed(2)}</p>
                    <p className="text-xs opacity-75 mt-2">Based on current spending rate</p>
                </div>

                {/* Receipts Scanned Card */}
                <div className="p-6 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg text-white">
                    <p className="text-sm opacity-90 mb-1">Receipts Scanned</p>
                    <p className="text-4xl font-bold">{receipts.length}</p>
                    <p className="text-xs opacity-75 mt-2">Total count</p>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart - Spending by Category */}
                <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">
                        Spending by Category
                    </h2>

                    {categoryData.length > 0 ? (
                        <div className="flex justify-center">
                            <PieChart width={350} height={350}>
                                <Pie
                                    data={categoryData}
                                    cx={175}
                                    cy={175}
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value: number) => `$${value.toFixed(2)}`}
                                    contentStyle={{
                                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: 'white'
                                    }}
                                />
                            </PieChart>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-400 dark:text-gray-500">No data available</p>
                        </div>
                    )}
                </div>

                {/* Bar Chart - Last 7 Days */}
                <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-semibold mb-4 text-purple-600 dark:text-purple-400">
                        Spending Last 7 Days
                    </h2>

                    {dailyData.some(d => d.amount > 0) ? (
                        <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={dailyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                                <XAxis
                                    dataKey="day"
                                    stroke="#9ca3af"
                                    style={{ fontSize: '12px' }}
                                />
                                <YAxis
                                    stroke="#9ca3af"
                                    style={{ fontSize: '12px' }}
                                    tickFormatter={(value) => `$${value}`}
                                />
                                <Tooltip
                                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Spent']}
                                    contentStyle={{
                                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: 'white'
                                    }}
                                />
                                <Legend />
                                <Bar dataKey="amount" fill="#8b5cf6" name="Amount" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-400 dark:text-gray-500">No spending in the last 7 days</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Category Details Table */}
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
                    Category Details
                </h2>

                {categoryData.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Category</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Amount</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Percentage</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categoryData.map((category, index) => {
                                    const percentage = totalSpent > 0 ? (category.value / totalSpent) * 100 : 0;
                                    return (
                                        <tr key={category.name} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="py-3 px-4 flex items-center gap-3">
                                                <div
                                                    className="w-3 h-3 rounded-full"
                                                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                                ></div>
                                                <span className="font-medium text-gray-800 dark:text-white">
                                                    {category.name}
                                                </span>
                                            </td>
                                            <td className="text-right py-3 px-4 font-bold text-gray-800 dark:text-white">
                                                ${category.value.toFixed(2)}
                                            </td>
                                            <td className="text-right py-3 px-4 text-gray-600 dark:text-gray-400">
                                                {percentage.toFixed(1)}%
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <p className="text-gray-400 dark:text-gray-500">No categories to display</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportsView;
