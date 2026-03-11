import { useGame } from "../../contexts/GameContext";
import { getRankSuffix } from "../../utils/gameUtils";
import Avatar from "../Avatar";

function Leaderboard() {
  const { player, leaderboard, resetGame } = useGame();

  const getPlayerRank = () => {
    const index = leaderboard.findIndex(
      (entry) => entry.playerId === player?._id,
    );
    return index >= 0 ? index + 1 : null;
  };

  const playerRank = getPlayerRank();
  const playerEntry = leaderboard.find(
    (entry) => entry.playerId === player?._id,
  );

  return (
    <div className="card">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-white mb-2">🏆 Game Over!</h2>
        <p className="text-gray-400">Final Results</p>
      </div>

      {/* Player's result */}
      {playerRank && (
        <div
          className={`p-6 rounded-xl mb-6 text-center ${
            playerRank === 1
              ? "bg-gradient-to-r from-yellow-500 to-amber-400"
              : playerRank <= 3
                ? "bg-gradient-to-r from-primary/30 to-accent/30 border border-primary/50"
                : "bg-white/10 border border-white/10"
          }`}
        >
          <div className="flex justify-center mb-3">
            <Avatar
              name={playerEntry?.nickname || player?.nickname || ""}
              size="xl"
            />
          </div>
          <p className="text-lg text-gray-300">You finished</p>
          <p
            className={`text-5xl font-bold ${
              playerRank === 1 ? "text-gray-900" : "text-white"
            }`}
          >
            {getRankSuffix(playerRank)}
          </p>
          {playerRank === 1 && <p className="text-3xl mt-2">🥇</p>}
          {playerRank === 2 && <p className="text-3xl mt-2">🥈</p>}
          {playerRank === 3 && <p className="text-3xl mt-2">🥉</p>}
        </div>
      )}

      {/* Leaderboard */}
      <div className="space-y-3 mb-6">
        {leaderboard.map((entry, index) => {
          const rank = index + 1;
          const isCurrentPlayer = entry.playerId === player?._id;

          return (
            <div
              key={entry.playerId}
              className={`flex items-center justify-between p-4 rounded-xl transition-all ${
                rank === 1
                  ? "bg-gradient-to-r from-yellow-500 to-amber-400"
                  : rank === 2
                    ? "bg-gradient-to-r from-gray-400 to-gray-300"
                    : rank === 3
                      ? "bg-gradient-to-r from-amber-700 to-amber-600"
                      : "bg-white/5 border border-white/10"
              } ${isCurrentPlayer && rank > 3 ? "ring-2 ring-primary" : ""}`}
            >
              <div className="flex items-center space-x-3">
                <span
                  className={`w-10 h-10 flex items-center justify-center rounded-full text-lg font-bold ${
                    rank === 1
                      ? "bg-yellow-600/30 text-yellow-900"
                      : rank === 2
                        ? "bg-gray-500/30 text-gray-800"
                        : rank === 3
                          ? "bg-amber-800/30 text-amber-200"
                          : "bg-white/10 text-gray-400"
                  }`}
                >
                  {rank <= 3 ? ["🥇", "🥈", "🥉"][rank - 1] : rank}
                </span>
                <Avatar name={entry.nickname} size="md" />
                <div>
                  <p
                    className={`font-semibold ${rank <= 3 ? "text-gray-900" : "text-white"}`}
                  >
                    {entry.nickname}
                    {isCurrentPlayer && (
                      <span
                        className={`ml-2 ${rank <= 3 ? "text-gray-700" : "text-primary"}`}
                      >
                        (You)
                      </span>
                    )}
                  </p>
                  <p
                    className={`text-sm ${rank <= 3 ? "text-gray-700" : "text-gray-400"}`}
                  >
                    {entry.correctAnswers}/{entry.totalQuestions} correct
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`text-2xl font-bold ${rank <= 3 ? "text-gray-900" : "text-white"}`}
                >
                  {entry.score}
                </p>
                <p
                  className={`text-xs ${rank <= 3 ? "text-gray-700" : "text-gray-500"}`}
                >
                  points
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Play again button */}
      <button onClick={resetGame} className="btn-primary w-full py-4 text-lg">
        🎮 Play Again
      </button>
    </div>
  );
}

export default Leaderboard;
