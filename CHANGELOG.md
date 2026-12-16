# Changelog

## 0.1.1

### Fixes

- `require('reactivous')` returned an empty object: the CommonJS build is now `dist/reactivous.umd.cjs`.
- TypeScript finds the types under `moduleResolution` `node16`, `nodenext` and `bundler`, for both `import` and `require`.
- `useObjectsArray` accepts interfaces as the item type, and its `update` takes a partial item.
- The published package no longer includes the demo's `vite.svg`.

### Features

- `push`, `update`, `updateAll` and `setState` keep their identity between renders.
- New exported types: `UseArrayResult`, `UseObjectsArrayResult` and `ArrayItem`.
- The package declares `sideEffects: false`.

## 0.1.0

- First release: `useArray` and `useObjectsArray`.
