import React from 'react';

const Question = ({ question, onChange, value, profile, isError }) => {
  const displayText =
    profile === 'student' && question.studentQuestion
      ? question.studentQuestion
      : question.question;
  const textId = `question-${question.num}-text`;

  return (
    <div
      className={`question-row${isError ? ' error-state' : ''}`}
      role="radiogroup"
      aria-labelledby={textId}
      aria-invalid={isError || undefined}
    >
      <p className="question-text" id={textId}>
        <span className="question-num">{question.num}.</span>
        <span>{displayText}</span>
      </p>
      {question.options.map((option, i) => (
        <label key={i} className="option-cell">
          <input
            type="radio"
            name={`question-${question.num}`}
            value={String(option.value)}
            checked={String(value) === String(option.value)}
            onChange={(e) => onChange(e, question.question)}
          />
          <span className="option-text">{option.label}</span>
        </label>
      ))}
    </div>
  );
};

export default Question;
