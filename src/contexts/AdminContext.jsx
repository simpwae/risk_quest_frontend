import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { api } from "../utils/api";
import socket from "../utils/socket";

const AdminContext = createContext();

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeGame, setActiveGame] = useState(null);
  const [gamePlayers, setGamePlayers] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1);
  const [gameQuestions, setGameQuestions] = useState([]);
  const [error, setError] = useState(null);

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Socket event handlers for admin
  useEffect(() => {
    if (!isAuthenticated) return;

    // Player list updated
    socket.on("players:updated", (players) => {
      setGamePlayers(players);
    });

    // Game ended
    socket.on("game:ended", () => {
      setActiveGame(null);
      setGamePlayers([]);
      setCurrentQuestionIndex(-1);
      setGameQuestions([]);
    });

    return () => {
      socket.off("players:updated");
      socket.off("game:ended");
    };
  }, [isAuthenticated]);

  // Check if admin is authenticated
  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/admin/status");
      if (response.success) {
        setAdmin(response.admin);
        setIsAuthenticated(true);
      }
    } catch (err) {
      setIsAuthenticated(false);
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Admin login
  const login = async (username, password) => {
    try {
      setError(null);
      const response = await api.post("/admin/login", { username, password });
      if (response.success) {
        setAdmin(response.admin);
        setIsAuthenticated(true);
        return {
          success: true,
          mustChangePassword: response.admin.mustChangePassword,
        };
      }
    } catch (err) {
      setError(err.message || "Login failed");
      return { success: false, error: err.message };
    }
  };

  // Admin logout
  const logout = async () => {
    try {
      await api.post("/admin/logout");
    } finally {
      setAdmin(null);
      setIsAuthenticated(false);
      setActiveGame(null);
      setGamePlayers([]);
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setError(null);
      const response = await api.post("/admin/change-password", {
        currentPassword,
        newPassword,
      });
      if (response.success) {
        setAdmin((prev) => ({ ...prev, mustChangePassword: false }));
        return { success: true };
      }
    } catch (err) {
      setError(err.message || "Password change failed");
      return { success: false, error: err.message };
    }
  };

  // Create new game
  const createGame = async (questionIds) => {
    try {
      setError(null);
      const response = await api.post("/game/create", { questionIds });
      if (response.success) {
        setActiveGame(response.gameSession);
        setGameQuestions(response.gameSession.questions);
        setCurrentQuestionIndex(-1);
        setGamePlayers([]);

        // Join admin to game room
        socket.emit("admin:join-game", { gameCode: response.gameSession.code });

        return { success: true, gameSession: response.gameSession };
      }
    } catch (err) {
      setError(err.message || "Failed to create game");
      return { success: false, error: err.message };
    }
  };

  // Start game
  const startGame = useCallback(() => {
    if (!activeGame) return;
    socket.emit("admin:start-game", { gameCode: activeGame.code });
    setCurrentQuestionIndex(0);
  }, [activeGame]);

  // Next question
  const nextQuestion = useCallback(() => {
    if (!activeGame) return;
    socket.emit("admin:next-question", { gameCode: activeGame.code });
    setCurrentQuestionIndex((prev) => prev + 1);
  }, [activeGame]);

  // End game
  const endGame = useCallback(() => {
    if (!activeGame) return;
    socket.emit("admin:end-game", { gameCode: activeGame.code });
    setActiveGame(null);
    setGamePlayers([]);
    setCurrentQuestionIndex(-1);
    setGameQuestions([]);
  }, [activeGame]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    admin,
    isAuthenticated,
    isLoading,
    activeGame,
    gamePlayers,
    currentQuestionIndex,
    gameQuestions,
    error,
    login,
    logout,
    changePassword,
    createGame,
    startGame,
    nextQuestion,
    endGame,
    clearError,
    checkAuthStatus,
  };

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
