import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'
import GameDetail from './pages/GameDetail'
function App() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-court-black text-white">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
    
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/scores/:gameId" element={<GameDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
