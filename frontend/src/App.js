import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Components
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ExamStart from './pages/ExamStart';
import ExamTake from './pages/ExamTake';
import ExamResult from './pages/ExamResult';

// CSS for the app
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/exams/:examId/start"
            element={
              <PrivateRoute>
                <ExamStart />
              </PrivateRoute>
            }
          />
          <Route
            path="/exams/:userExamId/take"
            element={
              <PrivateRoute>
                <ExamTake />
              </PrivateRoute>
            }
          />
          <Route
            path="/exams/:userExamId/result"
            element={
              <PrivateRoute>
                <ExamResult />
              </PrivateRoute>
            }
          />
          
          {/* Default redirect to dashboard if authenticated, otherwise login */}
          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
