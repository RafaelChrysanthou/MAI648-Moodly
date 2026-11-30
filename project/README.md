# Moodly activity planner

## Setup

Install dependencies with the repository's npm lockfile:

```sh
npm ci
```

Start the development server:

```sh
npm run dev
```

Validate or build the application:

```sh
npm run typecheck
npm run build
```

## Pretrained recommendation model

The application includes a pretrained MLP under `src/mlp`. It performs inference entirely in TypeScript in the browser; Python and a training server are not required.

The initial model was trained on synthetic data, so its suitability scores are not calibrated probabilities and do not establish real-user recommendation quality. Save, unsave, like, and dislike feedback update each user's preference vector. Feedback never changes or retrains the model weights.
