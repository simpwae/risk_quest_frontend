import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import PlayerPage from "./components/Player/PlayerPage";
import AdminDashboard from "./components/Admin/AdminDashboard";
import AdminLogin from "./components/Admin/AdminLogin";
import AdminQuestionManagement from "./components/Admin/AdminQuestionManagement";
import GameHistory from "./components/Admin/GameHistory";
import ResultPage from "./components/Game/ResultPage";

function App() {
  return (
    <Router>
      <div className="App min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Routes>
            {/* Player routes */}
            <Route path="/" element={<PlayerPage />} />
            <Route path="/result" element={<ResultPage />} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/questions"
              element={<AdminQuestionManagement />}
            />
            <Route path="/admin/history" element={<GameHistory />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
