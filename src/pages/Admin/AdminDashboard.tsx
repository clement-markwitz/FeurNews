import React, {type JSX, useEffect, useState} from 'react';
import { Chart } from 'primereact/chart';
import {
    getAllStats,
    getListBanUsers,
    getTotalPosts,
    getTotalUsers,
    getUserAgeStats,
    getUsersUnderAge,
    unbanUser
} from '../../services';
import type { StatsData, UserData } from "../../types";
import { Toast } from "primereact/toast";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { confirmDialog } from "primereact/confirmdialog";
import { Avatar } from "primereact/avatar";
import { ProgressSpinner } from 'primereact/progressspinner';

/**
 * Props for the AdminDashboard component.
 */
interface AdminDashboardProps {
    /**
     * The authentication token for API requests.
     */
    token: string | null;
}

/**
 * Props for a single statistic row in the dashboard.
 */
interface StatRowProps {
    /**
     * The label for the statistic.
     */
    label: string;
    /**
     * The value of the statistic.
     */
    value: number;
    /**
     * The icon class for the statistic.
     */
    icon: string;
    /**
     * The color theme for the statistic icon.
     */
    color: string;
}

/**
 * Admin dashboard component that displays various statistics and user management features.
 *
 * @param token - The authentication token for API requests.
 * @returns {JSX.Element} The AdminDashboard component.
 */
const AdminDashboard: React.FC<AdminDashboardProps> = ({ token }: AdminDashboardProps): JSX.Element => {
    const toast = React.useRef<Toast>(null);

    // Chart state
    const [chartData, setChartData] = useState({});
    const [chartOptions, setChartOptions] = useState({});

    // Loading state
    const [loading, setLoading] = useState(true);
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalPosts, setTotalPosts] = useState(0);

    // Ban dialog state
    const [showListBan, setShowListBan] = useState<boolean>(false);
    const [bannedUsers, setBannedUsers] = useState<UserData[]>([]);
    const [loadingBannedUsers, setLoadingBannedUsers] = useState(false);

    // All stats state
    const [allStats, setAllStats] = useState<StatsData | null>(null);

    const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

    useEffect(() => {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === "attributes" && mutation.attributeName === "class") {
                    setIsDark(document.documentElement.classList.contains('dark'));
                }
            });
        });
        observer.observe(document.documentElement, { attributes: true });
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const textColor = isDark ? '#ffffff' : '#495057';

        const options = {
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textColor,
                        usePointStyle: true,
                        font: { weight: 'bold' }
                    }
                },
                title: {
                    display: false
                }
            }
        };
        setChartOptions(options);
    }, [isDark]);

    useEffect(() => {
        const fetchData = async () => {
            if (!token) return;

            try {
                const [stats, userCount, postCount, globalStats, under18Count] = await Promise.all([
                    getUserAgeStats(token),
                    getTotalUsers(token),
                    getTotalPosts(token),
                    getAllStats(token),
                    getUsersUnderAge(token, 18)
                ]);

                setTotalUsers(userCount);
                setTotalPosts(postCount);
                setAllStats(globalStats);

                const range40plus = stats.plus40 || 0;
                const range25_39 = Math.max(0, (stats.plus25 || 0) - (stats.plus40 || 0));
                const range18_24 = Math.max(0, (stats.plus18 || 0) - (stats.plus25 || 0));
                const rangeUnder18 = under18Count || 0;

                const data = {
                    labels: ['-18 ans', '18-24 ans', '25-39 ans', '40 ans et +'],
                    datasets: [{
                        data: [rangeUnder18, range18_24, range25_39, range40plus],
                        backgroundColor: ['#2a9d8f', '#fca311', '#e63946', '#1d3557'],
                        hoverBackgroundColor: ['#4ecdc4', '#fcbf49', '#ef476f', '#457b9d'],
                        borderColor: isDark ? '#1f2937' : '#ffffff',
                        borderWidth: 2
                    }]
                };

                setChartData(data);
            } catch (error) {
                console.error("Erreur chargement stats admin", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token, isDark]);

    /**
     * Opens the ban dialog and fetches the list of banned users.
     */
    const openBanDialog = async (): Promise<void> => {
        setShowListBan(true);
        setLoadingBannedUsers(true);
        try {
            const bannedUsersList = await getListBanUsers();
            setBannedUsers(bannedUsersList);
        } catch (error) {
            console.error("Erreur chargement de la liste des bannissements", error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible de charger les utilisateurs bannis." });
        } finally {
            setLoadingBannedUsers(false);
        }
    }

    /**
     * Handles the unbanning of a user after confirmation.
     *
     * @param targetUser - The user to unban.
     */
    const handleUnbanUser = (targetUser: UserData): void => {
        confirmDialog({
            message: `Voulez-vous vraiment débannir ${targetUser.name} ?`,
            header: 'Débannir',
            icon: 'pi pi-refresh',
            acceptLabel: 'Oui, débannir',
            rejectLabel: 'Annuler',
            acceptClassName: 'p-button-success',
            accept: async () => {
                if (!targetUser.userId) return;

                try {
                    await unbanUser(targetUser.userId);
                    setBannedUsers(prev => prev.filter(u => u.userId !== targetUser.userId));
                    toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Utilisateur débanni.' });
                } catch (e) {
                    console.error(e);
                    toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible de débannir." });
                }
            }
        });
    }

    /**
     * Renders a single statistic row.
     *
     * @param props - The properties for the statistic row.
     * @returns {JSX.Element} The StatRow component.
     */
    const StatRow = (props: StatRowProps) => (
        <div className="flex items-center justify-between p-3 border-b border-gray-50 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors rounded-lg">
            <div className="flex items-center gap-3">
                <i className={`pi ${props.icon} text-${props.color}-500 text-lg`}></i>
                <span className="text-gray-600 dark:text-gray-300 font-medium text-sm">{props.label}</span>
            </div>
            <span className="text-[#1d3557] dark:text-white font-black text-lg">{loading ? '-' : props.value}</span>
        </div>
    );

    return (
        <div className="p-4 md:p-10 w-full min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
            <Toast ref={toast} />


            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-[#1d3557] dark:text-white mb-1">Dashboard</h1>
                    <p className="text-gray-500 dark:text-gray-400">Vue d'ensemble</p>
                </div>

                <Button
                    label="Utilisateurs bannis"
                    icon="pi pi-ban"
                    className="!rounded-full !border-gray-300 dark:!border-gray-600 !text-red-600 hover:!bg-red-50 dark:hover:!bg-red-900/20 !bg-white dark:!bg-gray-800 px-4 py-2 shadow-sm transition-colors"
                    outlined
                    onClick={openBanDialog}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="flex flex-col gap-6 w-full">
                    <div className="flex flex-row gap-6 w-full">
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 flex flex-col justify-center items-center w-full transition-colors">
                            <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-full">
                                <i className="pi pi-users text-2xl text-blue-600 dark:text-blue-400"></i>
                            </div>
                            <h2 className="text-gray-500 dark:text-gray-400 font-bold mb-1 text-sm text-center">Utilisateurs</h2>
                            <p className="text-3xl font-black text-[#1d3557] dark:text-white">
                                {loading ? '...' : totalUsers}
                            </p>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 flex flex-col justify-center items-center w-full transition-colors">
                            <div className="mb-3 p-3 bg-orange-50 dark:bg-orange-900/30 rounded-full">
                                <i className="pi pi-file text-2xl text-orange-600 dark:text-orange-400"></i>
                            </div>
                            <h2 className="text-gray-500 dark:text-gray-400 font-bold mb-1 text-sm text-center">Posts Publiés</h2>
                            <p className="text-3xl font-black text-[#1d3557] dark:text-white">
                                {loading ? '...' : totalPosts}
                            </p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 w-full transition-colors">
                        <h2 className="text-gray-500 dark:text-gray-400 font-bold mb-4 text-sm uppercase tracking-wide">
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

                {/* Graphs */}
                <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 flex flex-col items-center w-full h-fit transition-colors">
                    <h3 className="text-[#1d3557] dark:text-white font-bold mb-4 self-start">Répartition par âge</h3>
                    {loading ? (
                        <div className="flex justify-center items-center h-[300px]">
                            <i className="pi pi-spin pi-spinner text-4xl text-[#e63946]"></i>
                        </div>
                    ) : (
                        <div className="w-full max-w-[300px] h-[300px] relative">
                            <Chart type="doughnut" data={chartData} options={chartOptions} className="w-full h-full" />
                        </div>
                    )}
                </div>
            </div>

            <Dialog
                header="Utilisateurs bannis"
                visible={showListBan}
                style={{ width: '90%', maxWidth: '500px' }}
                onHide={() => setShowListBan(false)}
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
            >
                {loadingBannedUsers ? (
                    <div className="flex justify-center p-4">
                        <ProgressSpinner style={{ width: '40px', height: '40px' }} />
                    </div>
                ) : bannedUsers.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                        <i className="pi pi-check-circle text-green-500 text-2xl mb-2"></i>
                        <p>Aucun utilisateur banni.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        {bannedUsers.map((user) => (
                            <div key={user.userId} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                                <div className="flex items-center gap-3">
                                    <Avatar
                                        image={user.avatarUrl}
                                        size="normal"
                                        shape="circle"
                                        className="flex-shrink-0"
                                        style={{ backgroundColor: !user.avatarUrl ? '#fc5522' : undefined, color: '#ffffff' }}
                                        label={!user.avatarUrl ? user.username?.charAt(0).toUpperCase() : undefined}
                                    />
                                    <div>
                                        <p className="font-semibold text-black dark:text-white m-0">{user.name}</p>
                                        <p className="text-gray-500 dark:text-gray-400 text-sm m-0">@{user.username}</p>
                                    </div>
                                </div>
                                <Button
                                    label="Débannir"
                                    icon="pi pi-refresh"
                                    size="small"
                                    className="!rounded-full !bg-red-500 !border-red-500 !text-white hover:!bg-red-600"
                                    onClick={() => handleUnbanUser(user)}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </Dialog>
        </div>
    );
}

export default AdminDashboard;