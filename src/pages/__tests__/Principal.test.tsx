import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Principal from '../Principal';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { getDoc } from 'firebase/firestore';

jest.mock('firebase/auth');
jest.mock('firebase/firestore');
jest.mock('../../firebaseConfig', () => ({
  auth: {},
  db: {}
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

const MockedPrincipal = () => (
  <BrowserRouter>
    <Principal />
  </BrowserRouter>
);

const mockUser = {
  uid: 'test-uid',
  email: 'test@example.com'
};

const mockUserData = {
  uid: 'test-uid',
  email: 'test@example.com',
  nome: 'João',
  sobrenome: 'Silva',
  dataNascimento: '1990-01-01'
};

describe('Principal Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('displays loading state initially', () => {
    (onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
      return () => {};
    });

    render(<MockedPrincipal />);

    expect(screen.getByText(/carregando/i)).toBeInTheDocument();
  });

  test('redirects to login when user is not authenticated', async () => {
    (onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
      callback(null);
      return () => {};
    });

    render(<MockedPrincipal />);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });

  test('displays user data when authenticated', async () => {
    const mockDocSnapshot = {
      exists: () => true,
      data: () => mockUserData
    };

    (onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
      callback(mockUser);
      return () => {};
    });
    (getDoc as jest.Mock).mockResolvedValue(mockDocSnapshot);

    render(<MockedPrincipal />);

    await waitFor(() => {
      expect(screen.getByText(/bem-vindo\(a\), joão!/i)).toBeInTheDocument();
      expect(screen.getByText(/joão silva/i)).toBeInTheDocument();
      expect(screen.getByText(/test@example\.com/i)).toBeInTheDocument();
      expect(screen.getByText(/test-uid/i)).toBeInTheDocument();
    });
  });

  test('handles logout successfully', async () => {
    const mockDocSnapshot = {
      exists: () => true,
      data: () => mockUserData
    };

    (onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
      callback(mockUser);
      return () => {};
    });
    (getDoc as jest.Mock).mockResolvedValue(mockDocSnapshot);
    (signOut as jest.Mock).mockResolvedValue(undefined);

    render(<MockedPrincipal />);

    await waitFor(() => {
      expect(screen.getByText(/bem-vindo\(a\), joão!/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /logout/i }));

    await waitFor(() => {
      expect(signOut).toHaveBeenCalledWith({});
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });

  test('handles missing user data gracefully', async () => {
    const mockDocSnapshot = {
      exists: () => false,
      data: () => null
    };

    (onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
      callback(mockUser);
      return () => {};
    });
    (getDoc as jest.Mock).mockResolvedValue(mockDocSnapshot);

    render(<MockedPrincipal />);

    await waitFor(() => {
      expect(screen.getByText(/página principal/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
    });
  });
});