import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../../contexts/AdminContext";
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

// CSV Parser helper
const parseCSV = (text) => {
  const lines = text.trim().split("\n");
  if (lines.length < 2)
    throw new Error("CSV must have header row and at least one data row");

  // Parse header
  const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase().trim());

  // Required columns
  const questionIdx = headers.findIndex(
    (h) => h === "question" || h === "questiontext",
  );
  const optionsIdx = headers.findIndex((h) => h === "options");
  const option1Idx = headers.findIndex(
    (h) => h === "option1" || h === "optiona" || h === "option_a",
  );
  const correctIdx = headers.findIndex(
    (h) => h === "correct" || h === "correctanswerindex" || h === "answer",
  );
  const categoryIdx = headers.findIndex((h) => h === "category");
  const difficultyIdx = headers.findIndex((h) => h === "difficulty");
  const timeLimitIdx = headers.findIndex(
    (h) => h === "timelimit" || h === "time",
  );

  if (questionIdx === -1)
    throw new Error('CSV must have a "question" or "questionText" column');
  if (correctIdx === -1)
    throw new Error('CSV must have a "correct" or "correctAnswerIndex" column');

  const questions = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;

    const values = parseCSVLine(lines[i]);
    const questionText = values[questionIdx]?.trim();
    if (!questionText) continue;

    // Parse options - either from single "options" column (comma/pipe separated) or individual columns
    let options = [];
    if (optionsIdx !== -1 && values[optionsIdx]) {
      options = values[optionsIdx]
        .split(/[|;]/)
        .map((o) => o.trim())
        .filter(Boolean);
    } else if (option1Idx !== -1) {
      // Look for option1, option2, option3, option4 or optionA, optionB, etc.
      for (let j = 0; j < 6; j++) {
        const optVal = values[option1Idx + j];
        if (optVal && optVal.trim()) options.push(optVal.trim());
        else break;
      }
    }

    if (options.length < 2) {
      console.warn(`Skipping row ${i + 1}: Not enough options`);
      continue;
    }

    // Parse correct answer - can be index (0-3) or letter (A-D) or the actual text
    let correctAnswerIndex = 0;
    const correctValue = values[correctIdx]?.trim();
    if (correctValue) {
      if (/^[0-9]+$/.test(correctValue)) {
        correctAnswerIndex = parseInt(correctValue);
      } else if (/^[A-Da-d]$/.test(correctValue)) {
        correctAnswerIndex = correctValue.toUpperCase().charCodeAt(0) - 65;
      } else {
        // Try to match by text
        const matchIdx = options.findIndex(
          (o) => o.toLowerCase() === correctValue.toLowerCase(),
        );
        correctAnswerIndex = matchIdx >= 0 ? matchIdx : 0;
      }
    }

    // Normalize category
    let category = values[categoryIdx]?.trim() || "General Knowledge";
    const matchedCategory = CATEGORIES.find(
      (c) =>
        c.name.toLowerCase() === category.toLowerCase() ||
        c.id.toLowerCase() === category.toLowerCase(),
    );
    if (matchedCategory) category = matchedCategory.id;

    questions.push({
      questionText,
      options,
      correctAnswerIndex: Math.min(correctAnswerIndex, options.length - 1),
      category,
      difficulty: values[difficultyIdx]?.trim()?.toLowerCase() || "medium",
      timeLimit: parseInt(values[timeLimitIdx]) || 30,
    });
  }

  return questions;
};

// Parse a single CSV line handling quoted values
const parseCSVLine = (line) => {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' && (i === 0 || line[i - 1] !== "\\")) {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
};

function AdminQuestionManagement() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAdmin();
  const [questions, setQuestions] = useState([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    questionText: "",
    options: ["", "", "", ""],
    correctAnswerIndex: 0,
    timeLimit: 30,
    category: "General Knowledge",
    difficulty: "medium",
  });

  // Filter questions by category
  const filteredQuestions = useMemo(() => {
    if (selectedCategory === "all") return questions;
    return questions.filter((q) => q.category === selectedCategory);
  }, [questions, selectedCategory]);

  // Get unique categories from questions
  const questionCategories = useMemo(() => {
    const cats = [...new Set(questions.map((q) => q.category))];
    return cats.sort();
  }, [questions]);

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
      setIsLoadingQuestions(true);
      const response = await questionApi.getAll();
      setQuestions(response.questions || []);
    } catch (error) {
      console.error("Failed to load questions:", error);
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const resetForm = () => {
    setFormData({
      questionText: "",
      options: ["", "", "", ""],
      correctAnswerIndex: 0,
      timeLimit: 30,
      category: "General",
      difficulty: "medium",
    });
    setEditingQuestion(null);
    setShowForm(false);
  };

  const handleEdit = (question) => {
    setFormData({
      questionText: question.questionText,
      options: [...question.options],
      correctAnswerIndex: question.correctAnswerIndex,
      timeLimit: question.timeLimit,
      category: question.category || "General",
      difficulty: question.difficulty || "medium",
    });
    setEditingQuestion(question);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this question?")) return;

    try {
      await questionApi.delete(id);
      setQuestions((prev) => prev.filter((q) => q._id !== id));
    } catch (error) {
      console.error("Failed to delete question:", error);
      alert("Failed to delete question");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    if (!formData.questionText.trim()) {
      alert("Question text is required");
      return;
    }

    if (formData.options.some((opt) => !opt.trim())) {
      alert("All options are required");
      return;
    }

    try {
      if (editingQuestion) {
        const response = await questionApi.update(
          editingQuestion._id,
          formData,
        );
        setQuestions((prev) =>
          prev.map((q) =>
            q._id === editingQuestion._id ? response.question : q,
          ),
        );
      } else {
        const response = await questionApi.create(formData);
        setQuestions((prev) => [...prev, response.question]);
      }
      resetForm();
    } catch (error) {
      console.error("Failed to save question:", error);
      alert("Failed to save question");
    }
  };

  const updateOption = (index, value) => {
    setFormData((prev) => {
      const newOptions = [...prev.options];
      newOptions[index] = value;
      return { ...prev, options: newOptions };
    });
  };

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus({ type: "loading", message: "Reading file..." });

    try {
      const text = await file.text();
      let data;

      // Support CSV, JSON, and JSONL formats
      if (file.name.endsWith(".csv")) {
        // Parse CSV file
        data = parseCSV(text);
      } else if (file.name.endsWith(".jsonl")) {
        data = text
          .trim()
          .split("\n")
          .map((line) => JSON.parse(line));
      } else {
        data = JSON.parse(text);
        // If the JSON is wrapped in a "questions" array, unwrap it
        if (data.questions && Array.isArray(data.questions)) {
          data = data.questions;
        }
        // If it's a single question object, wrap it in an array
        if (!Array.isArray(data)) {
          data = [data];
        }
      }

      // Validate each question
      const validQuestions = [];
      const errors = [];

      data.forEach((q, index) => {
        const questionErrors = [];

        if (!q.questionText || typeof q.questionText !== "string") {
          questionErrors.push("Missing or invalid questionText");
        }
        if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
          questionErrors.push("Options must be an array with at least 2 items");
        }
        if (
          typeof q.correctAnswerIndex !== "number" ||
          q.correctAnswerIndex < 0
        ) {
          questionErrors.push(
            "correctAnswerIndex must be a non-negative number",
          );
        }
        if (q.options && q.correctAnswerIndex >= q.options.length) {
          questionErrors.push("correctAnswerIndex is out of range");
        }

        if (questionErrors.length > 0) {
          errors.push(`Question ${index + 1}: ${questionErrors.join(", ")}`);
        } else {
          // Normalize category to match predefined ones
          let category = q.category || "General Knowledge";
          const matchedCat = CATEGORIES.find(
            (c) =>
              c.name.toLowerCase() === category.toLowerCase() ||
              c.id.toLowerCase() === category.toLowerCase(),
          );
          if (matchedCat) category = matchedCat.id;

          validQuestions.push({
            questionText: q.questionText,
            options: q.options,
            correctAnswerIndex: q.correctAnswerIndex,
            timeLimit: q.timeLimit || 30,
            category,
            difficulty: q.difficulty || "medium",
          });
        }
      });

      if (validQuestions.length === 0) {
        setImportStatus({
          type: "error",
          message: `No valid questions found. Errors:\n${errors.join("\n")}`,
        });
        return;
      }

      // Import valid questions
      setImportStatus({
        type: "loading",
        message: `Importing ${validQuestions.length} questions...`,
      });

      const response = await questionApi.bulkCreate(validQuestions);

      setImportStatus({
        type: "success",
        message: `Successfully imported ${response.imported || validQuestions.length} questions!${errors.length > 0 ? `\n\n${errors.length} questions had errors and were skipped.` : ""}`,
      });

      // Reload questions
      loadQuestions();
    } catch (error) {
      console.error("Import error:", error);
      setImportStatus({
        type: "error",
        message: `Failed to import: ${error.message}`,
      });
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const downloadJSONTemplate = () => {
    const template = {
      questions: CATEGORIES.slice(0, 6).map((cat, i) => ({
        questionText: `Sample ${cat.name} question?`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswerIndex: i % 4,
        timeLimit: 30,
        category: cat.id,
        difficulty: ["easy", "medium", "hard"][i % 3],
      })),
    };

    const blob = new Blob([JSON.stringify(template, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "questions-template.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSVTemplate = () => {
    const header =
      "question,option1,option2,option3,option4,correct,category,difficulty,timeLimit";
    const rows = [
      '"What is the capital of France?","London","Berlin","Paris","Madrid","C","Geography","easy","30"',
      '"What is H2O commonly known as?","Salt","Water","Sugar","Oil","B","Science","easy","25"',
      '"Who painted the Mona Lisa?","Van Gogh","Picasso","Da Vinci","Michelangelo","C","Art","medium","30"',
      '"What year did World War II end?","1943","1944","1945","1946","C","History","medium","30"',
      '"What is the largest planet in our solar system?","Mars","Jupiter","Saturn","Neptune","B","Science","easy","20"',
      '"Which programming language is known for web development?","Python","JavaScript","C++","Java","B","Technology","medium","30"',
    ];

    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "questions-template.csv";
    a.click();
    URL.revokeObjectURL(url);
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Question Management</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="btn bg-white/10 hover:bg-white/20 text-white border border-white/20"
          >
            📁 Import from File
          </button>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            + Add Question
          </button>
        </div>
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="card max-w-2xl w-full my-4">
            <h2 className="text-xl font-bold text-white mb-4">
              📁 Import Questions from File
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <h3 className="font-semibold text-white mb-2">
                  Supported formats:
                </h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>
                    • <code className="bg-white/10 px-1 rounded">.csv</code> -
                    CSV spreadsheet (Excel compatible)
                  </li>
                  <li>
                    • <code className="bg-white/10 px-1 rounded">.json</code> -
                    JSON file with questions array
                  </li>
                  <li>
                    • <code className="bg-white/10 px-1 rounded">.jsonl</code> -
                    One question per line
                  </li>
                </ul>
              </div>

              {/* Categories */}
              <div className="p-4 bg-accent/10 rounded-xl border border-accent/30">
                <h3 className="font-semibold text-white mb-2">
                  📚 Available Categories:
                </h3>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <span
                      key={cat.id}
                      className={`px-2 py-1 rounded-full text-xs bg-gradient-to-r ${cat.color} text-white`}
                    >
                      {cat.icon} {cat.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-primary/10 rounded-xl border border-primary/30">
                <h3 className="font-semibold text-white mb-2">CSV Columns:</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>
                    • <code className="text-primary">question</code> - The
                    question text
                  </li>
                  <li>
                    •{" "}
                    <code className="text-primary">
                      option1, option2, option3, option4
                    </code>{" "}
                    - Answer options
                  </li>
                  <li>
                    • <code className="text-primary">correct</code> - Answer
                    (A/B/C/D or 0-3)
                  </li>
                  <li>
                    • <code className="text-gray-300">category</code> - Category
                    name
                  </li>
                  <li>
                    • <code className="text-gray-300">difficulty</code> -
                    easy/medium/hard
                  </li>
                  <li>
                    • <code className="text-gray-300">timeLimit</code> - Seconds
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={downloadCSVTemplate}
                  className="py-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 transition-all"
                >
                  ⬇️ CSV Template
                </button>
                <button
                  onClick={downloadJSONTemplate}
                  className="py-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 transition-all"
                >
                  ⬇️ JSON Template
                </button>
              </div>

              <div className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.jsonl,.csv"
                  onChange={handleFileImport}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="text-4xl mb-2">📄</div>
                  <p className="text-white font-semibold">
                    Click to select a file
                  </p>
                  <p className="text-gray-400 text-sm mt-1">or drag and drop</p>
                </label>
              </div>

              {importStatus && (
                <div
                  className={`p-4 rounded-xl ${
                    importStatus.type === "loading"
                      ? "bg-blue-900/30 border border-blue-500/50"
                      : importStatus.type === "success"
                        ? "bg-green-900/30 border border-green-500/50"
                        : "bg-red-900/30 border border-red-500/50"
                  }`}
                >
                  {importStatus.type === "loading" && (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span className="text-white">{importStatus.message}</span>
                    </div>
                  )}
                  {importStatus.type === "success" && (
                    <p className="text-success whitespace-pre-wrap">
                      {importStatus.message}
                    </p>
                  )}
                  {importStatus.type === "error" && (
                    <p className="text-danger whitespace-pre-wrap">
                      {importStatus.message}
                    </p>
                  )}
                </div>
              )}

              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportStatus(null);
                }}
                className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-4">
              {editingQuestion ? "Edit Question" : "Add New Question"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Question Text</label>
                <textarea
                  value={formData.questionText}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      questionText: e.target.value,
                    }))
                  }
                  className="input min-h-[80px]"
                  placeholder="Enter the question"
                  required
                />
              </div>

              <div>
                <label className="label">Options</label>
                {formData.options.map((option, index) => (
                  <div key={index} className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={formData.correctAnswerIndex === index}
                      onChange={() =>
                        setFormData((prev) => ({
                          ...prev,
                          correctAnswerIndex: index,
                        }))
                      }
                      className="w-5 h-5"
                    />
                    <span className="text-gray-400 w-6">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      className="input flex-1"
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      required
                    />
                  </div>
                ))}
                <p className="text-sm text-gray-400 mt-1">
                  Select the radio button next to the correct answer
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="label">Time Limit (seconds)</label>
                  <input
                    type="number"
                    value={formData.timeLimit}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        timeLimit: parseInt(e.target.value) || 30,
                      }))
                    }
                    className="input"
                    min="5"
                    max="120"
                  />
                </div>

                <div>
                  <label className="label">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="input"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Difficulty</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        difficulty: e.target.value,
                      }))
                    }
                    className="input"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn btn-success">
                  {editingQuestion ? "Update Question" : "Add Question"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn bg-gray-700 hover:bg-gray-600 text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Filter */}
      {questions.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-3">
            <span className="text-gray-400 text-sm">Filter by category:</span>
            <span className="text-gray-500 text-sm">
              ({filteredQuestions.length} of {questions.length} questions)
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                selectedCategory === "all"
                  ? "bg-gradient-to-r from-primary to-accent text-white"
                  : "bg-white/10 text-gray-300 hover:bg-white/20"
              }`}
            >
              📚 All Categories
            </button>
            {questionCategories.map((cat) => {
              const catInfo = getCategoryInfo(cat);
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                    selectedCategory === cat
                      ? `bg-gradient-to-r ${catInfo.color} text-white`
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  {catInfo.icon} {catInfo.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Questions List */}
      {isLoadingQuestions ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      ) : questions.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 text-lg mb-4">No questions yet</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Add Your First Question
          </button>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 text-lg mb-4">
            No questions in this category
          </p>
          <button
            onClick={() => setSelectedCategory("all")}
            className="btn bg-white/10 hover:bg-white/20 text-white"
          >
            Show All Questions
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((question, index) => {
            const catInfo = getCategoryInfo(question.category);
            return (
              <div key={question._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-500">#{index + 1}</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs bg-gradient-to-r ${catInfo.color} text-white`}
                    >
                      {catInfo.icon} {catInfo.name}
                    </span>
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        question.difficulty === "easy"
                          ? "bg-green-900 text-green-300"
                          : question.difficulty === "hard"
                            ? "bg-red-900 text-red-300"
                            : "bg-yellow-900 text-yellow-300"
                      }`}
                    >
                      {question.difficulty}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(question)}
                      className="text-primary hover:text-blue-400"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(question._id)}
                      className="text-danger hover:text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <h3 className="text-white font-semibold mb-3">
                  {question.questionText}
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  {question.options.map((option, optIndex) => (
                    <div
                      key={optIndex}
                      className={`p-2 rounded ${
                        optIndex === question.correctAnswerIndex
                          ? "bg-green-900/30 border border-success"
                          : "bg-gray-700"
                      }`}
                    >
                      <span className="text-gray-400 mr-2">
                        {String.fromCharCode(65 + optIndex)}.
                      </span>
                      <span className="text-white">{option}</span>
                      {optIndex === question.correctAnswerIndex && (
                        <span className="text-success ml-2">✓</span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-3 text-sm text-gray-500">
                  Time limit: {question.timeLimit}s
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminQuestionManagement;
