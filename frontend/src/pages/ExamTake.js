import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examService } from '../services/api';

const ExamTake = () => {
  const { userExamId } = useParams();
  const navigate = useNavigate();
  
  const [examData, setExamData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  // Format time to MM:SS
  const formatTime = useCallback((seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);
  
  // Fetch exam data and questions
  useEffect(() => {
    const fetchExamData = async () => {
      try {
        // Get exam details
        const examResponse = await examService.getExamDetails(userExamId);
        setExamData(examResponse.data);
        
        // Calculate time left
        const startTime = new Date(examResponse.data.start_time);
        const durationMinutes = examResponse.data.exam.duration_minutes;
        const endTime = new Date(startTime.getTime() + durationMinutes * 60000);
        const now = new Date();
        
        if (now >= endTime) {
          // Time already up
          await examService.submitExam(userExamId);
          navigate(`/exams/${userExamId}/result`);
          return;
        }
        
        setTimeLeft(Math.floor((endTime - now) / 1000));
        
        // Get questions
        const questionsResponse = await examService.getExamQuestions(userExamId);
        setQuestions(questionsResponse.data);
      } catch (err) {
        console.error('Error loading exam:', err);
        setError('Failed to load exam data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchExamData();
  }, [userExamId, navigate]);
  
  const handleSubmitExam = async () => {
    if (submitting) return;
    
    try {
      setSubmitting(true);
      await examService.submitExam(userExamId);
      navigate(`/exams/${userExamId}/result`);
    } catch (err) {
      console.error('Error submitting exam:', err);
      setError('Failed to submit exam. Please try again.');
      setSubmitting(false);
    }
  };

  // Timer countdown
  useEffect(() => {
    if (!timeLeft) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timeLeft, handleSubmitExam]);

  const handleOptionSelect = async (questionId, optionId) => {
    // Update local state
    setSelectedOptions((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
    
    // Save to server
    try {
      await examService.submitAnswer(userExamId, questionId, optionId);
    } catch (err) {
      console.error('Error saving answer:', err);
      // Optionally show a toast/notification but don't block the UI
    }
  };
  
  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };
  
  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="spinner">Loading your exam...</div>
        </div>
      </div>
    );
  }
  
  if (error || !examData || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="max-w-md w-full bg-white p-8 rounded shadow">
          <div className="text-center text-red-600 mb-4">
            {error || 'No questions available for this exam.'}
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full bg-indigo-600 text-white py-2 rounded"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }
  
  const currentQuestion = questions[currentQuestionIndex];
  
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header with timer and progress */}
        <div className="bg-white shadow rounded-lg p-4 mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              {examData.exam.title}
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Question</p>
              <p className="text-lg font-medium">
                {currentQuestionIndex + 1} / {questions.length}
              </p>
            </div>
            <div className="bg-red-50 p-2 rounded-md">
              <p className="text-sm text-gray-500">Time Left</p>
              <p className="text-lg font-bold text-red-600">{formatTime(timeLeft)}</p>
            </div>
          </div>
        </div>
        
        {/* Question card */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900">Question {currentQuestionIndex + 1}:</h3>
            <p className="mt-2 text-gray-700">{currentQuestion.text}</p>
          </div>
          
          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option) => (
              <div key={option.id} className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id={`option-${option.id}`}
                    name={`question-${currentQuestion.id}`}
                    type="radio"
                    checked={selectedOptions[currentQuestion.id] === option.id}
                    onChange={() => handleOptionSelect(currentQuestion.id, option.id)}
                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor={`option-${option.id}`} className="text-gray-700">
                    {option.text}
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Navigation buttons */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
            className={`px-4 py-2 border rounded-md shadow-sm text-sm font-medium ${
              currentQuestionIndex === 0
                ? 'border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed'
                : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
            }`}
          >
            Previous
          </button>
          
          <div className="flex space-x-4">
            {currentQuestionIndex === questions.length - 1 ? (
              <button
                onClick={handleSubmitExam}
                disabled={submitting}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none"
              >
                {submitting ? 'Submitting...' : 'Submit Exam'}
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamTake;
