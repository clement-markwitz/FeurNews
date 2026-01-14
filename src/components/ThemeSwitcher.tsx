import React, {useState, useEffect, type JSX} from 'react';

/**
 * Props for the ThemeSwitcher component.
 */
interface ThemeSwitcherProps {
    /**
     * The width of the theme switcher button.
     */
    width?: number;
    /**
     * The height of the theme switcher button.
     */
    height?: number;
}

/**
 * A button component that allows users to switch between light and dark themes with a smooth animation.
 *
 * @param width - The width of the button.
 * @param height - The height of the button.
 * @returns {JSX.Element} The ThemeSwitcher component.
 */
const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ width, height }): JSX.Element => {
    const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

    /**
     * Effect to listen for changes in localStorage to sync theme across tabs.
     */
    useEffect(() => {
        const checkTheme = (): void => setIsDark(document.documentElement.classList.contains('dark'));
        window.addEventListener('storage', checkTheme);
        return () => window.removeEventListener('storage', checkTheme);
    }, []);

    /**
     * Toggles the theme between light and dark modes with an animated transition.
     */
    const toggleTheme = (): void => {
        const nextState = !isDark;

        if (nextState) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
        setIsDark(nextState);
    };

    return (
        <button
            onClick={toggleTheme}
            className={`
                relative flex items-center cursor-pointer justify-center 
                h-${height} w-${width} rounded-full 
                transition-all duration-300 ease-out
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e63946]
                active:scale-90 shadow-lg hover:shadow-xl
                ${isDark
                ? 'bg-gray-800 hover:bg-gray-700 ring-offset-gray-900'
                : 'bg-white hover:bg-gray-50 ring-offset-white'
            }
            `}
            aria-label="Changer le thème"
        >
            <div className="relative w-6 h-6">
                <div className={`
                    absolute inset-0 flex items-center justify-center
                    transition-all duration-500 ease-in-out transform
                    ${isDark ? 'translate-y-8 rotate-90 opacity-0' : 'translate-y-0 rotate-0 opacity-100'}
                `}>
                    <i className="pi pi-sun text-xl text-orange-500 leading-none" />
                </div>

                <div className={`
                    absolute inset-0 flex items-center justify-center
                    transition-all duration-500 ease-in-out transform
                    ${isDark ? 'translate-y-0 rotate-0 opacity-100' : '-translate-y-8 -rotate-90 opacity-0'}
                `}>
                    <i className="pi pi-moon text-xl text-blue-400 leading-none" />
                </div>
            </div>
        </button>
    );
}

export default ThemeSwitcher;