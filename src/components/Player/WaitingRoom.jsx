import { useGame } from "../../contexts/GameContext";
import Avatar from "../Avatar";

function WaitingRoom() {
  const { player, gameSession, players, leaveGame } = useGame();

  return (
    <div className="card">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">
          ⏳ Waiting for the game to start...
        </h2>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full">
          <span className="text-gray-400">Game Code:</span>
          <span className="text-primary font-mono text-xl font-bold">
            {gameSession?.code}
          </span>
        </div>
      </div>

      {/* Player info */}
      <div className="bg-gradient-to-r from-primary/20 to-accent/20 rounded-xl p-4 mb-6 border border-primary/30">
        <p className="text-gray-400 text-sm mb-2">You joined as:</p>
        <div className="flex items-center gap-3">
          <Avatar name={player?.nickname || ""} size="lg" />
          <p className="text-xl font-bold text-white">{player?.nickname}</p>
        </div>
      </div>

      {/* Players list */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-3">
          🎮 Players ({players.length}/10)
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {players.map((p, index) => (
            <div
              key={p._id || index}
              className={`p-3 rounded-xl flex items-center gap-3 transition-all ${
                p._id === player?._id
                  ? "bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/50"
                  : "bg-white/5 border border-white/10 hover:border-white/20"
              }`}
            >
              <Avatar name={p.nickname} size="md" />
              <div className="flex-1 min-w-0">
                <span className="text-white font-medium truncate block">
                  {p.nickname}
                </span>
                {p._id === player?._id && (
                  <span className="text-primary text-xs">(You)</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Waiting animation */}
      <div className="flex justify-center items-center space-x-2 mb-6">
        <div
          className="w-3 h-3 bg-primary rounded-full animate-bounce"
          style={{ animationDelay: "0ms" }}
        />
        <div
          className="w-3 h-3 bg-accent rounded-full animate-bounce"
          style={{ animationDelay: "150ms" }}
        />
        <div
          className="w-3 h-3 bg-primary rounded-full animate-bounce"
          style={{ animationDelay: "300ms" }}
        />
      </div>

      {/* Leave button */}
      <button
        onClick={leaveGame}
        className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-gray-300 transition-all border border-white/10"
      >
        🚪 Leave Game
      </button>
    </div>
  );
}

export default WaitingRoom;
