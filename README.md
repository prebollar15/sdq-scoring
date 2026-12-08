# SDQ Scoring

A small React app for filling in and scoring the Strengths and Difficulties Questionnaire (SDQ), the 25-item behavioural screening questionnaire for children and young people.

**Live site:** https://prebollar15.github.io/sdq-scoring/

## What it does

- Shows all 25 items as a paper-style questionnaire: one row per question, with the three answers (Not True, Somewhat True, Certainly True) as columns.
- A profile selector (Student, Parent, Teacher) picks the question wording. Student shows the self-report wording ("I try to be nice to other people…"); Parent and Teacher show the wording about the child. Scoring is the same for every profile.
- Tracks progress (answered out of 25). If you submit with gaps, the missing rows are highlighted and the page jumps to the first unanswered question.
- Scores the five subscales (Emotional, Conduct, Hyperactivity, Peer, Prosocial) and the Total Difficulties score (all subscales except Prosocial), handling the reverse-scored items.

Not included yet: score bands (normal / borderline / abnormal) and pro-rating of missing answers. All 25 items must be answered.

## Run it locally

Requires Node.js (CI uses Node 22).

```bash
npm install
npm start        # dev server at http://localhost:3000
```

## Test and build

```bash
npm test                          # watch mode
CI=true npm test -- --watchAll=false   # single run, as in CI
npm run build                     # production build in build/
```

The tests cover the scoring logic, the item data (scale mapping and reverse-scored items) and the main form.

## Deployment

GitHub Actions (`.github/workflows/test.yml`) runs the tests and the build on every pull request and every push to `main`. After a push or merge to `main` passes, the build is published to the `gh-pages` branch, which serves the live site.

There is no manual deploy step: to redeploy, re-run the workflow on `main` from the Actions tab.

## Project structure

```
src/
├── Form.js / Form.css         # Questionnaire form, validation and results
├── components/
│   ├── ProfileSelector.js     # Student / Parent / Teacher selector
│   └── Question.js            # One questionnaire row
├── data/questions.js          # Items, student wording, subscales, answer values
└── utils/scoreCalculator.js   # Subscale and Total Difficulties scoring
```

## SDQ copyright

The SDQ questionnaire text is copyrighted by Youthinmind and is not covered by this project's licence. Youthinmind does not allow electronic versions of the SDQ to be created or distributed without their prior authorisation. See [sdqinfo.org](https://sdqinfo.org/) for the questionnaire, scoring guidance and the terms of use.

## License

The app code is released under the [MIT License](LICENSE). The MIT license covers the code only, not the SDQ questionnaire text (see above).
