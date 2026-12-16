import { useCallback, useMemo } from 'react'
import { isValidIndex, useArray } from './useArray'
import type { UseArrayResult } from './useArray'

export type ArrayItem = {
  [key: string | symbol | number]: unknown
}

export interface UseObjectsArrayResult<T extends object> extends UseArrayResult<T> {
  /**
   * Removes every item that matches `query` and returns the removed items.
   * An item matches when every property of `query` equals the item's
   * property (compared with `Object.is`). An empty `query` matches nothing.
   */
  removeAll: (query: Partial<T>) => T[]
  /**
   * Merges `newItem` into every item that matches `query`
   * (see `removeAll` for how items are matched).
   */
  updateAll: (query: Partial<T>, newItem: Partial<T>) => void
  /**
   * Merges `newItem` into the item at `index`.
   * Does nothing if `index` is out of range.
   */
  update: (index: number, newItem: Partial<T>) => void
}

/** True if every property of `query` equals the item's. An empty query matches nothing. */
export function matches<T extends object>(item: T, query: Partial<T>) {
  const keys = Object.keys(query) as (keyof T)[]
  return keys.length > 0 && keys.every((key) => Object.is(item[key], query[key]))
}

export function useObjectsArray<T extends object = ArrayItem>(
  initialState = [] as T[]
): UseObjectsArrayResult<T> {
  const { state, setState, push, remove } = useArray<T>(initialState)

  const removeAll = useCallback((query: Partial<T>) => {
    let removed: T[] = []
    // useArray's setState runs the updater right away, so `removed` is set on return.
    setState((state) => {
      removed = state.filter((item) => matches(item, query))
      if (removed.length === 0) return state
      return state.filter((item) => !matches(item, query))
    })
    return removed
  }, [setState])

  const updateAll = useCallback((query: Partial<T>, newItem: Partial<T>) => {
    setState((state) => {
      if (!state.some((item) => matches(item, query))) return state
      return state.map((item) => matches(item, query) ? { ...item, ...newItem } : item)
    })
  }, [setState])

  const update = useCallback((index: number, newItem: Partial<T>) => {
    setState((state) => {
      if (!isValidIndex(index, state.length)) return state
      const updatedItem = { ...state[index], ...newItem }

      return [...state.slice(0, index), updatedItem, ...state.slice(index + 1)]
    })
  }, [setState])

  return useMemo(() => ({
    state,
    push,
    setState,
    remove,
    removeAll,
    updateAll,
    update,
  }), [state, push, setState, remove, removeAll, updateAll, update])
}
