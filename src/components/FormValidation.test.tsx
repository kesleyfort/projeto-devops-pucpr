import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

const SimpleLoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, preencha todos os campos');
      return;
    }
    if (!email.includes('@')) {
      setError('Email inválido');
      return;
    }
    if (password.length < 6) {
      setError('Senha deve ter pelo menos 6 caracteres');
      return;
    }
    setError('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        data-testid="email-input"
      />
      <input
        type="password"
        placeholder="Senha"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        data-testid="password-input"
      />
      <button type="submit" data-testid="submit-button">
        Login
      </button>
      {error && <div data-testid="error-message">{error}</div>}
    </form>
  );
};

describe('Form Validation Tests', () => {
  test('validates empty form submission', () => {
    render(<SimpleLoginForm />);

    fireEvent.click(screen.getByTestId('submit-button'));

    expect(screen.getByTestId('error-message')).toHaveTextContent('Por favor, preencha todos os campos');
  });

  test('validates invalid email format', () => {
    render(<SimpleLoginForm />);

    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'invalid-email' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByTestId('submit-button'));

    expect(screen.getByTestId('error-message')).toHaveTextContent('Email inválido');
  });

  test('validates password length', () => {
    render(<SimpleLoginForm />);

    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: '12345' } });
    fireEvent.click(screen.getByTestId('submit-button'));

    expect(screen.getByTestId('error-message')).toHaveTextContent('Senha deve ter pelo menos 6 caracteres');
  });

  test('passes validation with valid inputs', () => {
    render(<SimpleLoginForm />);

    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByTestId('submit-button'));

    expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
  });

  test('updates input values correctly', () => {
    render(<SimpleLoginForm />);

    const emailInput = screen.getByTestId('email-input') as HTMLInputElement;
    const passwordInput = screen.getByTestId('password-input') as HTMLInputElement;

    fireEvent.change(emailInput, { target: { value: 'user@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'mypassword' } });

    expect(emailInput.value).toBe('user@test.com');
    expect(passwordInput.value).toBe('mypassword');
  });
});