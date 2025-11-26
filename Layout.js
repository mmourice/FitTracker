import React from 'react';
import styled from 'styled-components';
import AppBar from './AppBar';

const AppContainer = styled.div`
  max-width: 393px;
  min-height: 852px;
  margin: auto;
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid #444;
`;

const Layout = ({ children }) => {
  return (
    <AppContainer>
      {children}
    </AppContainer>
  );
};

export default Layout;