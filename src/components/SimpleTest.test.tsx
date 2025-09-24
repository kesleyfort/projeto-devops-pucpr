import React from 'react';
import { render, screen } from '@testing-library/react';

describe('Simple Test Suite', () => {
  test('basic React rendering test', () => {
    const TestComponent = () => <div>Hello Test</div>;
    render(<TestComponent />);
    expect(screen.getByText('Hello Test')).toBeInTheDocument();
  });

  test('Firebase mock test', () => {
    const firebase = require('firebase/auth');
    expect(firebase.createUserWithEmailAndPassword).toBeDefined();
    expect(typeof firebase.createUserWithEmailAndPassword).toBe('function');
  });

  test('basic mathematical test', () => {
    expect(2 + 2).toBe(4);
    expect(Math.max(1, 2, 3)).toBe(3);
  });

  test('string manipulation test', () => {
    const text = 'React Firebase App';
    expect(text).toContain('React');
    expect(text).toContain('Firebase');
    expect(text.split(' ')).toHaveLength(3);
  });

  test('array operations test', () => {
    const users = [
      { name: 'João', age: 30 },
      { name: 'Maria', age: 25 },
      { name: 'Pedro', age: 35 }
    ];

    expect(users).toHaveLength(3);
    expect(users.find(user => user.name === 'João')).toBeDefined();
    expect(users.filter(user => user.age > 30)).toHaveLength(1);
  });
});