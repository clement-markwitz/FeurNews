import React, {type JSX, type ReactNode} from 'react';

/**
 * Props for the PageHeader component.
 */
interface HeaderProps {
    /**
     * The child elements to be rendered inside the header.
     */
    children: ReactNode;
    /**
     * Additional CSS classes to apply to the header container.
     */
    className?: string;
}

/**
 * A sticky page header component that remains at the top of the viewport during scrolling.
 * It features a semi-transparent background with a blur effect and a border.
 * The header is designed to hold navigation elements or titles.
 *
 * @param props - The properties for the PageHeader component.
 * @param children - The child elements to be rendered inside the header.
 * @param className - Additional CSS classes to apply to the header container.
 * @returns {JSX.Element} The PageHeader component.
 */
const PageHeader: React.FC<HeaderProps> = ({ children, className = '' }): JSX.Element => {
    return (
        <div className={`sticky top-14 sm:top-0 z-50 w-full bg-white/85 dark:bg-gray-900/85 backdrop-blur-md border-y border-gray-100 dark:border-gray-800 px-4 py-2 transition-colors duration-300 ${className}`}>
            <div className="flex items-center justify-between gap-3 h-10 text-xl font-bold text-black dark:text-white">
                {children}
            </div>
        </div>
    );
};

export default PageHeader;