import { useCallback, useMemo, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'

export interface UseArrayResult<T> {
  /** The current array. */
  state: T[]
  /** The raw state setter, as returned by `useState`. */
  setState: Dispatch<SetStateAction<T[]>>
  /** Appends an item to the end of the array. */
  push: (newItem: T) => void
  /** Removes the item at `index` and returns it. */
  remove: (index: number) => T
  /** Replaces the item at `index`. */
  update: (index: number, newItem: T) => void
}

export function useArray<T>(
  initialState = [] as T[]
): UseArrayResult<T> {
  const [state, setState] = useState(initialState)

  const push = useCallback((newItem: T) => {
    setState((state) => [...state, newItem])
  }, [])

  const remove = useCallback((index: number) => {
    const removed = state[index]
    setState((state) => state.filter((_, i) => i != index))
    return removed
  }, [state])

  const update = useCallback((index: number, newItem: T) => {
    setState((state) => {
      return [...state.slice(0, index), newItem, ...state.slice(index + 1)]
    })
  }, [])

  return useMemo(() => ({
    state,
    push,
    setState,
    remove,
    update,
  }), [state, push, remove, update])
}
