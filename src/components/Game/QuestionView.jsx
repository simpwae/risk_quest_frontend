import { useEffect, useRef } from "react";
import { useGame } from "../../contexts/GameContext";
import useTimer from "../../hooks/useTimer";

function QuestionView() {
  const {
    currentQuestion,
    questionNumber,
    totalQuestions,
    selectedAnswer,
    isAnswerLocked,
    answerResult,
    selectAnswer,
    confirmAnswer,
    submitOnTimeout,
  } = useGame();

  const timeLimit = currentQuestion?.timeLimit || 30;
  const { timeLeft, percentage, restart } = useTimer(timeLimit, true);
  const hasSubmittedOnTimeout = useRef(false);

  // Restart timer when new question arrives
  useEffect(() => {
    if (currentQuestion) {
      restart(currentQuestion.timeLimit || 30);
      hasSubmittedOnTimeout.current = false;
    }
  }, [currentQuestion?._id]);

  // Auto-submit when timer reaches 0
  useEffect(() => {
    if (timeLeft === 0 && !isAnswerLocked && !hasSubmittedOnTimeout.current) {
      hasSubmittedOnTimeout.current = true;
      submitOnTimeout();
    }
  }, [timeLeft, isAnswerLocked, submitOnTimeout]);

  if (!currentQuestion) {
    return (
      <div className="card text-center">
        <div className="animate-pulse">
          <p className="text-xl text-gray-400">Loading question...</p>
        </div>
      </div>
    );
  }

  const getOptionClass = (index) => {
    const base = "option-btn";

    if (answerResult) {
      if (index === answerResult.correctAnswerIndex) {
        return `${base} correct`;
      }
      if (selectedAnswer === index && !answerResult.isCorrect) {
        return `${base} incorrect`;
      }
    }

    if (selectedAnswer === index) {
      return `${base} selected`;
    }

    return base;
  };

  const canSelectOption = !isAnswerLocked && timeLeft > 0;
  const canConfirm = selectedAnswer !== null && !isAnswerLocked && timeLeft > 0;

  return (
    <div className="card">
      {/* Progress */}
      <div className="flex justify-between items-center mb-4 text-sm text-gray-400">
        <span>
          Question {questionNumber} of {totalQuestions}
        </span>
        <span className="px-2 py-1 rounded-full bg-white/10 text-xs">
          {currentQuestion.category || "General"}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-700/50 rounded-full mb-6 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-300"
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Timer */}
      <div className="flex justify-center mb-6">
        <div className="relative w-24 h-24">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="42"
              stroke="currentColor"
              strokeWidth="6"
              fill="transparent"
              className="text-gray-700/50"
            />
            <circle
              cx="48"
              cy="48"
              r="42"
              stroke="url(#timerGradient)"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray="264"
              strokeDashoffset={264 - (264 * percentage) / 100}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
            <defs>
              <linearGradient
                id="timerGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop
                  offset="0%"
                  stopColor={
                    timeLeft <= 5
                      ? "#EF4444"
                      : timeLeft <= 10
                        ? "#F59E0B"
                        : "#10B981"
                  }
                />
                <stop
                  offset="100%"
                  stopColor={
                    timeLeft <= 5
                      ? "#DC2626"
                      : timeLeft <= 10
                        ? "#D97706"
                        : "#059669"
                  }
                />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className={`text-3xl font-bold ${
                timeLeft <= 5 ? "text-danger animate-pulse" : "text-white"
              }`}
            >
              {timeLeft}
            </span>
          </div>
        </div>
      </div>

      {/* Question */}
      <h2 className="text-xl md:text-2xl font-bold text-white text-center mb-6 leading-relaxed">
        {currentQuestion.questionText}
      </h2>

      {/* Options */}
      <div className="space-y-3">
        {currentQuestion.options.map((option, index) => (
          <button
            key={index}
            onClick={() => canSelectOption && selectAnswer(index)}
            disabled={!canSelectOption}
            className={getOptionClass(index)}
          >
            <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 font-semibold text-gray-300 mr-3 flex-shrink-0">
              {String.fromCharCode(65 + index)}
            </span>
            <span className="text-white text-left">{option}</span>
            {selectedAnswer === index && !isAnswerLocked && (
              <span className="ml-auto text-primary">✓</span>
            )}
          </button>
        ))}
      </div>

      {/* Confirm button */}
      {canConfirm && (
        <button
          onClick={confirmAnswer}
          className="btn-primary w-full mt-6 py-4 text-lg font-bold animate-pulse"
        >
          🚀 Confirm Answer
        </button>
      )}

      {/* Waiting for result after locked */}
      {isAnswerLocked && !answerResult && (
        <div className="mt-6 p-4 rounded-xl text-center bg-white/5 border border-white/10">
          <div className="flex items-center justify-center gap-2">
            <div
              className="w-2 h-2 bg-primary rounded-full animate-bounce"
              style={{ animationDelay: "0ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-primary rounded-full animate-bounce"
              style={{ animationDelay: "150ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-primary rounded-full animate-bounce"
              style={{ animationDelay: "300ms" }}
            ></div>
          </div>
          <p className="text-gray-400 mt-2">Waiting for results...</p>
        </div>
      )}

      {/* Result feedback */}
      {answerResult && (
        <div
          className={`mt-6 p-4 rounded-xl text-center ${
            answerResult.isCorrect
              ? "bg-gradient-to-r from-green-900/50 to-emerald-900/50 border border-success/50"
              : "bg-gradient-to-r from-red-900/50 to-rose-900/50 border border-danger/50"
          }`}
        >
          <p
            className={`text-2xl font-bold ${
              answerResult.isCorrect ? "text-success" : "text-danger"
            }`}
          >
            {answerResult.isCorrect ? "🎉 Correct!" : "❌ Wrong!"}
          </p>
          <p className="text-gray-300 mt-2 text-lg">
            Points earned:{" "}
            <span className="font-bold text-white">
              +{answerResult.pointsEarned}
            </span>
          </p>
          <p className="text-gray-400 text-sm mt-1">
            Response time: {(answerResult.responseTime / 1000).toFixed(2)}s
          </p>
        </div>
      )}
    </div>
  );
}

export default QuestionView;
