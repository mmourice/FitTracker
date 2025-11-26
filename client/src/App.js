import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import screens
import HomeScreen from './screens/HomeScreen';
import './App.css'; // Import App.css for main layout styles
import PlansScreen from './screens/PlansScreen';
import AddPlanScreen from './screens/AddPlanScreen';
import ExercisesScreen from './screens/ExercisesScreen';
import SessionsScreen from './screens/SessionsScreen';

function App() {
  return (
    <div className="app-shell">
      <Router>
        <div className="view-frame">
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/plans" element={<PlansScreen />} />
            <Route path="/plans/new" element={<AddPlanScreen />} />
            <Route path="/exercises" element={<ExercisesScreen />} />
            <Route path="/sessions" element={<SessionsScreen />} />
            {/* Placeholder for Dashboard */}
            <Route path="/dashboard" element={
              <div>
                <h1>Dashboard</h1>
                <p>Coming soon...</p>
              </div>
            } />
          </Routes>
        </div>
      </Router>
    </div>
  );
}

export default App;