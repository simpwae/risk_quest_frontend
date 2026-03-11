import { useState } from "react";
import { useGame } from "../../contexts/GameContext";
import { validateNickname, validateGameCode } from "../../utils/gameUtils";
import Avatar from "../Avatar";

function JoinGame() {
  const { joinGame } = useGame();
  const [gameCode, setGameCode] = useState("");
  const [nickname, setNickname] = useState("");
  const [errors, setErrors] = useState({});
  const [isJoining, setIsJoining] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // Validate inputs
    const codeValidation = validateGameCode(gameCode);
    const nicknameValidation = validateNickname(nickname);

    if (!codeValidation.valid || !nicknameValidation.valid) {
      setErrors({
        gameCode: codeValidation.error,
        nickname: nicknameValidation.error,
      });
      return;
    }

    setIsJoining(true);
    try {
      joinGame(gameCode.toUpperCase().trim(), nickname.trim());
    } finally {
      // State will be updated via socket events
      setTimeout(() => setIsJoining(false), 2000);
    }
  };

  return (
    <div className="card">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          🎯 Join the Quiz!
        </h1>
        <p className="text-gray-400">
          Enter the game code and your nickname to play
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Game Code */}
        <div>
          <label htmlFor="gameCode" className="label">
            Game Code
          </label>
          <input
            type="text"
            id="gameCode"
            value={gameCode}
            onChange={(e) => setGameCode(e.target.value.toUpperCase())}
            placeholder="Enter 6-digit code"
            maxLength={6}
            className={`input text-center text-2xl tracking-widest uppercase ${
              errors.gameCode ? "border-red-500" : ""
            }`}
            disabled={isJoining}
          />
          {errors.gameCode && (
            <p className="mt-1 text-sm text-red-400">{errors.gameCode}</p>
          )}
        </div>

        {/* Nickname with Avatar Preview */}
        <div>
          <label htmlFor="nickname" className="label">
            Your Nickname
          </label>
          <div className="flex gap-3 items-center">
            {nickname.trim() && <Avatar name={nickname.trim()} size="lg" />}
            <input
              type="text"
              id="nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Enter your nickname"
              maxLength={20}
              className={`input flex-1 ${errors.nickname ? "border-red-500" : ""}`}
              disabled={isJoining}
            />
          </div>
          {nickname.trim() && (
            <p className="mt-2 text-sm text-gray-400 text-center">
              This is your avatar! 👆
            </p>
          )}
          {errors.nickname && (
            <p className="mt-1 text-sm text-red-400">{errors.nickname}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isJoining}
          className={`btn-primary w-full py-4 text-lg ${
            isJoining ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {isJoining ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Joining...
            </span>
          ) : (
            "🚀 Join Game"
          )}
        </button>
      </form>

      {/* Info */}
      <div className="mt-8 text-center text-sm text-gray-500">
        <p>Ask the host for the game code</p>
      </div>
    </div>
  );
}

export default JoinGame;
