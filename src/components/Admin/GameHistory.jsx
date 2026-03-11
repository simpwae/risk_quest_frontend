import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../../contexts/AdminContext";
import { historyApi } from "../../utils/api";
import { formatDate, getRankSuffix } from "../../utils/gameUtils";

function GameHistory() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAdmin();
  const [games, setGames] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/admin/login");
    }
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const loadData = async () => {
    try {
      setIsLoadingData(true);
      const [gamesResponse, statsResponse] = await Promise.all([
        historyApi.getAll(),
        historyApi.getStats(),
      ]);
      setGames(gamesResponse.games || []);
      setStats(statsResponse.stats || null);
    } catch (error) {
      console.error("Failed to load history:", error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleExport = async (gameId) => {
    try {
      const response = await historyApi.export(gameId);
      const blob = new Blob([JSON.stringify(response, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `game-${gameId}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export game:", error);
    }
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-6">Game History</h1>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="card text-center">
            <p className="text-3xl font-bold text-primary">
              {stats.totalGames}
            </p>
            <p className="text-gray-400 text-sm">Total Games</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-success">
              {stats.totalPlayers}
            </p>
            <p className="text-gray-400 text-sm">Total Players</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-secondary">
              {stats.totalQuestions}
            </p>
            <p className="text-gray-400 text-sm">Questions Asked</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-white">
              {stats.averageScore?.toFixed(0) || 0}
            </p>
            <p className="text-gray-400 text-sm">Avg Score</p>
          </div>
        </div>
      )}

      {/* Game List */}
      {isLoadingData ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      ) : games.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 text-lg">No games played yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {games.map((game) => (
            <div key={game._id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-primary font-mono">{game.code}</span>
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        game.status === "completed"
                          ? "bg-green-900 text-green-300"
                          : game.status === "active"
                            ? "bg-blue-900 text-blue-300"
                            : "bg-gray-700 text-gray-300"
                      }`}
                    >
                      {game.status}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    {formatDate(game.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      setSelectedGame(
                        selectedGame?._id === game._id ? null : game,
                      )
                    }
                    className="text-primary hover:text-blue-400 text-sm"
                  >
                    {selectedGame?._id === game._id
                      ? "Hide Details"
                      : "View Details"}
                  </button>
                  <button
                    onClick={() => handleExport(game._id)}
                    className="text-gray-400 hover:text-white text-sm"
                  >
                    Export
                  </button>
                </div>
              </div>

              <div className="flex gap-6 text-sm">
                <div>
                  <span className="text-gray-400">Players: </span>
                  <span className="text-white">
                    {game.players?.length || 0}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Questions: </span>
                  <span className="text-white">
                    {game.questions?.length || 0}
                  </span>
                </div>
                {game.winner && (
                  <div>
                    <span className="text-gray-400">Winner: </span>
                    <span className="text-secondary">
                      🏆 {game.winner.nickname}
                    </span>
                  </div>
                )}
              </div>

              {/* Expanded Details */}
              {selectedGame?._id === game._id && game.leaderboard && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <h4 className="text-white font-semibold mb-3">Leaderboard</h4>
                  <div className="space-y-2">
                    {game.leaderboard.map((entry, index) => (
                      <div
                        key={entry.playerId || index}
                        className={`flex items-center justify-between p-2 rounded ${
                          index === 0 ? "bg-yellow-900/30" : "bg-gray-700"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-6 text-center ${
                              index === 0 ? "text-yellow-400" : "text-gray-400"
                            }`}
                          >
                            {index <= 2
                              ? ["🥇", "🥈", "🥉"][index]
                              : getRankSuffix(index + 1)}
                          </span>
                          <span className="text-white">{entry.nickname}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-gray-400">
                            {entry.correctAnswers}/{entry.totalQuestions}{" "}
                            correct
                          </span>
                          <span className="text-white font-semibold">
                            {entry.score} pts
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GameHistory;
