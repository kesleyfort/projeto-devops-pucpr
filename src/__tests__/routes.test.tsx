import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppRoutes from '../routes';

jest.mock('../pages/Cadastro', () => {
  return function MockedCadastro() {
    return <div data-testid="cadastro-page">Cadastro Page</div>;
  };
});

jest.mock('../pages/Login', () => {
  return function MockedLogin() {
    return <div data-testid="login-page">Login Page</div>;
  };
});

jest.mock('../pages/Principal', () => {
  return function MockedPrincipal() {
    return <div data-testid="principal-page">Principal Page</div>;
  };
});

jest.mock('firebase/auth');
jest.mock('firebase/firestore');
jest.mock('../firebaseConfig', () => ({
  auth: {},
  db: {}
}));

describe('AppRoutes', () => {
  test('renders Login component for root path /', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  test('renders Login component for /login path', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  test('renders Cadastro component for /cadastro path', () => {
    render(
      <MemoryRouter initialEntries={['/cadastro']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByTestId('cadastro-page')).toBeInTheDocument();
  });

  test('renders Principal component for /principal path', () => {
    render(
      <MemoryRouter initialEntries={['/principal']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByTestId('principal-page')).toBeInTheDocument();
  });

  test('renders Login component for invalid path (fallback)', () => {
    render(
      <MemoryRouter initialEntries={['/invalid-route']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.queryByTestId('login-page')).toBeInTheDocument();
  });
});