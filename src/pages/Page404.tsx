import React, {type JSX} from 'react';
import { useNavigate } from 'react-router';
import { Button } from 'primereact/button';

/**
 * The component which displays a 404 error page.
 *
 * @returns {JSX.Element} The 404 page component
 */
const Page404: React.FC = (): JSX.Element => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 text-center px-4 transition-colors duration-300">
            <h1 className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-600 mb-4">
                404
            </h1>

            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
                Oups ! Page introuvable.
            </h2>

            <p className="text-gray-500 dark:text-gray-400 mb-8 text-lg max-w-md">
                Il semblerait que vous ayez pris un mauvais tournant. Cette page n'existe pas ou a été déplacée.
            </p>

            <Button
                label="Retour à l'accueil"
                icon="pi pi-home"
                className="p-button-rounded p-button-lg !bg-orange-500 !border-orange-500 hover:!bg-orange-600"
                onClick={() => navigate('/')}
            />
        </div>
    );
};

export default Page404;