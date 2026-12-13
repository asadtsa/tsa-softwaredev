# Driving Practice Simulator

TSA Software Development entry. An interactive simulator where new drivers read realistic traffic
situations, make a decision, and learn why it was safe or unsafe.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## How the code is organised

| Path | What it holds |
| --- | --- |
| `src/types.ts` | The data model: categories, scenarios, choices, scene descriptions, mistake tags |
| `src/data/categories.ts` | The four driving categories and readable names for each mistake type |
| `src/data/scenarios/` | Every scenario, one file per category: scene, animations, choices, rule and explanations |
| `src/scene/` | The top-down scene renderer and animation engine (vehicle paths, timelines, events) |
| `src/state/progress.ts` | Saves each decision in the browser and computes accuracy, mistakes and weak areas |
| `src/state/session.ts` | Chooses the next scenario for Practice, Challenge and Review modes |
| `src/pages/` | Home, Categories, Category, Scenario, Feedback and Progress pages |

### Adding a scenario

Add an object to the category file in `src/data/scenarios/`. Answers and explanations are written by hand
and checked against driver handbooks. The app never decides a traffic rule on its own.

This app is an educational simulator. It does not replace supervised driving practice or official driver training.
