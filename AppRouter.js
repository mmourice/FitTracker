import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import HomeScreen from '../screens/HomeScreen';
import PlansScreen from '../screens/PlansScreen';
import AddPlanScreen from '../screens/AddPlanScreen';
import ExercisesScreen from '../screens/ExercisesScreen';
import SessionsScreen from '../screens/SessionsScreen';
import DashboardScreen from '../screens/DashboardScreen';

const AppRouter = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/plans" element={<PlansScreen />} />
          <Route path="/plans/new" element={<AddPlanScreen />} />
          <Route path="/exercises" element={<ExercisesScreen />} />
          <Route path="/sessions" element={<SessionsScreen />} />
          <Route path="/dashboard" element={<DashboardScreen />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default AppRouter;