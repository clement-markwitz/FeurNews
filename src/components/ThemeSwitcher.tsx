import React, { useState, useEffect } from 'react';

interface ThemeSwitcherProps {
    width?: number;
    height?: number;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ width, height }) => {
    const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

    useEffect(() => {
        const checkTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
        window.addEventListener('storage', checkTheme);
        return () => window.removeEventListener('storage', checkTheme);
    }, []);

    const toggleTheme = (event: React.MouseEvent) => {
        const nextState = !isDark;
        const applyTheme = () => {
            if (nextState) {
                document.documentElement.classList.add('dark');
                localStorage.setItem('theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('theme', 'light');
            }
            setIsDark(nextState);
        };

        if (!document.startViewTransition) {
            applyTheme();
            return;
        }

        // I detect the click of the user
        const x = event.clientX;
        const y = event.clientY;

        // calcul of the radius of the animation
        const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

        const transition = document.startViewTransition(() => {
            applyTheme();
        });

        transition.ready.then(() => {

            // Define the clip path for the animation (The animation itself)
            const clipPath = [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
            ];

            document.documentElement.animate(
                {
                    clipPath: nextState ? [...clipPath].reverse() : clipPath,
                },
                {
                    duration: 500,
                    easing: 'ease-in-out',
                    pseudoElement: nextState ? '::view-transition-old(root)' : '::view-transition-new(root)',
                }
            );
        });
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