import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const HomeScreenContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 20px;
`;

const HomeButton = styled.button`
  background-color: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.textPrimary};
  border: none;
  border-radius: 8px;
  padding: 15px;
  margin: 10px 0;
  width: 100%;
  font-size: 18px;
  text-transform: uppercase;
  cursor: pointer;
`;

const HomeScreen = () => {
  const navigate = useNavigate();

  return (
    <HomeScreenContainer>
      <h1>Fitness Tracker</h1>
      <HomeButton onClick={() => navigate('/sessions')}>Sessions</HomeButton>
      <HomeButton onClick={() => navigate('/plans')}>Plan</HomeButton>
      <HomeButton onClick={() => navigate('/exercises')}>Exercises</HomeButton>
      <HomeButton onClick={() => navigate('/dashboard')}>Dashboard</HomeButton>
    </HomeScreenContainer>
  );
};

export default HomeScreen;