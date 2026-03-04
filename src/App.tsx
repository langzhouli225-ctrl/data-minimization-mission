import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import EntrancePage from './pages/EntrancePage';
import MainPage from './pages/MainPage';
import LogPage from './pages/LogPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<EntrancePage />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/logs" element={<LogPage />} />
      </Routes>
    </Router>
  );
}
