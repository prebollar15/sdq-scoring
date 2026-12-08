import { calculateScore } from './scoreCalculator';
import { questions } from '../data/questions';

const NOT_TRUE = 'Not True';
const SOMEWHAT_TRUE = 'Somewhat True';
const CERTAINLY_TRUE = 'Certainly True';

// The official SDQ reverse-scored items.
const REVERSE_SCORED = ['7', '11', '14', '21', '25'];

const SCALES = {
  emotional: ['3', '8', '13', '16', '24'],
  conduct_problems: ['5', '7', '12', '18', '22'],
  hyperactivity: ['2', '10', '15', '21', '25'],
  peer_problems: ['6', '11', '14', '19', '23'],
  prosocial: ['1', '4', '9', '17', '20'],
};

const byNum = (num) => questions.find((q) => q.num === num);

// Answer value the UI would store for a given item and label (radio values are strings).
const valueFor = (question, label) =>
  String(question.options.find((o) => o.label === label).value);

// Build an answers object keyed by question text, like Form.js does.
// `labelFor` maps an item number to the chosen label.
const answerAll = (labelFor) =>
  Object.fromEntries(
    questions.map((q) => [q.question, valueFor(q, labelFor(q.num))])
  );

describe('SDQ item data', () => {
  test('has 25 items numbered 1 to 25', () => {
    expect(questions.map((q) => q.num)).toEqual(
      Array.from({ length: 25 }, (_, i) => String(i + 1))
    );
  });

  test.each(Object.entries(SCALES))('%s scale contains the standard items', (scale, items) => {
    const actual = questions.filter((q) => q.category === scale).map((q) => q.num);
    expect(actual).toEqual(items);
  });

  test('"Somewhat True" always scores 1', () => {
    questions.forEach((q) => expect(valueFor(q, SOMEWHAT_TRUE)).toBe('1'));
  });

  test('only items 7, 11, 14, 21 and 25 are reverse scored', () => {
    const reversed = questions
      .filter((q) => valueFor(q, NOT_TRUE) === '2' && valueFor(q, CERTAINLY_TRUE) === '0')
      .map((q) => q.num);
    expect(reversed).toEqual(REVERSE_SCORED);

    const normal = questions.filter((q) => !REVERSE_SCORED.includes(q.num));
    normal.forEach((q) => {
      expect(valueFor(q, NOT_TRUE)).toBe('0');
      expect(valueFor(q, CERTAINLY_TRUE)).toBe('2');
    });
  });
});

describe('calculateScore', () => {
  test('all "Not True" scores only the reverse-scored items', () => {
    const score = calculateScore(answerAll(() => NOT_TRUE), questions);
    expect(score).toEqual({
      prosocial: 0,
      emotional: 0,
      conduct_problems: 2, // item 7
      hyperactivity: 4, // items 21, 25
      peer_problems: 4, // items 11, 14
      total_difficulty: 10,
    });
  });

  test('all "Somewhat True" gives 5 on every scale and 20 total', () => {
    const score = calculateScore(answerAll(() => SOMEWHAT_TRUE), questions);
    expect(score).toEqual({
      prosocial: 5,
      emotional: 5,
      conduct_problems: 5,
      hyperactivity: 5,
      peer_problems: 5,
      total_difficulty: 20,
    });
  });

  test('all "Certainly True" scores every item except the reverse-scored ones', () => {
    const score = calculateScore(answerAll(() => CERTAINLY_TRUE), questions);
    expect(score).toEqual({
      prosocial: 10,
      emotional: 10,
      conduct_problems: 8,
      hyperactivity: 6,
      peer_problems: 6,
      total_difficulty: 30,
    });
  });

  test('maximum difficulties gives 10 per scale and a total of 40', () => {
    const worst = (num) => (REVERSE_SCORED.includes(num) ? NOT_TRUE : CERTAINLY_TRUE);
    const score = calculateScore(answerAll(worst), questions);
    expect(score).toEqual({
      prosocial: 10,
      emotional: 10,
      conduct_problems: 10,
      hyperactivity: 10,
      peer_problems: 10,
      total_difficulty: 40,
    });
  });

  test('minimum difficulties gives 0 on every difficulty scale', () => {
    const best = (num) => (REVERSE_SCORED.includes(num) ? CERTAINLY_TRUE : NOT_TRUE);
    const score = calculateScore(answerAll(best), questions);
    expect(score).toEqual({
      prosocial: 0,
      emotional: 0,
      conduct_problems: 0,
      hyperactivity: 0,
      peer_problems: 0,
      total_difficulty: 0,
    });
  });

  test('prosocial score is not part of total difficulties', () => {
    const prosocialOnly = (num) => (SCALES.prosocial.includes(num) ? CERTAINLY_TRUE : SOMEWHAT_TRUE);
    const score = calculateScore(answerAll(prosocialOnly), questions);
    expect(score.prosocial).toBe(10);
    expect(score.total_difficulty).toBe(20);
  });

  test.each(REVERSE_SCORED)('reverse-scored item %s counts 2 for "Not True"', (num) => {
    const q = byNum(num);
    const base = answerAll(() => SOMEWHAT_TRUE);
    const withNotTrue = { ...base, [q.question]: valueFor(q, NOT_TRUE) };
    const withCertainly = { ...base, [q.question]: valueFor(q, CERTAINLY_TRUE) };

    expect(calculateScore(withNotTrue, questions)[q.category]).toBe(6);
    expect(calculateScore(withNotTrue, questions).total_difficulty).toBe(21);
    expect(calculateScore(withCertainly, questions)[q.category]).toBe(4);
    expect(calculateScore(withCertainly, questions).total_difficulty).toBe(19);
  });

  test('a realistic mixed response is scored per scale', () => {
    // Item number -> label
    const responses = {
      1: CERTAINLY_TRUE, 2: SOMEWHAT_TRUE, 3: NOT_TRUE, 4: SOMEWHAT_TRUE, 5: CERTAINLY_TRUE,
      6: NOT_TRUE, 7: NOT_TRUE, 8: SOMEWHAT_TRUE, 9: CERTAINLY_TRUE, 10: CERTAINLY_TRUE,
      11: CERTAINLY_TRUE, 12: SOMEWHAT_TRUE, 13: NOT_TRUE, 14: SOMEWHAT_TRUE, 15: CERTAINLY_TRUE,
      16: SOMEWHAT_TRUE, 17: CERTAINLY_TRUE, 18: NOT_TRUE, 19: SOMEWHAT_TRUE, 20: NOT_TRUE,
      21: NOT_TRUE, 22: NOT_TRUE, 23: CERTAINLY_TRUE, 24: NOT_TRUE, 25: SOMEWHAT_TRUE,
    };
    const score = calculateScore(answerAll((num) => responses[num]), questions);
    expect(score).toEqual({
      prosocial: 7, // 2 + 1 + 2 + 2 + 0
      emotional: 2, // 3:0 8:1 13:0 16:1 24:0
      conduct_problems: 5, // 5:2 7:2(rev) 12:1 18:0 22:0
      hyperactivity: 8, // 2:1 10:2 15:2 21:2(rev) 25:1(rev)
      peer_problems: 4, // 6:0 11:0(rev) 14:1(rev) 19:1 23:2
      total_difficulty: 19,
    });
  });

  test('accepts numeric as well as string answer values', () => {
    const numeric = Object.fromEntries(
      Object.entries(answerAll(() => CERTAINLY_TRUE)).map(([k, v]) => [k, Number(v)])
    );
    expect(calculateScore(numeric, questions).total_difficulty).toBe(30);
  });
});
