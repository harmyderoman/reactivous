import { useCallback, useMemo, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'

export interface UseArrayResult<T> {
  /** The current array. */
  state: T[]
  /**
   * Sets the array, like the setter `useState` returns. An updater function
   * receives the latest array, including changes made earlier in the same event.
   */
  setState: Dispatch<SetStateAction<T[]>>
  /** Appends an item to the end of the array. */
  push: (newItem: T) => void
  /**
   * Removes the item at `index` and returns it.
   * Does nothing and returns `undefined` if `index` is out of range.
   */
  remove: (index: number) => T | undefined
  /**
   * Replaces the item at `index`.
   * Does nothing if `index` is out of range.
   */
  update: (index: number, newItem: T) => void
}

export function isValidIndex(index: number, length: number) {
  return Number.isInteger(index) && index >= 0 && index < length
}

export function useArray<T>(
  initialState = [] as T[]
): UseArrayResult<T> {
  const [state, setRawState] = useState(initialState)
  // The latest array, updated synchronously, so methods called one after
  // another in the same event see each other's changes and return what they
  // actually removed.
  const latest = useRef(state)

  const setState = useCallback((action: SetStateAction<T[]>) => {
    const next = typeof action === 'function' ? action(latest.current) : action
    if (next === latest.current) return
    latest.current = next
    setRawState(next)
  }, [])

  const push = useCallback((newItem: T) => {
    setState((state) => [...state, newItem])
  }, [setState])

  const remove = useCallback((index: number) => {
    let removed: T | undefined
    setState((state) => {
      if (!isValidIndex(index, state.length)) return state
      removed = state[index]
      return state.filter((_, i) => i !== index)
    })
    return removed
  }, [setState])

  const update = useCallback((index: number, newItem: T) => {
    setState((state) => {
      if (!isValidIndex(index, state.length)) return state
      return [...state.slice(0, index), newItem, ...state.slice(index + 1)]
    })
  }, [setState])

  return useMemo(() => ({
    state,
    push,
    setState,
    remove,
    update,
  }), [state, push, setState, remove, update])
}
