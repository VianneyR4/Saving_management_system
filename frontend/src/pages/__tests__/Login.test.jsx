import { render, screen } from '@testing-library/react';
import React from 'react';
import Login from '../Login.jsx';

describe('Client Login page', () => {
  it('renders email and password fields', () => {
    render(<Login />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });
});


