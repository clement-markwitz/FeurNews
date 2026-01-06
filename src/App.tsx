import './App.css'
import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import Register from "./components/Register.tsx";
import Login from "./components/Login.tsx";
import Home from "./pages/Home.tsx";

function App() {
    const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));

    const saveToken = (newToken: string | null) => {
        if (newToken) {
            localStorage.setItem('authToken', newToken);
        } else {
            localStorage.removeItem('authToken');
        }
        setToken(newToken);
    };

    return (
        <BrowserRouter>
            <Routes>
                {/* La page d'accueil avec ton nouveau design */}
                <Route path="/" element={<Home />} />

                {/* La page d'inscription */}
                <Route path="/register" element={<Register setToken={saveToken} />} />

                {/* Tu pourras ajouter ta page de login ici plus tard */}
                <Route path="/auth" element={<div>Page de connexion à venir</div>} />
                <Route path="/login" element={<Login token={token} setToken={saveToken}/> }/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;