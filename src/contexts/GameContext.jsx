import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import socket from "../utils/socket";

const GameContext = createContext();

export function GameProvider({ children }) {
  const [player, setPlayer] = useState(null);
  const [gameSession, setGameSession] = useState(null);
  const [players, setPlayers] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswerLocked, setIsAnswerLocked] = useState(false);
  const [answerResult, setAnswerResult] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [gameStatus, setGameStatus] = useState("idle"); // idle, waiting, playing, finished
  const [error, setError] = useState(null);
  const [questionStartTime, setQuestionStartTime] = useState(null);
  const answerSelectionTimeRef = useRef(null);

  // Socket event handlers
  useEffect(() => {
    // Player joined successfully
    socket.on("player:joined", (data) => {
      setPlayer(data.player);
      setGameSession(data.gameSession);
      setPlayers(data.players);
      setGameStatus("waiting");
      setError(null);
    });

    // Player list updated
    socket.on("players:updated", (updatedPlayers) => {
      setPlayers(updatedPlayers);
    });

    // Game started
    socket.on("game:started", (data) => {
      setGameStatus("playing");
      setTotalQuestions(data.totalQuestions);
    });

    // New question received
    socket.on("question:new", (data) => {
      setCurrentQuestion(data.question);
      setQuestionNumber(data.questionNumber);
      setTotalQuestions(data.totalQuestions);
      setSelectedAnswer(null);
      setIsAnswerLocked(false);
      setAnswerResult(null);
      setQuestionStartTime(Date.now());
      answerSelectionTimeRef.current = null;
    });

    // Answer result received
    socket.on("answer:result", (result) => {
      setAnswerResult(result);
      setIsAnswerLocked(true);
    });

    // Leaderboard updated
    socket.on("leaderboard:update", (data) => {
      setLeaderboard(data.leaderboard);
    });

    // Game ended
    socket.on("game:ended", (data) => {
      setGameStatus("finished");
      setLeaderboard(data.leaderboard);
      setCurrentQuestion(null);
    });

    // Error handling
    socket.on("error", (errorMessage) => {
      setError(errorMessage);
    });

    // Cleanup
    return () => {
      socket.off("player:joined");
      socket.off("players:updated");
      socket.off("game:started");
      socket.off("question:new");
      socket.off("answer:result");
      socket.off("leaderboard:update");
      socket.off("game:ended");
      socket.off("error");
    };
  }, []);

  // Join game
  const joinGame = useCallback((gameCode, nickname) => {
    socket.emit("player:join-game", { gameCode, nickname });
  }, []);

  // Select answer (can be changed until locked/submitted)
  const selectAnswer = useCallback(
    (answerIndex) => {
      if (isAnswerLocked) return;
      setSelectedAnswer(answerIndex);
      // Record time of first selection for scoring
      if (answerSelectionTimeRef.current === null) {
        answerSelectionTimeRef.current = Date.now();
      }
    },
    [isAnswerLocked],
  );

  // Lock in and submit answer
  const confirmAnswer = useCallback(() => {
    if (!currentQuestion || isAnswerLocked || selectedAnswer === null) return;

    const responseTimeMs = answerSelectionTimeRef.current
      ? answerSelectionTimeRef.current - questionStartTime
      : Date.now() - questionStartTime;

    setIsAnswerLocked(true);

    socket.emit("player:submit-answer", {
      questionId: currentQuestion._id,
      answerIndex: selectedAnswer,
      responseTimeMs,
    });
  }, [currentQuestion, isAnswerLocked, selectedAnswer, questionStartTime]);

  // Auto-submit on timeout (called by QuestionView when timer ends)
  const submitOnTimeout = useCallback(() => {
    if (!currentQuestion || isAnswerLocked) return;

    setIsAnswerLocked(true);

    if (selectedAnswer !== null) {
      const responseTimeMs = answerSelectionTimeRef.current
        ? answerSelectionTimeRef.current - questionStartTime
        : currentQuestion.timeLimit * 1000;

      socket.emit("player:submit-answer", {
        questionId: currentQuestion._id,
        answerIndex: selectedAnswer,
        responseTimeMs,
      });
    } else {
      // No answer selected - submit timeout
      socket.emit("player:submit-answer", {
        questionId: currentQuestion._id,
        answerIndex: -1,
        responseTimeMs: currentQuestion.timeLimit * 1000,
      });
    }
  }, [currentQuestion, isAnswerLocked, selectedAnswer, questionStartTime]);

  // Legacy submitAnswer for backward compatibility
  const submitAnswer = useCallback(
    (answerIndex) => {
      selectAnswer(answerIndex);
    },
    [selectAnswer],
  );

  // Leave game
  const leaveGame = useCallback(() => {
    socket.emit("player:leave-game");
    resetGame();
  }, []);

  // Reset game state
  const resetGame = useCallback(() => {
    setPlayer(null);
    setGameSession(null);
    setPlayers([]);
    setCurrentQuestion(null);
    setQuestionNumber(0);
    setTotalQuestions(0);
    setSelectedAnswer(null);
    setIsAnswerLocked(false);
    setAnswerResult(null);
    setLeaderboard([]);
    setGameStatus("idle");
    setError(null);
    setQuestionStartTime(null);
    answerSelectionTimeRef.current = null;
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    player,
    gameSession,
    players,
    currentQuestion,
    questionNumber,
    totalQuestions,
    selectedAnswer,
    isAnswerLocked,
    answerResult,
    leaderboard,
    gameStatus,
    error,
    joinGame,
    selectAnswer,
    confirmAnswer,
    submitOnTimeout,
    submitAnswer,
    leaveGame,
    resetGame,
    clearError,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
