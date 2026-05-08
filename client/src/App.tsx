import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import WorkoutPlans from './pages/WorkoutPlans';
import WorkoutBuilder from './pages/WorkoutBuilder';
import WorkoutTemplates from './pages/WorkoutTemplates';
import WorkoutPlanDetails from './pages/WorkoutPlanDetails';
import StartWorkout from './pages/StartWorkout';
import ExerciseLibrary from './pages/ExerciseLibrary';
import FormVideoLibrary from './pages/FormVideoLibrary';
import WeightTracker from './pages/WeightTracker';
import Measurements from './pages/Measurements';
import PersonalRecords from './pages/PersonalRecords';
import ImportExport from './pages/ImportExport';
import Groups from './pages/Groups';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="plans" element={<WorkoutPlans />} />
          <Route path="plans/new" element={<WorkoutBuilder />} />
          <Route path="plans/:id" element={<WorkoutPlanDetails />} />
          <Route path="templates" element={<WorkoutTemplates />} />
          <Route path="start-workout" element={<StartWorkout />} />
          <Route path="exercises" element={<ExerciseLibrary />} />
          <Route path="videos" element={<FormVideoLibrary />} />
          <Route path="weight" element={<WeightTracker />} />
          <Route path="measurements" element={<Measurements />} />
          <Route path="personal-records" element={<PersonalRecords />} />
          <Route path="import-export" element={<ImportExport />} />
          <Route path="groups" element={<Groups />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>
    </Routes>
  );
}
