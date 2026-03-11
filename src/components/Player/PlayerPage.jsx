import { useState } from "react";
import { useGame } from "../../contexts/GameContext";
import JoinGame from "./JoinGame";
import WaitingRoom from "./WaitingRoom";
import QuestionView from "../Game/QuestionView";
import Leaderboard from "../Game/Leaderboard";

function PlayerPage() {
  const { gameStatus, error, clearError } = useGame();

  // Render based on game status
  const renderContent = () => {
    switch (gameStatus) {
      case "idle":
        return <JoinGame />;
      case "waiting":
        return <WaitingRoom />;
      case "playing":
        return <QuestionView />;
      case "finished":
        return <Leaderboard />;
      default:
        return <JoinGame />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Error display */}
      {error && (
        <div className="mb-4 p-4 bg-red-900/50 border border-red-500 rounded-lg flex justify-between items-center">
          <span className="text-red-300">{error}</span>
          <button
            onClick={clearError}
            className="text-red-400 hover:text-red-300"
          >
            ✕
          </button>
        </div>
      )}

      {renderContent()}
    </div>
  );
}

export default PlayerPage;
