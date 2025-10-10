// src/App.js
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Pages
import Loader from './components/Loader';
import Home from './pages/Home';
import CustomRoom from './pages/CustomRoom';
import GameRoom from './pages/GameRoom';
import Leaderboard from './pages/Leaderboard';
import Login from './pages/LoginPage';
import Profile from './pages/Profile';
import Queue from './pages/Queue';
import Register from './pages/RegisterPage';
import Setting from './pages/SettingsPage';
import ErrorPage from './pages/ErrorPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Loader />} />
        <Route path="/home" element={<Home />} />
        <Route path="/custom-room" element={<CustomRoom />} />
        <Route path="/game" element={<GameRoom />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/register" element={<Register />} />
        <Route path="/setting" element={<Setting />} />
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </Router>
  );
}

export default App;
