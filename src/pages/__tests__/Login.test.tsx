import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Login from '../Login';
import { signInWithEmailAndPassword } from 'firebase/auth';

jest.mock('firebase/auth');
jest.mock('../../firebaseConfig', () => ({
  auth: {}
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

const MockedLogin = () => (
  <BrowserRouter>
    <Login />
  </BrowserRouter>
);

describe('Login Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders login form with email and password fields', () => {
    render(<MockedLogin />);

    expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /acessar página principal/i })).toBeInTheDocument();
    expect(screen.getByText(/não tem conta\? cadastre-se/i)).toBeInTheDocument();
  });

  test('updates input values when user types', () => {
    render(<MockedLogin />);

    const emailInput = screen.getByLabelText(/e-mail/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/senha/i) as HTMLInputElement;

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });

    expect(emailInput.value).toBe('test@example.com');
    expect(passwordInput.value).toBe('password123');
  });

  test('successfully logs in user and navigates to principal page', async () => {
    const mockUserCredential = { user: { uid: 'test-uid' } };
    (signInWithEmailAndPassword as jest.Mock).mockResolvedValue(mockUserCredential);

    render(<MockedLogin />);

    fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/senha/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /acessar página principal/i }));

    await waitFor(() => {
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith({}, 'test@example.com', 'password123');
      expect(mockNavigate).toHaveBeenCalledWith('/principal');
    });
  });

  test('displays error message on login failure', async () => {
    (signInWithEmailAndPassword as jest.Mock).mockRejectedValue(new Error('Login failed'));

    render(<MockedLogin />);

    fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: 'wrong@example.com' } });
    fireEvent.change(screen.getByLabelText(/senha/i), { target: { value: 'wrongpassword' } });
    fireEvent.click(screen.getByRole('button', { name: /acessar página principal/i }));

    await waitFor(() => {
      expect(screen.getByText(/usuário não está cadastrado ou credenciais inválidas/i)).toBeInTheDocument();
    });
  });

  test('navigates to cadastro page when cadastre-se link is clicked', () => {
    render(<MockedLogin />);

    fireEvent.click(screen.getByText(/não tem conta\? cadastre-se/i));

    expect(mockNavigate).toHaveBeenCalledWith('/cadastro');
  });
});