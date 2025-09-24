import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Cadastro from '../Cadastro';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { setDoc } from 'firebase/firestore';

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

const MockedCadastro = () => (
  <BrowserRouter>
    <Cadastro />
  </BrowserRouter>
);

describe('Cadastro Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders all required form fields', () => {
    render(<MockedCadastro />);

    expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/nome/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/sobrenome/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/data de nascimento/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cadastrar/i })).toBeInTheDocument();
  });

  test('updates input values when user types', () => {
    render(<MockedCadastro />);

    const emailInput = screen.getByLabelText(/e-mail/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/senha/i) as HTMLInputElement;
    const nomeInput = screen.getByLabelText(/nome/i) as HTMLInputElement;

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(nomeInput, { target: { value: 'João' } });

    expect(emailInput.value).toBe('test@example.com');
    expect(passwordInput.value).toBe('password123');
    expect(nomeInput.value).toBe('João');
  });

  test('calls Firebase functions on successful registration', async () => {
    const mockUser = { uid: 'test-uid' };
    const mockUserCredential = { user: mockUser };

    (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue(mockUserCredential);
    (setDoc as jest.Mock).mockResolvedValue(undefined);

    render(<MockedCadastro />);

    fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/senha/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText(/nome/i), { target: { value: 'João' } });
    fireEvent.change(screen.getByLabelText(/sobrenome/i), { target: { value: 'Silva' } });
    fireEvent.change(screen.getByLabelText(/data de nascimento/i), { target: { value: '1990-01-01' } });

    fireEvent.click(screen.getByRole('button', { name: /cadastrar/i }));

    await waitFor(() => {
      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith({}, 'test@example.com', 'password123');
      expect(setDoc).toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });

  test('displays error message on registration failure', async () => {
    (createUserWithEmailAndPassword as jest.Mock).mockRejectedValue(new Error('Registration failed'));

    render(<MockedCadastro />);

    fireEvent.change(screen.getByLabelText(/e-mail/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/senha/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText(/nome/i), { target: { value: 'João' } });
    fireEvent.change(screen.getByLabelText(/sobrenome/i), { target: { value: 'Silva' } });
    fireEvent.change(screen.getByLabelText(/data de nascimento/i), { target: { value: '1990-01-01' } });

    fireEvent.click(screen.getByRole('button', { name: /cadastrar/i }));

    await waitFor(() => {
      expect(screen.getByText(/erro ao cadastrar usuário/i)).toBeInTheDocument();
    });
  });
});