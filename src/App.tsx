import { Routes, Route } from 'react-router-dom';
import MatchPage from '@/pages/MatchPage';
import MainPage from '@/pages/MainPage';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white px-4 py-3">
        <nav className="mx-auto max-w-5xl flex items-center gap-6">
          <a href="/" className="font-bold text-lg text-primary">⚽ MatchPulse</a>
          <a href="/live-matches" className="text-sm text-muted hover:text-primary transition">Live</a>
          <a href="/matches" className="text-sm text-muted hover:text-primary transition">Расписание</a>
        </nav>
      </header>
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/matches/:id" element={<MatchPage />} />
        </Routes>
      </main>
    </div>
  );
}