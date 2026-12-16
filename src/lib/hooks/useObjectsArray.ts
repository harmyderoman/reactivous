import { useCallback, useMemo } from 'react'
import { useArray } from './useArray'
import type { UseArrayResult } from './useArray'

export type ArrayItem = {
  [key: string | symbol | number]: unknown
}

export interface UseObjectsArrayResult<T extends object> extends UseArrayResult<T> {
  /** Removes every item whose property matches `prop`, and returns the removed items. */
  removeAll: (prop: Partial<T>) => T[]
  /** Merges `newItem` into every item whose property matches `prop`. */
  updateAll: (prop: Partial<T>, newItem: Partial<T>) => void
  /** Merges `newItem` into the item at `index`. */
  update: (index: number, newItem: Partial<T>) => void
}

export function useObjectsArray<T extends object = ArrayItem>(
  initialState = [] as T[]
): UseObjectsArrayResult<T> {
  const { state, setState, push, remove } = useArray<T>(initialState)

  const removeAll = useCallback((prop: Partial<T>) => {
    const key = Object.keys(prop)[0] as keyof T

    const removed = state.filter(item => item[key] == prop[key])
    setState((state) => state.filter((item) => item[key] != prop[key]))

    return removed
  }, [state, setState])

  const updateAll = useCallback((prop: Partial<T>, newItem: Partial<T>) => {
    const key = Object.keys(prop)[0] as keyof T

    setState((state) => state.map((item) =>
      item[key] == prop[key] ? Object.assign({}, item, newItem) : item
    ))
  }, [setState])

  const update = useCallback((index: number, newItem: Partial<T>) => {
    setState((state) => {
      const updatedItem = Object.assign({}, state[index], newItem)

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
