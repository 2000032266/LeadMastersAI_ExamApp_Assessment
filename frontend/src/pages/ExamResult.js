import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { examService } from '../services/api';

const ExamResult = () => {
  const { userExamId } = useParams();
  const navigate = useNavigate();
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchExamResult = async () => {
      try {
        const response = await examService.getExamDetails(userExamId);
        setResult(response.data);
      } catch (err) {
        console.error('Error fetching exam result:', err);
        setError('Failed to load exam result. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchExamResult();
  }, [userExamId]);
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="spinner">Loading your results...</div>
        </div>
      </div>
    );
  }
  
  if (error || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="max-w-md w-full bg-white p-8 rounded shadow">
          <div className="text-center text-red-600 mb-4">
            {error || 'Result not found'}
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
  
  const passed = result.is_passed;
  
  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Result header */}
          <div className={`px-4 py-5 sm:px-6 ${passed ? 'bg-green-50' : 'bg-red-50'}`}>
            <h2 className="text-xl leading-6 font-medium text-gray-900">
              Exam Result: {result.exam.title}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Completed on{' '}
              {new Date(result.end_time).toLocaleString()}
            </p>
          </div>
          
          {/* Result content */}
          <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
            <div className="text-center pb-6">
              <div
                className={`inline-flex items-center justify-center h-24 w-24 rounded-full ${
                  passed ? 'bg-green-100' : 'bg-red-100'
                } mb-4`}
              >
                {passed ? (
                  <svg
                    className="h-12 w-12 text-green-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-12 w-12 text-red-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
              </div>
              <h3
                className={`text-2xl font-bold ${
                  passed ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {passed ? 'Congratulations! You passed!' : 'Sorry! You failed.'}
              </h3>
            </div>
            
            <div className="mt-6 border-t border-gray-200 pt-6">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-6">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Score</dt>
                  <dd className="mt-1 text-2xl font-semibold text-gray-900">
                    {Math.round(result.score)}%
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Pass mark</dt>
                  <dd className="mt-1 text-2xl font-semibold text-gray-900">
                    {result.exam.pass_percentage}%
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Status</dt>
                  <dd className="mt-1 text-sm font-semibold">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        passed
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {passed ? 'PASSED' : 'FAILED'}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Time taken</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {new Date(result.end_time) - new Date(result.start_time) > 0
                      ? formatTimeDuration(
                          new Date(result.end_time) - new Date(result.start_time)
                        )
                      : 'N/A'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
          
          {/* Result footer */}
          <div className="bg-gray-50 px-4 py-4 sm:px-6 flex justify-center">
            <Link
              to="/dashboard"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function to format time duration
function formatTimeDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  return `${minutes} min ${seconds} sec`;
}

export default ExamResult;
