# Changelog

## 0.2.0

### Breaking changes

- `removeAll` and `updateAll` match an item only when **every** property of the query equals the item's. Before, only the first property was checked.
- Query values are compared with `Object.is` instead of `==`: `'1'` no longer matches `1`, and `null` no longer matches `undefined` or a missing property.
- An empty query (`{}`) matches nothing. Before, `removeAll({})` removed every item and `updateAll({}, …)` changed every item.
- `update` and `remove` ignore an index that is negative, too large or not an integer. Before, `update(-1, x)` corrupted the array and `update(10, x)` appended the item. `remove`'s return type is now `T | undefined`.
- `remove` and `removeAll` return what they actually removed, even when called several times in one event. Before, they read the array from the last render.
- `setState` runs an updater function right away against the latest array, instead of queueing it for React.

### Features

- `remove` and `removeAll` now also keep their identity between renders, so every method a hook returns is stable.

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
