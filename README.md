# x-forge

Apps and shared packages managed with npm workspaces.

## Layout

- `apps/` — standalone frontend applications.
  - `apps/models` — interactive machine-learning concepts lab.
- `packages/` — shared packages used by multiple apps.

## Development

Install dependencies from the repository root:

```sh
npm install
```

Start the models app:

```sh
npm run dev:models
```

Build every app:

```sh
npm run build
```

Build one app:

```sh
npm run build:models
```
