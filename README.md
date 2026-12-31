# x-mantou

Apps and shared packages managed with npm workspaces.

## Layout

- `apps/` — standalone frontend applications.
  - `apps/agent-intro` — interactive introduction to personal agents.
  - `apps/models` — interactive machine-learning concepts lab.
  - `apps/pinyin` — pinyin learning app for children: charts, blending, tones, and quizzes.
  - `apps/solar` — solar-system viewer for web, Android, and iOS.
- `packages/` — shared packages used by multiple apps.
  - `packages/effects` — shared star-system scene, particle effects, and palette (`@x-mantou/effects`).

## Development

Install dependencies from the repository root:

```sh
npm install
```

Start an app:

```sh
npm run dev:agent-intro
npm run dev:models
npm run dev:pinyin
npm run dev:solar
```

Build every app:

```sh
npm run build
```

Build one app:

```sh
npm run build:agent-intro
npm run build:models
npm run build:pinyin
npm run build:solar
```
