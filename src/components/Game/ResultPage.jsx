import { useNavigate } from "react-router-dom";
import { useGame } from "../../contexts/GameContext";
import Leaderboard from "./Leaderboard";

function ResultPage() {
  const navigate = useNavigate();
  const { leaderboard, resetGame } = useGame();

  if (leaderboard.length === 0) {
    // Redirect to home if no game data
    navigate("/");
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Leaderboard />
    </div>
  );
}

export default ResultPage;
