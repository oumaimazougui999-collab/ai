import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import quizService from '../../services/quizService';
import PageHeader from '../../components/common/PageHeader';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';

const QuizTakePage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await quizService.getQuizById(quizId);
        const fetchedQuiz = response.data;

        if (fetchedQuiz?.completedAt) {
          navigate(`/quizzes/${quizId}/results`, { replace: true });
          return;
        }

        setQuiz(fetchedQuiz);
      } catch (error) {
        toast.error(error.message || 'Failed to fetch quiz.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

          fetchQuiz();
        }, [quizId]);

        const handleOptionChange = (questionId, optionIndex) => {
          setSelectedAnswers((prev) => ({
            ...prev,
            [questionId]: optionIndex,
          }));
        };

        const handleNextQuestion = () => {
          if (currentQuestionIndex < quiz.questions.length - 1) {
            setCurrentQuestionIndex((prev) => prev + 1);
          }
        };

        const handlePreviousQuestion = () => {
          if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex((prev) => prev - 1);
          }};
        const handleSubmitQuiz = async () => {
          setSubmitting(true);
          try {
            const formattedAnswers = quiz.questions.reduce((answers, question, questionIndex) => {
              const optionIndex = selectedAnswers[question._id];

              if (optionIndex === undefined) {
                return answers;
              }

              const selectedAnswer = question.options?.[optionIndex];

              if (typeof selectedAnswer !== 'string') {
                return answers;
              }

              answers.push({ questionIndex, selectedAnswer });
              return answers;
            }, []);

            await quizService.submitQuiz(quizId, formattedAnswers);
            toast.success('Quiz submitted successfully!');
            navigate(`/quizzes/${quizId}/results`);
          } catch (error) {
            if (error?.error === 'Quiz already completed') {
              navigate(`/quizzes/${quizId}/results`, { replace: true });
              return;
            }

            toast.error(error.message || error.error || 'Failed to submit quiz.');
          } finally {
            setSubmitting(false);
        }
    };
    if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner />
      </div>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-slate-600 text-lg">Quiz not found or has no questions.</p>
        </div>
      </div>
    );
  }
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const isAnswered = selectedAnswers.hasOwnProperty(currentQuestion._id);
  const answeredCount = Object.keys(selectedAnswers).length;
    return (
      <div className="maw-w-4xl max-auto">
        <PageHeader title={quiz.title || 'Take Quiz'} />

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="flex-sm font-semibold text-slate-700">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </span>
            <span className="text-sm font-medium text-slate-500">
              {answeredCount} answered
            </span>
          </div>
          <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-linear-to-r from-indigo-500 to-blue-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>
        </div>
       {/* Question Card */}
        <div className="bg-white/80 backdrop-blur-xl border-2 border-slate-200 rounded-2xl shadow-xl shadow-slate-700/50 p-6 mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-linear-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl mb-6">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-sm font-semibold text-indigo-700">
              Question {currentQuestionIndex + 1}
            </span>
          </div>

          <h3 className="txet-lg font-semibold text-slate-900 mb-6 leading-relaxed">
            {currentQuestion.question}
          </h3>
          {/* Options */}
      <div className="space-y-3">
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedAnswers[currentQuestion._id] === index;
          return (
            <label
              key={index}
              className={`group relative flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50 shadow-lg shadow-indigo-500/10'
                  : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white hover:shadow-md'
              }`}
            >
              <input
                type="radio"
                name={`question-${currentQuestion._id}`}
                value={index}
                checked={isSelected}
                onChange={() => handleOptionChange(currentQuestion._id, index)}
                className="sr-only"
              />
              {/* Custom Radio Button */}
              <div className={`shrink-0 w-5 h-5 rounded-full border-2 transition-all duration-200 ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-500'
                  : 'border-slate-300 bg-white group-hover:border-indigo-400'
              }`}>
                {isSelected && (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                )}
              </div>

              {/* Option Text */}
              <span className={`ml-4 text-sm font-medium transition-colors duration-200 ${
                isSelected ? 'text-indigo-900' : 'text-slate-700 group-hover:text-slate-900'
              }`}>
                {option}
              </span>

              {/* Selected Checkmark */}
              {isSelected && (
                <CheckCircle2
                  className="ml-auto w-5 h-5 text-indigo-500"
                  strokeWidth={2.5}
                />
              )}
            </label>
          );
        })}
      </div>
    </div>
     {/* Navigation Buttons */}
    <div className="flex items-center justify-between gap-4">
      <Button
        onClick={handlePreviousQuestion}
        disabled={currentQuestionIndex === 0 || submitting}
        variant='secondary'
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-200" strokeWidth={2.5} />
        Previous
      </Button>

      {currentQuestionIndex === quiz.questions.length - 1 ? (
        <button
          onClick={handleSubmitQuiz}
          disabled={submitting}
          className="group realtive px-8 h-12 bg-linear-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-semibold text-sm roundedd-xl transition-all duration-200 shadow-lg shadow-indigo-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 overflow-hidden"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full nimate-spin" />
                Submitting...   
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                Submit Quiz
              </>
            )}
          </span>
          <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
        </button>
      ) : (
        <Button
          onClick={handleNextQuestion}
          disabled={submitting}
        >
          Next
          <ChevronRight className="w-4 h-4 group-hover:translate-transform duration-200" strokeWidth={2.5} />
        </Button>
      )}
    </div>
        {/* Question Navigation Dots */}
          <div className="mt-0 flex items-center justify-center gp-2 flex-wrap">
            {quiz.questions.map((_, index) => {
              const isAnsweredQuestion = selectedAnswers.hasOwnProperty(quiz.questions[index]._id);
              const isCurrent = index === currentQuestionIndex;

              return (
                <button
                  key={index}
                  onClick={() => setCurrentQuestionIndex(index)}
                  disabled={submitting}
                  className={`w-8 h-8 rounded-lg font-semibold text-xs transition-all duration-200 ${
                    isCurrent
                      ? 'bg-linear-to-r from-indigo-500 to-blue-500 text-white shadow-lg shadow-indigo-500/25 scale-110'
                      : isAnsweredQuestion
                      ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {index + 1}
                  </button>
              );
            })}
        </div>
  </div>
);
}
export default QuizTakePage
