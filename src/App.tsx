import { Navigate, Route, Routes } from 'react-router-dom';
import RequireAuth from './auth/RequireAuth';
import ExercisesPage from './pages/ExercisesPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import VirtualPage from './pages/VirtualPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/exercises/diamond" element={<ExercisesPage plan="diamond" />} />
        <Route path="/exercises/gold" element={<ExercisesPage plan="gold" />} />
        <Route path="/exercises/silver" element={<ExercisesPage plan="silver" />} />
        <Route path="/virtual" element={<VirtualPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
