import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../../contexts/AdminContext";
import useGameControl from "../../hooks/useGameControl";
import { questionApi } from "../../utils/api";

// Predefined categories with icons
const CATEGORIES = [
  {
    id: "General Knowledge",
    name: "General Knowledge",
    icon: "🧠",
    color: "from-purple-500 to-indigo-500",
  },
  {
    id: "Science",
    name: "Science",
    icon: "🔬",
    color: "from-green-500 to-emerald-500",
  },
  {
    id: "Technology",
    name: "Technology",
    icon: "💻",
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "History",
    name: "History",
    icon: "📜",
    color: "from-amber-500 to-orange-500",
  },
  {
    id: "Geography",
    name: "Geography",
    icon: "🌍",
    color: "from-teal-500 to-green-500",
  },
  {
    id: "Mathematics",
    name: "Mathematics",
    icon: "🔢",
    color: "from-pink-500 to-rose-500",
  },
  {
    id: "Literature",
    name: "Literature",
    icon: "📚",
    color: "from-violet-500 to-purple-500",
  },
  {
    id: "Sports",
    name: "Sports",
    icon: "⚽",
    color: "from-red-500 to-orange-500",
  },
  {
    id: "Entertainment",
    name: "Entertainment",
    icon: "🎬",
    color: "from-yellow-500 to-amber-500",
  },
  {
    id: "Music",
    name: "Music",
    icon: "🎵",
    color: "from-fuchsia-500 to-pink-500",
  },
  { id: "Art", name: "Art", icon: "🎨", color: "from-rose-500 to-red-500" },
  {
    id: "Nature",
    name: "Nature",
    icon: "🌿",
    color: "from-lime-500 to-green-500",
  },
];

// Helper to find category info
const getCategoryInfo = (categoryId) => {
  return (
    CATEGORIES.find(
      (c) =>
        c.id === categoryId ||
        c.name.toLowerCase() === categoryId?.toLowerCase(),
    ) || {
      id: categoryId,
      name: categoryId,
      icon: "📝",
      color: "from-gray-500 to-gray-600",
    }
  );
};

function AdminDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAdmin();
  const {
    activeGame,
    gamePlayers,
    currentQuestionIndex,
    gameQuestions,
    canStartGame,
    canNextQuestion,
    isLastQuestion,
    startGame,
    nextQuestion,
    endGame,
  } = useGameControl();

  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [isCreatingGame, setIsCreatingGame] = useState(false);
  const [categorySelection, setCategorySelection] = useState({}); // { categoryId: count }
  const [selectionMode, setSelectionMode] = useState("category"); // 'category' or 'individual'
  const [expandedCategories, setExpandedCategories] = useState({}); // { categoryId: boolean }
  const { createGame } = useAdmin();

  // Group questions by category
  const questionsByCategory = useMemo(() => {
    const grouped = {};
    questions.forEach((q) => {
      const cat = q.category || "General Knowledge";
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(q);
    });
    return grouped;
  }, [questions]);

  // Available categories that have questions
  const availableCategories = useMemo(() => {
    return Object.keys(questionsByCategory)
      .map((catId) => {
        const catInfo = getCategoryInfo(catId);
        return {
          ...catInfo,
          count: questionsByCategory[catId].length,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [questionsByCategory]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/admin/login");
    }
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      loadQuestions();
    }
  }, [isAuthenticated]);

  const loadQuestions = async () => {
    try {
      const response = await questionApi.getAll();
      setQuestions(response.questions || []);
    } catch (error) {
      console.error("Failed to load questions:", error);
    }
  };

  const toggleQuestion = (id) => {
    setSelectedQuestions((prev) =>
      prev.includes(id) ? prev.filter((q) => q !== id) : [...prev, id],
    );
  };

  const updateCategoryCount = (categoryId, count) => {
    setCategorySelection((prev) => ({
      ...prev,
      [categoryId]: Math.max(
        0,
        Math.min(count, questionsByCategory[categoryId]?.length || 0),
      ),
    }));
  };

  const selectFromCategory = (categoryId, count) => {
    const categoryQuestions = questionsByCategory[categoryId] || [];
    const questionsToAdd = categoryQuestions.slice(0, count).map((q) => q._id);

    // Remove any previously selected questions from this category
    const otherCategoryQuestions = selectedQuestions.filter(
      (id) => !categoryQuestions.find((q) => q._id === id),
    );

    setSelectedQuestions([...otherCategoryQuestions, ...questionsToAdd]);
  };

  const getSelectedCountByCategory = (categoryId) => {
    const categoryQuestions = questionsByCategory[categoryId] || [];
    return selectedQuestions.filter((id) =>
      categoryQuestions.find((q) => q._id === id),
    ).length;
  };

  const handleCreateGameFromCategories = () => {
    const questionsToInclude = [];

    Object.entries(categorySelection).forEach(([categoryId, count]) => {
      if (count > 0) {
        const categoryQuestions = questionsByCategory[categoryId] || [];
        const selected = categoryQuestions.slice(0, count).map((q) => q._id);
        questionsToInclude.push(...selected);
      }
    });

    if (questionsToInclude.length === 0) {
      alert("Please select questions from at least one category");
      return;
    }

    setSelectedQuestions(questionsToInclude);
    handleCreateGame(questionsToInclude);
  };

  const handleCreateGame = async (questionIds = selectedQuestions) => {
    if (questionIds.length === 0) {
      alert("Please select at least one question");
      return;
    }

    setIsCreatingGame(true);
    try {
      const result = await createGame(questionIds);
      if (result.success) {
        setSelectedQuestions([]);
        setCategorySelection({});
      }
    } catch (error) {
      console.error("Failed to create game:", error);
    } finally {
      setIsCreatingGame(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-6">Admin Dashboard</h1>

      {/* Active Game Panel */}
      {activeGame ? (
        <div className="card mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Active Game</h2>
              <p className="text-gray-400">
                Code:{" "}
                <span className="text-primary font-mono text-2xl">
                  {activeGame.code}
                </span>
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-sm ${
                currentQuestionIndex === -1
                  ? "bg-yellow-600 text-yellow-100"
                  : "bg-green-600 text-green-100"
              }`}
            >
              {currentQuestionIndex === -1 ? "Waiting" : "In Progress"}
            </span>
          </div>

          {/* Players */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-white mb-2">
              Players ({gamePlayers.length}/10)
            </h3>
            <div className="flex flex-wrap gap-2">
              {gamePlayers.length === 0 ? (
                <p className="text-gray-400">Waiting for players to join...</p>
              ) : (
                gamePlayers.map((player, index) => (
                  <span
                    key={player._id || index}
                    className="px-3 py-1 bg-gray-700 rounded-full text-white"
                  >
                    {player.nickname}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Progress */}
          {currentQuestionIndex >= 0 && (
            <div className="mb-4">
              <p className="text-gray-400">
                Question {currentQuestionIndex + 1} of {gameQuestions.length}
              </p>
              <div className="w-full h-2 bg-gray-700 rounded-full mt-2">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{
                    width: `${((currentQuestionIndex + 1) / gameQuestions.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Game Controls */}
          <div className="flex gap-3">
            {canStartGame && (
              <button onClick={startGame} className="btn btn-success">
                Start Game
              </button>
            )}
            {canNextQuestion && (
              <button onClick={nextQuestion} className="btn btn-primary">
                Next Question
              </button>
            )}
            {isLastQuestion && (
              <button onClick={endGame} className="btn btn-secondary">
                End Game & Show Results
              </button>
            )}
            <button onClick={endGame} className="btn btn-danger">
              End Game
            </button>
          </div>
        </div>
      ) : (
        /* Create Game Panel */
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Create New Game</h2>

          {questions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-4">No questions available</p>
              <button
                onClick={() => navigate("/admin/questions")}
                className="btn btn-primary"
              >
                Add Questions
              </button>
            </div>
          ) : (
            <>
              {/* Selection Mode Toggle */}
              <div className="flex gap-3 mb-4">
                <button
                  onClick={() => setSelectionMode("category")}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    selectionMode === "category"
                      ? "bg-gradient-to-r from-primary to-accent text-white"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  📚 Select by Category
                </button>
                <button
                  onClick={() => setSelectionMode("individual")}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    selectionMode === "individual"
                      ? "bg-gradient-to-r from-primary to-accent text-white"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  📝 Select Individual Questions
                </button>
              </div>

              {selectionMode === "category" ? (
                /* Category Selection Mode */
                <>
                  <p className="text-gray-400 mb-4">
                    Select questions organized by category (
                    {selectedQuestions.length} selected)
                  </p>

                  <div className="space-y-4 max-h-[600px] overflow-y-auto mb-4">
                    {availableCategories.map((cat) => {
                      const categoryQuestions =
                        questionsByCategory[cat.id] || [];
                      const selectedInCategory = categoryQuestions.filter((q) =>
                        selectedQuestions.includes(q._id),
                      ).length;

                      return (
                        <div
                          key={cat.id}
                          className="rounded-xl bg-white/5 border border-white/10 overflow-hidden"
                        >
                          {/* Category Header - Clickable Dropdown */}
                          <button
                            onClick={() =>
                              setExpandedCategories((prev) => ({
                                ...prev,
                                [cat.id]: !prev[cat.id],
                              }))
                            }
                            className={`w-full bg-gradient-to-r ${cat.color} p-3 hover:opacity-90 transition-opacity text-left`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className="text-2xl">{cat.icon}</span>
                                <div>
                                  <h3 className="text-white font-bold">
                                    {cat.name}
                                  </h3>
                                  <p className="text-white/80 text-sm">
                                    {selectedInCategory} of {cat.count} selected
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const allSelected =
                                      selectedInCategory === cat.count;
                                    if (allSelected) {
                                      // Deselect all from this category
                                      setSelectedQuestions((prev) =>
                                        prev.filter(
                                          (id) =>
                                            !categoryQuestions.find(
                                              (q) => q._id === id,
                                            ),
                                        ),
                                      );
                                    } else {
                                      // Select all from this category
                                      const categoryIds = categoryQuestions.map(
                                        (q) => q._id,
                                      );
                                      setSelectedQuestions((prev) => [
                                        ...prev.filter(
                                          (id) => !categoryIds.includes(id),
                                        ),
                                        ...categoryIds,
                                      ]);
                                    }
                                  }}
                                  className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm font-semibold transition-all"
                                >
                                  {selectedInCategory === cat.count
                                    ? "Deselect All"
                                    : "Select All"}
                                </button>
                                <span className="text-white text-xl">
                                  {expandedCategories[cat.id] ? "▼" : "▶"}
                                </span>
                              </div>
                            </div>
                          </button>

                          {/* Questions List - Expandable */}
                          {expandedCategories[cat.id] && (
                            <div className="p-3 space-y-2 border-t border-white/10">
                              {categoryQuestions.map((q) => (
                                <label
                                  key={q._id}
                                  className={`flex items-start p-3 rounded-lg cursor-pointer transition-colors ${
                                    selectedQuestions.includes(q._id)
                                      ? "bg-primary/20 border border-primary"
                                      : "bg-white/5 hover:bg-white/10 border border-transparent"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={selectedQuestions.includes(q._id)}
                                    onChange={() => toggleQuestion(q._id)}
                                    className="mr-3 w-5 h-5 mt-0.5 flex-shrink-0"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-white">
                                      {q.questionText}
                                    </p>
                                    <div className="flex gap-2 mt-1 text-xs text-gray-400">
                                      <span>⏱️ {q.timeLimit}s</span>
                                      <span>•</span>
                                      <span
                                        className={`
                                        ${q.difficulty === "easy" ? "text-green-400" : ""}
                                        ${q.difficulty === "medium" ? "text-yellow-400" : ""}
                                        ${q.difficulty === "hard" ? "text-red-400" : ""}
                                      `}
                                      >
                                        {q.difficulty || "medium"}
                                      </span>
                                    </div>
                                  </div>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Total Count */}
                  <div className="mb-4 p-3 bg-primary/10 border border-primary/30 rounded-lg">
                    <p className="text-white text-center">
                      Total Questions Selected:{" "}
                      <span className="font-bold text-xl">
                        {selectedQuestions.length}
                      </span>
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setSelectedQuestions([])}
                      className="btn bg-white/10 hover:bg-white/20 text-white"
                    >
                      Clear All
                    </button>
                    <button
                      onClick={() => handleCreateGame()}
                      disabled={
                        selectedQuestions.length === 0 || isCreatingGame
                      }
                      className={`btn flex-1 ${
                        selectedQuestions.length === 0 || isCreatingGame
                          ? "btn-disabled"
                          : "btn-success"
                      }`}
                    >
                      {isCreatingGame ? "Creating..." : "Create Game"}
                    </button>
                  </div>
                </>
              ) : (
                /* Individual Question Selection Mode */
                <>
                  <p className="text-gray-400 mb-4">
                    Select questions for the game ({selectedQuestions.length}{" "}
                    selected)
                  </p>

                  <div className="space-y-2 max-h-96 overflow-y-auto mb-4">
                    {questions.map((q) => {
                      const catInfo = getCategoryInfo(q.category);
                      return (
                        <label
                          key={q._id}
                          className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                            selectedQuestions.includes(q._id)
                              ? "bg-primary/20 border border-primary"
                              : "bg-white/5 hover:bg-white/10 border border-white/10"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedQuestions.includes(q._id)}
                            onChange={() => toggleQuestion(q._id)}
                            className="mr-3 w-5 h-5"
                          />
                          <span className="text-white flex-1">
                            {q.questionText}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs bg-gradient-to-r ${catInfo.color} text-white`}
                          >
                            {catInfo.icon} {catInfo.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() =>
                        setSelectedQuestions(questions.map((q) => q._id))
                      }
                      className="btn bg-white/10 hover:bg-white/20 text-white"
                    >
                      Select All
                    </button>
                    <button
                      onClick={() => setSelectedQuestions([])}
                      className="btn bg-white/10 hover:bg-white/20 text-white"
                    >
                      Clear
                    </button>
                    <button
                      onClick={() => handleCreateGame()}
                      disabled={
                        selectedQuestions.length === 0 || isCreatingGame
                      }
                      className={`btn flex-1 ${
                        selectedQuestions.length === 0 || isCreatingGame
                          ? "btn-disabled"
                          : "btn-success"
                      }`}
                    >
                      {isCreatingGame ? "Creating..." : "Create Game"}
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => navigate("/admin/questions")}
          className="card hover:bg-gray-700 transition-colors text-left"
        >
          <h3 className="text-lg font-bold text-white mb-1">
            📝 Manage Questions
          </h3>
          <p className="text-gray-400 text-sm">
            Add, edit, or delete questions
          </p>
        </button>
        <button
          onClick={() => navigate("/admin/history")}
          className="card hover:bg-gray-700 transition-colors text-left"
        >
          <h3 className="text-lg font-bold text-white mb-1">📊 Game History</h3>
          <p className="text-gray-400 text-sm">
            View past games and statistics
          </p>
        </button>
      </div>
    </div>
  );
}

export default AdminDashboard;
