import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { questions } from './data/questions';

beforeAll(() => {
  // jsdom does not implement scrolling
  Element.prototype.scrollIntoView = jest.fn();
  window.scrollTo = jest.fn();
});

test('renders the calculator with all 25 questions', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /SDQ Scoring Calculator/i })).toBeInTheDocument();
  expect(screen.getAllByRole('radiogroup')).toHaveLength(questions.length);
});

test('submitting a full questionnaire shows the scores', () => {
  const { container } = render(<App />);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'parent' } });
  questions.forEach((q) => {
    const input = container.querySelector(`input[name="question-${q.num}"][value="1"]`);
    fireEvent.click(input);
  });
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

  expect(screen.getByRole('heading', { name: /Assessment Results/i })).toBeInTheDocument();
  const total = screen.getByText('Total Difficulty Score').nextSibling;
  expect(total).toHaveTextContent('20');
});

test('submitting with missing answers shows an error', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
  expect(screen.getByRole('alert')).toHaveTextContent(/25 left/);
});
