import React, { ReactNode } from 'react';

interface HeaderProps {
    children: ReactNode;
    className?: string;
}

const PageHeader: React.FC<HeaderProps> = ({ children, className = '' }) => {
    return (
        <div className={`sticky top-14 sm:top-0 z-50 w-full bg-white/85 dark:bg-gray-900/85 backdrop-blur-md border-y border-gray-100 dark:border-gray-800 px-4 py-2 transition-colors duration-300 ${className}`}>
            <div className="flex items-center justify-between gap-3 h-10 text-xl font-bold text-black dark:text-white">
                {children}
            </div>
        </div>
    );
};

export default PageHeader;