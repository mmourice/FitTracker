import React, { createContext, useState, useContext } from 'react';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

const initialData = {
  exercises: [
    { id: 1, name: 'Incline Chest Press', category: 'Chest' },
    { id: 2, name: 'Pull Ups', category: 'Back' },
    { id: 3, name: 'Overhead Press', category: 'Shoulders' },
  ],
  plans: [
    { 
      id: 1, 
      name: 'Upper A', 
      exercises: [
        { exerciseId: 1, sets: 4, reps: '8-10' }
      ] 
    }
  ],
  sessions: [],
};

export const DataProvider = ({ children }) => {
  const [exercises, setExercises] = useState(initialData.exercises);
  const [plans, setPlans] = useState(initialData.plans);
  const [sessions, setSessions] = useState(initialData.sessions);

  const value = {
    exercises,
    setExercises,
    plans,
    setPlans,
    sessions,
    setSessions,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};