import './App.css'
import {useState} from "react";
import {BrowserRouter, Route, Routes} from "react-router";
import Register from "./components/Register.tsx";
import Home from "./pages/Home.tsx";

function App() {

    const [token , setToken] = useState<string | null>(localStorage.getItem('authToken'));

    const saveToken = (newToken: string | null) => {
        if (newToken) {
            localStorage.setItem('authToken', newToken);
        } else {
            localStorage.removeItem('authToken');
        }
        setToken(newToken);
    };

  return (
    <div>
        <Home />
        <BrowserRouter>
            <Routes>
                <Route path="/register" element={<Register setToken={saveToken} />} />
            </Routes>
        </BrowserRouter>
    </div>
  )
}

export default App
