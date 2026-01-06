import { Outlet } from "react-router";
import Navbar from "./NavBar.tsx";
import { Button } from "primereact/button";

const Layout = () => {
    return (
        <div className="min-h-screen bg-white">
            <div className="flex justify-center max-w-[1265px] mx-auto">

                <header className="hidden sm:flex flex-col items-end flex-grow-0 sm:w-20 xl:w-72 sticky top-0 h-screen overflow-y-auto z-20">
                    <div className="w-full h-full flex flex-col xl:items-start items-center p-2 xl:pr-8">
                        <Navbar />
                    </div>
                </header>

                <main className="flex-grow flex-shrink-1 w-full max-w-[600px] border-x border-gray-100 min-h-screen pb-20 sm:pb-0">
                    <Outlet />
                </main>

                <aside className="hidden lg:block w-[350px] pl-8 py-4 sticky top-0 h-screen flex-grow-0">
                    {/* Placeholder */}
                </aside>

            </div>

            {/* nav mobile */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 sm:hidden flex justify-around items-center p-3 z-50 pb-safe">
                <Button icon="pi pi-home" rounded text severity="secondary" aria-label="Home" />
                <Button icon="pi pi-search" rounded text severity="secondary" aria-label="Search" />
                <Button icon="pi pi-bell" rounded text severity="secondary" aria-label="Notifications" />
                <Button icon="pi pi-envelope" rounded text severity="secondary" aria-label="Messages" />
            </div>
        </div>
    );
};

export default Layout;