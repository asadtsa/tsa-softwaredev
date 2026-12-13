# Driving Practice Simulator

TSA Software Development entry. An interactive simulator where new drivers read realistic traffic
situations, make a decision, and learn why it was safe or unsafe.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
npm test         # checks every scenario's data, plus progress and recommendation logic
```

Every push to `main` runs the tests, builds the app and publishes it to GitHub Pages.

## What's inside

- **25 animated scenarios** across four categories: intersections and right-of-way, lane changes and merging, traffic signals and signs, and pedestrians and school zones.
- **Three modes:** Practice (one category, in order), Challenge (10 mixed scenarios with a score) and Review (retry what you missed).
- **Feedback after every decision:** the outcome plays out in the scene, then the app explains the rule, why the choice was safe or unsafe, and what to do instead, with a replay of the safe way.
- **Progress tracking:** accuracy overall, by category and by session, most common mistakes, and personalised "Practice next" recommendations.

## How the code is organised

| Path | What it holds |
| --- | --- |
| `src/types.ts` | The data model: categories, scenarios, choices, scene descriptions, mistake tags |
| `src/data/categories.ts` | The four driving categories and readable names for each mistake type |
| `src/data/scenarios/` | Every scenario, one file per category: scene, animations, choices, rule and explanations |
| `src/scene/` | The top-down scene renderer and animation engine (vehicle paths, timelines, events) |
| `src/state/progress.ts` | Saves each decision in the browser and computes accuracy, mistakes and weak areas |
| `src/state/session.ts` | Chooses the next scenario for each mode and keeps score in a Challenge run |
| `src/state/recommend.ts` | Picks what to practise next from recent misses, common mistakes and weak categories |
| `src/pages/` | Home, Categories, Category, Scenario, Feedback and Progress pages |

### Adding a scenario

Add an object to the category file in `src/data/scenarios/`. Answers and explanations are written by hand
and checked against driver handbooks. The app never decides a traffic rule on its own.

This app is an educational simulator. It does not replace supervised driving practice or official driver training.
