import { useState, useCallback } from "react";
import { useAdmin } from "../contexts/AdminContext";
import { questionApi } from "../utils/api";

/**
 * Custom hook for admin game control functionality
 */
export function useGameControl() {
  const {
    activeGame,
    gamePlayers,
    currentQuestionIndex,
    gameQuestions,
    createGame,
    startGame,
    nextQuestion,
    endGame,
  } = useAdmin();

  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all questions for selection
  const fetchQuestions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await questionApi.getAll();
      return response.questions || [];
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Toggle question selection
  const toggleQuestionSelection = useCallback((questionId) => {
    setSelectedQuestions((prev) => {
      if (prev.includes(questionId)) {
        return prev.filter((id) => id !== questionId);
      }
      return [...prev, questionId];
    });
  }, []);

  // Select random questions
  const selectRandomQuestions = useCallback(async (count) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await questionApi.getRandom(count);
      const questionIds = response.questions.map((q) => q._id);
      setSelectedQuestions(questionIds);
      return questionIds;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedQuestions([]);
  }, []);

  // Create and start new game
  const createNewGame = useCallback(async () => {
    if (selectedQuestions.length === 0) {
      setError("Please select at least one question");
      return null;
    }

    try {
      setIsLoading(true);
      setError(null);
      const result = await createGame(selectedQuestions);
      if (result.success) {
        setSelectedQuestions([]);
      }
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [selectedQuestions, createGame]);

  // Check if game can start
  const canStartGame =
    activeGame && gamePlayers.length > 0 && currentQuestionIndex === -1;

  // Check if can go to next question
  const canNextQuestion =
    activeGame &&
    currentQuestionIndex >= 0 &&
    currentQuestionIndex < gameQuestions.length - 1;

  // Check if game is on last question
  const isLastQuestion =
    activeGame && currentQuestionIndex === gameQuestions.length - 1;

  // Current game progress
  const gameProgress = activeGame
    ? {
        current: currentQuestionIndex + 1,
        total: gameQuestions.length,
        percentage:
          gameQuestions.length > 0
            ? ((currentQuestionIndex + 1) / gameQuestions.length) * 100
            : 0,
      }
    : null;

  return {
    // State
    activeGame,
    gamePlayers,
    currentQuestionIndex,
    gameQuestions,
    selectedQuestions,
    isLoading,
    error,
    gameProgress,

    // Computed
    canStartGame,
    canNextQuestion,
    isLastQuestion,

    // Actions
    fetchQuestions,
    toggleQuestionSelection,
    selectRandomQuestions,
    clearSelection,
    createNewGame,
    startGame,
    nextQuestion,
    endGame,
    setError,
  };
}

export default useGameControl;
