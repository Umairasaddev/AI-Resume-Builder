import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';
import axios from 'axios';

// Mocking axios API calls
jest.mock('axios');

test('renders app header and input form', () => {
  render(<App />);
  const headerElement = screen.getByText(/AI Resume Builder & Job Analyzer/i);
  const buttonElement = screen.getByRole('button', { name: /Analyze Job Description/i });
  
  expect(headerElement).toBeInDocument();
  expect(buttonElement).toBeInDocument();
});

test('shows error when submitting empty job description', async () => {
  render(<App />);
  const buttonElement = screen.getByRole('button', { name: /Analyze Job Description/i });
  
  fireEvent.click(buttonElement);
  
  const errorMessage = await screen.findByText(/Please paste a job description first/i);
  expect(errorMessage).toBeInDocument();
});

test('displays AI analysis output on successful submission', async () => {
  const mockAnalysis = "Top Technical Skills: Python, FastAPI, React";
  axios.post.mockResolvedValueOnce({ data: { analysis: mockAnalysis } });

  render(<App />);
  
  const textarea = screen.getByPlaceholderText(/Paste job description here.../i);
  const buttonElement = screen.getByRole('button', { name: /Analyze Job Description/i });

  fireEvent.change(textarea, { target: { value: 'Software Engineer Position' } });
  fireEvent.click(buttonElement);

  // Wait for async response render
  await waitFor(() => {
    expect(screen.getByText(/ATS Analysis & Keywords:/i)).toBeInDocument();
    expect(screen.getByText(mockAnalysis)).toBeInDocument();
  });
});