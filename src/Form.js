import React, { useEffect, useRef, useState } from 'react';
import { questions } from './data/questions';
import { calculateScore } from './utils/scoreCalculator';
import ProfileSelector from './components/ProfileSelector';
import Question from './components/Question';
import './Form.css';

function Form() {
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState({});
  const [error, setError] = useState(null);
  const [profile, setProfile] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const resultsRef = useRef(null);
  const answeredCount = Object.keys(answers).length;

  // Bring the results into view once they are calculated
  useEffect(() => {
    if (Object.keys(score).length > 0 && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [score]);

  const handleChange = (e, question) => {
    const newAnswers = { ...answers, [question]: e.target.value };
    setAnswers(newAnswers);
    if (error && Object.keys(newAnswers).length === questions.length) setError(null);
  };

  const handleProfileChange = (e) => {
    setProfile(e.target.value);
  };

  const handleStartOver = () => {
    setAnswers({});
    setScore({});
    setError(null);
    setProfile('');
    setShowErrors(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.keys(answers).length !== questions.length) {
      const missing = questions.length - Object.keys(answers).length;
      setError(`Please answer all questions before submitting (${missing} left, highlighted in red)`);
      setShowErrors(true);
      const firstMissing = questions.find((q) => answers[q.question] === undefined);
      const row = firstMissing && document.getElementById(`question-${firstMissing.num}-text`);
      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = document.querySelector(`input[name="question-${firstMissing.num}"]`);
        if (input) input.focus({ preventScroll: true });
      }
      return;
    }
    if (!profile) {
      setError("Please select a profile before submitting");
      document.querySelector('.profile-selector select')?.focus();
      return;
    }
    setError(null);
    setShowErrors(false);

    const newScore = calculateScore(answers, questions);
    setScore(newScore);
  };

  const formatCategoryName = (category) => {
    const categoryMap = {
      'prosocial': 'Prosocial Behavior',
      'hyperactivity': 'Hyperactivity',
      'emotional': 'Emotional Problems',
      'conduct_problems': 'Conduct Problems',
      'peer_problems': 'Peer Problems',
      'total_difficulty': 'Total Difficulty Score'
    };
    return categoryMap[category] || category;
  };

  const isQuestionAnswered = (question) => {
    return answers[question.question] !== undefined;
  };

  return (
    <div className="form-wrapper">
      <div className="form-header">
        <h1>SDQ Scoring Calculator</h1>
        <div className="form-description">
          <p>
            Scoring the Strengths & Difficulties Questionnaire for age 4-17
          </p>
          <p>
            The 25 items in the SDQ comprise 5 scales of 5 items each. It is usually easiest to score all 5
            scales first before working out the total difficulties score. 'Somewhat True' is always scored as
            1, but the scoring of 'Not True' and 'Certainly True' varies with the item, as shown below scale
            by scale. For each of the 5 scales the score can range from 0 to 10 if all items were completed.
            These scores can be scaled up pro-rata if at least 3 items were completed, e.g. a score of 4
            based on 3 completed items can be scaled up to a score of 7 (6.67 rounded up) for 5 items.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <ProfileSelector
          profile={profile}
          onProfileChange={handleProfileChange}
        />

        <div className="questionnaire">
          <div className="questionnaire-header" aria-hidden="true">
            <span className="questionnaire-header-question">
              Question
              <span className="progress-count">{answeredCount} / {questions.length} answered</span>
            </span>
            {questions[0].options.map((option) => (
              <span key={option.label}>{option.label}</span>
            ))}
          </div>
          {questions.map((question) => (
            <Question
              key={question.num}
              question={question}
              onChange={handleChange}
              value={answers[question.question]}
              profile={profile}
              isError={showErrors && !isQuestionAnswered(question)}
            />
          ))}
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}

        <div className="button-container">
          <button type="submit">Submit</button>
          <button type="button" onClick={handleStartOver} className="start-over-button">Start Over</button>
        </div>

        {Object.keys(score).length > 0 && (
          <div className="score-container" ref={resultsRef}>
            <h2>Assessment Results</h2>
            <div className="profile-info">
              <span className="profile-label">Profile:</span>
              <span className="profile-value">{profile}</span>
            </div>
            <div className="score-grid">
              {Object.entries(score).map(([category, value]) => (
                <div
                  key={category}
                  className={`score-item${category === 'total_difficulty' ? ' score-item-total' : ''}`}
                >
                  <span className="score-label">{formatCategoryName(category)}</span>
                  <span className="score-value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default Form;
