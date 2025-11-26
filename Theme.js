import { createGlobalStyle } from 'styled-components';

export const theme = {
  colors: {
    background: '#111111',
    cardBackground: '#333333',
    primary: '#ff7300',
    textPrimary: '#ffffff',
    textSecondary: '#aaaaaa',
    darkGrey: '#1a1a1a',
  },
  typography: {
    title: '24px',
    sectionHeading: '20px',
    body: '16px',
  },
};

export const GlobalStyle = createGlobalStyle`
  body {
    background-color: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.textPrimary};
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    margin: 0;
    padding: 0;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  * {
    box-sizing: border-box;
  }
`;