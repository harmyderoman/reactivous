# Reactivous

Reactivous is a collection of utility functions and custom hooks for building React applications. It's designed to help you write cleaner, more concise code and speed up your development process.

## Features

- A variety of utility functions and custom hooks for common tasks like handling array state(for now its the only one but more coming soon)
- Built with TypeScript for improved type safety and easier integration with your existing projects
- Fully tested with Vitest and React Testing Library to ensure reliability and maintainability

## Installation

You can install Reactivous using npm or yarn:

```bash
npm install reactivous

# or

yarn add reactivous
```

## Usage

To use Reactivous in your project, simply import the functions or hooks you need and start using them in your code:

```tsx
import { useArray } from 'reactivous'

function MyComponent() {
  const myArray = useArray<string>([])

  return (
    <ul>{myArray.state.map((item, index) => <li key={index}>{item}</li>)}</ul>
  )
}
```

Reactivous ships both an ES module and a CommonJS build, with TypeScript types for each, so `import` and `require` both work.

The methods each hook returns keep the same identity for the component's lifetime, so you can pass them to memoized children or list them in `useEffect` dependencies. They always act on the latest array: several calls in one event handler see each other's changes.

## Hooks

Reactivous includes several custom hooks to help you manage state and handle common tasks in your React components. Here are some examples:

### useArray

The `useArray` hook provides a simple way to manage an array of values in your component's state. It returns the array (`state`) and a set of methods to change it:

- `push(item)` appends an item.
- `remove(index)` removes the item at `index` and returns it.
- `update(index, item)` replaces the item at `index`.
- `setState(arrayOrUpdater)` works like the setter from `useState`.

`remove` and `update` do nothing when `index` is out of range (negative, too large or not an integer); `remove` then returns `undefined`.

```tsx
import { useArray } from 'reactivous';

function FruitsList() {
  const { state, remove, push, update } = useArray(['apple', 'banana', 'orange']);

  return (
    <div>
      <ul>
        {state.map((value,index) => (
          <li key={index}>{value}</li>
        ))}
      </ul>
      <button onClick={() => push('grape')}>Add Grape</button>
      <button onClick={() => remove(1)}>Remove Second Fruit</button>
      <button onClick={() => update(0, 'pineapple')}>Update Apple</button>
    </div>
  );
}

export default FruitsList
```

### useObjectsArray

The `useObjectsArray` hook is similar to `useArray`, but it's designed to work with arrays of objects (records, dictionaries). Its `update(index, changes)` merges `changes` into the item instead of replacing it, and it adds two methods:

- `removeAll(query)` removes every matching item and returns the removed items.
- `updateAll(query, changes)` merges `changes` into every matching item.

A query such as `{ id: 'qazwsxedc' }` or `{ type: 'fruit', color: 'red' }` matches an item when **every** property in the query equals the item's property. Values are compared with `Object.is`, so `'1'` does not match `1` and `null` does not match `undefined`. An empty query `{}` matches nothing.

```tsx
import { useObjectsArray } from 'reactivous';

function FruitsList() {
  const fruits = [{ title: 'apple' }, { title: 'banana' }, { title: 'orange' }]
  const { state,
     removeAll, 
     push, 
     updateAll 
    } = useObjectsArray(fruits);

  return (
    <div>
      <ul>
        {state.map((value, index) => (
          <li key={index}>{value.title}</li>
        ))}
      </ul>
      <button onClick={() => push({ title: 'grape' })}>Add Grape</button>
      <button onClick={() => removeAll({ title: 'grape'})}>Remove All Grapes</button>
      <button onClick={() => updateAll({ title: 'apple' }, { title: 'pineapple' })}>Update Apple</button>
    </div>
  );
}

export default FruitsList
```

## License
Reactivous is MIT licensed. See the LICENSE file for details.



