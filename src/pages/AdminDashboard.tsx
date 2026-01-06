import { useEffect, useState } from 'react';
import { Chart } from 'primereact/chart';
import { getUserAgeStats } from '../services/api.ts'

interface AdminDashboardProps {
    token: string | null;
}

export default function AdminDashboard({ token }: AdminDashboardProps) {
    const [chartData, setChartData] = useState({});
    const [chartOptions, setChartOptions] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!token) return;

            try {
                const stats = await getUserAgeStats(token);

                const range40plus = stats.plus40;

                const range25_39 = stats.plus25 - stats.plus40;

                const range18_24 = stats.plus18 - stats.plus25;

                const data = {
                    labels: ['18-24 ans', '25-39 ans', '40 ans et +'],
                    datasets: [
                        {
                            data: [range18_24, range25_39, range40plus],
                            backgroundColor: [
                                '#fca311',
                                '#e63946',
                                '#1d3557'
                            ],
                            hoverBackgroundColor: [
                                '#fcbf49',
                                '#ef476f',
                                '#457b9d'
                            ],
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

    return (
        <div className="p-4 md:p-10 w-full min-h-screen bg-gray-50">
            <h1 className="text-3xl font-black text-[#1d3557] mb-2">
                Dashboard Admin
            </h1>
            <p className="text-gray-500 mb-8">Statistiques globales de FeurNews</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 flex flex-col items-center justify-center">
                    {loading ? (
                        <div className="flex flex-col items-center">
                            <i className="pi pi-spin pi-spinner text-4xl text-[#e63946] mb-4"></i>
                            <p>Chargement des données...</p>
                        </div>
                    ) : (
                        <div className="w-full max-w-[350px] relative">
                            <Chart type="doughnut" data={chartData} options={chartOptions} />
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mt-4">
                                <span className="text-sm text-gray-400 font-bold">AGES</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}