import { Button } from 'primereact/button'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import LoginForm from './components/LoginForm'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <nav className="p-4 border-b border-gray-200 bg-white flex gap-6">
        <Link to="/" className="text-gray-600 hover:text-primary font-medium transition-colors">Home</Link>
        <Link to="/login" className="text-gray-600 hover:text-primary font-medium transition-colors">Login</Link>
      </nav>
      <Routes>
        <Route path="/" element={
          <div className="flex flex-column align-items-center">
            <h1>Home Page</h1>
            <Button label="Click Me" />
          </div>
        } />
        <Route path="/login" element={
          <div className="min-h-screen flex items-center justify-center bg-white">
            <LoginForm />
          </div>
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App
