import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examService } from '../services/api';

const ExamStart = () => {
  const { examId } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchExamDetails = async () => {
      try {
        const response = await examService.getExams();
        const examDetail = response.data.find(
          (e) => e.id === parseInt(examId, 10)
        );
        
        if (!examDetail) {
          setError('Exam not found');
        } else {
          setExam(examDetail);
        }
      } catch (err) {
        console.error('Error fetching exam details:', err);
        setError('Failed to load exam details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchExamDetails();
  }, [examId]);
  
  const handleStartExam = async () => {
    try {
      setLoading(true);
      const response = await examService.startExam(examId);
      navigate(`/exams/${response.data.id}/take`);
    } catch (err) {
      console.error('Error starting exam:', err);
      setError('Failed to start exam. Please try again.');
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="spinner">Loading...</div>
        </div>
      </div>
    );
  }
  
  if (error || !exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="max-w-md w-full bg-white p-8 rounded shadow">
          <div className="text-center text-red-600 mb-4">
            {error || 'Exam not found'}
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
  
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-center text-indigo-600 mb-6">
          {exam.title}
        </h1>
        
        <div className="border-t border-b py-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600">Duration:</p>
              <p className="font-medium">{exam.duration_minutes} minutes</p>
            </div>
            <div>
              <p className="text-gray-600">Questions:</p>
              <p className="font-medium">{exam.questions_count}</p>
            </div>
            <div>
              <p className="text-gray-600">Pass percentage:</p>
              <p className="font-medium">{exam.pass_percentage}%</p>
            </div>
          </div>
        </div>
        
        {exam.description && (
          <div className="mb-8">
            <h3 className="text-lg font-medium mb-2">Description:</h3>
            <p className="text-gray-700">{exam.description}</p>
          </div>
        )}
        
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Important Information
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <ul className="list-disc pl-5 space-y-1">
                  <li>The timer will start as soon as you begin the exam.</li>
                  <li>
                    The exam will automatically submit when the timer reaches zero.
                  </li>
                  <li>You cannot pause the exam once started.</li>
                  <li>
                    Make sure you have a stable internet connection before proceeding.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
          >
            Cancel
          </button>
          <button
            onClick={handleStartExam}
            className="px-6 py-2 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none shadow-sm"
          >
            Start Exam
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExamStart;
