import { useEffect, useState } from 'react';
import { Chart } from 'primereact/chart';
import { getAllStats, getTotalPosts, getTotalUsers, getUserAgeStats } from '../services';
import type { StatsData } from "../types";

interface AdminDashboardProps {
    token: string | null;
}

/**
 * The admin dashboard component
 * @param {AdminDashboardProps} props The props of the component
 * @returns {JSX.Element} The admin dashboard component
 */
export default function AdminDashboard({ token }: AdminDashboardProps) {
    const [chartData, setChartData] = useState({});
    const [chartOptions, setChartOptions] = useState({});
    const [loading, setLoading] = useState(true);
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalPosts, setTotalPosts] = useState(0);

    const [allStats, setAllStats] = useState<StatsData | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            if (!token) return;

            try {
                const [stats, userCount, postCount, globalStats] = await Promise.all([
                    getUserAgeStats(token),
                    getTotalUsers(token),
                    getTotalPosts(token),
                    getAllStats(token)
                ]);

                setTotalUsers(userCount);
                setTotalPosts(postCount);
                setAllStats(globalStats);

                const range40plus = stats.plus40 || 0;
                const range25_39 = Math.max(0, (stats.plus25 || 0) - (stats.plus40 || 0));
                const range18_24 = Math.max(0, (stats.plus18 || 0) - (stats.plus25 || 0));

                const data = {
                    labels: ['18-24 ans', '25-39 ans', '40 ans et +'],
                    datasets: [
                        {
                            data: [range18_24, range25_39, range40plus],
                            backgroundColor: ['#fca311', '#e63946', '#1d3557'],
                            hoverBackgroundColor: ['#fcbf49', '#ef476f', '#457b9d'],
                            borderColor: '#ffffff',
                            borderWidth: 2
                        }
                    ]
                };

                const options = {
                    cutout: '60%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: '#495057',
                                usePointStyle: true,
                                font: { weight: 'bold' }
                            }
                        },
                        title: {
                            display: true,
                            text: 'Répartition par Âge',
                            font: { size: 16 }
                        }
                    }
                };

                setChartData(data);
                setChartOptions(options);
            } catch (error) {
                console.error("Erreur chargement stats admin", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token]);

    const StatRow = ({ label, value, icon, color }: any) => (
        <div className="flex items-center justify-between p-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors rounded-lg">
            <div className="flex items-center gap-3">
                <i className={`pi ${icon} text-${color}-500 text-lg`}></i>
                <span className="text-gray-600 font-medium text-sm">{label}</span>
            </div>
            <span className="text-[#1d3557] font-black text-lg">{loading ? '-' : value}</span>
        </div>
    );

    return (
        <div className="p-4 md:p-10 w-full min-h-screen bg-gray-50">
            <h1 className="text-3xl font-black text-[#1d3557] mb-2">Dashboard</h1>
            <p className="text-gray-500 mb-8">Vue d'ensemble</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

                <div className="flex flex-col gap-6 w-full">

                    <div className="flex flex-row gap-6 w-full">
                        <div className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100 flex flex-col justify-center items-center w-full">
                            <div className="mb-3 p-3 bg-blue-50 rounded-full">
                                <i className="pi pi-users text-2xl text-blue-600"></i>
                            </div>
                            <h2 className="text-gray-500 font-bold mb-1 text-sm text-center">Utilisateurs</h2>
                            <p className="text-3xl font-black text-[#1d3557]">
                                {loading ? '...' : totalUsers}
                            </p>
                        </div>

                        <div className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100 flex flex-col justify-center items-center w-full">
                            <div className="mb-3 p-3 bg-orange-50 rounded-full">
                                <i className="pi pi-file text-2xl text-orange-600"></i>
                            </div>
                            <h2 className="text-gray-500 font-bold mb-1 text-sm text-center">Posts Publiés</h2>
                            <p className="text-3xl font-black text-[#1d3557]">
                                {loading ? '...' : totalPosts}
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 w-full">
                        <h2 className="text-gray-500 font-bold mb-4 text-sm uppercase tracking-wide">
                            Détails de l'activité
                        </h2>

                        <div className="flex flex-col gap-1">
                            <StatRow label="Pages créées" value={allStats?.nbPages || 0} icon="pi-book" color="purple" />
                            <StatRow label="Abonnements (Follows)" value={allStats?.nbFollows || 0} icon="pi-user-plus" color="pink" />
                            <StatRow label="Notes / J'aime" value={allStats?.nbNotes || 0} icon="pi-star" color="yellow" />
                            <StatRow label="Messages privés (DM)" value={allStats?.nbDms || 0} icon="pi-envelope" color="blue" />
                            <StatRow label="Commentaires" value={allStats?.nbComments || 0} icon="pi-comments" color="green" />
                        </div>
                    </div>

                </div>

                {/* === GRAPH === */}
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center w-full h-fit">
                    <h3 className="text-[#1d3557] font-bold mb-4 self-start">Répartition par âge</h3>
                    {loading ? (
                        <i className="pi pi-spin pi-spinner text-4xl text-[#e63946]"></i>
                    ) : (
                        <div className="w-full max-w-[300px] h-[300px] relative">
                            <Chart type="doughnut" data={chartData} options={chartOptions} className="w-full h-full" />
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mt-2">
                                <span className="text-xs text-gray-400 font-bold">AGES</span>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}