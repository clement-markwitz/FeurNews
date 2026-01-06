import Feed from "../components/Feed.tsx";
import Navbar from "../components/NavBar.tsx";

function App() {


    return (
        <div className="min-h-screen bg-white flex justify-center max-w-7xl mx-auto">

            <nav className="hidden sm:flex w-20 xl:w-64 flex-col p-4 border-r border-gray-100 sticky top-0 h-screen">
                <Navbar />
            </nav>

            <main className="w-full max-w-[600px] border-r border-gray-100">
                <Feed />
            </main>

            <aside className="hidden lg:block w-80 pl-8 py-4 sticky top-0 h-screen">
            </aside>

        </div>
    );
}

export default App;