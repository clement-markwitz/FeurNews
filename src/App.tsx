import './App.css'
import Navbar from './components/NavBar';

function App() {
    return (
        <div className="flex w-full min-h-screen">
            <header className="flex-none flex justify-content-end">
                <Navbar />
            </header>
            <main className="flex-grow-1 border-right-1 surface-border">
            </main>
        </div>
    )
}

export default App