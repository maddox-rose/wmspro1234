import { render, screen } from '@testing-library/react';
import App from '../App';
import { describe, it, expect, vi } from 'vitest';

// Mock the firestoreService
vi.mock('../services/firestoreService.ts');

describe('App', () => {
  it('renders the App component', () => {
    render(<App />);
    // Use findByText for async operations
    expect(screen.findByText('WMS Pro')).resolves.toBeInTheDocument();
  });
});
