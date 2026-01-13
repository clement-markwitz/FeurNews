import { useNavigate, useLocation } from "react-router";
import { Button } from "primereact/button";
import { Ripple } from "primereact/ripple";
import { classNames } from "primereact/utils";
import {useEffect, useState} from "react";
import { getMe} from "../services";
import type {UserData} from "../types";

export default function MobileNavbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const currentPath = location.pathname;
    const [user,setUser]= useState<UserData | null>(null);

    useEffect(() => {
        (async () => {
            const userData = await getMe();
            setUser(userData);
        })();
    }, [user]);

    const navItems = [
        { label: 'Home', icon: 'pi pi-home', path: '/home' },
        { label: 'Search', icon: 'pi pi-search', path: '/search' },
        { label: 'Pages', icon: 'pi pi-users', path: '/pages' },
        { label: 'Messages', icon: 'pi pi-envelope', path: '/messages' },
        {label:'Dashboard', icon: 'pi pi-chart-bar', path: '/dashboard' },
    ];

    const isActive = (path: string) => {
        if (currentPath === path) return true;
        return currentPath.startsWith(path + '/');

    };

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 sm:hidden pb-safe transition-colors duration-300">
            <div className="flex justify-around items-center px-2 py-3">
                {navItems.map((item) => {
                    const active = isActive(item.path);
                    if (item.label=='Dashboard' && user?.role!='ROLE_ADMIN'){
                        return
                    }
                    return (
                        <div key={item.path} className="relative flex flex-col items-center">
                            <Button
                                rounded
                                text
                                className={classNames(
                                    "p-ripple transition-all duration-300 w-12 h-12 flex items-center justify-center",
                                    {
                                        'bg-red-50 dark:bg-gray-800 text-[#e63946]': active,
                                        'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800': !active
                                    }
                                )}
                                onClick={() => navigate(item.path)}
                            >
                                <i className={classNames(
                                    item.icon,
                                    "text-xl transition-transform duration-300",
                                    { 'scale-110 font-bold': active }
                                )}></i>
                                <Ripple />
                            </Button>
                            {active && (
                                <span className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311]"></span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}