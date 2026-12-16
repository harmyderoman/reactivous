import { renderHook, act } from '@testing-library/react'
import { describe, test, expect } from 'vitest'

import { useArray } from './useArray'

describe('useArray', () => {
  test('should return init state', () => {
    const INIT_STATE = [{ 1: 'a'}]
    const { result } = renderHook(() => useArray(INIT_STATE))

    expect(result.current.state).toBe(INIT_STATE)
  })

  test('should default to an empty array', () => {
    const { result } = renderHook(() => useArray<string>())

    expect(result.current.state).toEqual([])
  })

  test('should push items to the end', () => {
    const { result } = renderHook(() => useArray(['a']))

    act(() => {
      result.current.push('b')
      result.current.push('c')
    })
    expect(result.current.state).toEqual(['a', 'b', 'c'])
  })

  test('should delete item by index', () => {
    const INIT_STATE = [{ 1: 'a'}]
    const { result } = renderHook(() => useArray(INIT_STATE))

    act(() => {
      result.current.remove(0)
    })
    expect(result.current.state.length).toBe(0)
  })

  test('should return the removed item', () => {
    const { result } = renderHook(() => useArray(['a', 'b', 'c']))
    let removed: string | undefined

    act(() => {
      removed = result.current.remove(1)
    })
    expect(removed).toBe('b')
    expect(result.current.state).toEqual(['a', 'c'])
  })

  test('should update item by index', () => {
    const INIT_STATE = [{ 1: 'a'}]
    const { result } = renderHook(() => useArray(INIT_STATE))

    act(() => {
      result.current.update(0, { 1: 'b'})
    })
    expect(result.current.state[0][1]).toBe('b')
  })

  test('should keep the other items when updating', () => {
    const { result } = renderHook(() => useArray(['a', 'b', 'c']))

    act(() => {
      result.current.update(1, 'x')
    })
    expect(result.current.state).toEqual(['a', 'x', 'c'])
  })

  test('should expose setState', () => {
    const { result } = renderHook(() => useArray([1, 2]))

    act(() => {
      result.current.setState((state) => state.map((n) => n * 10))
    })
    expect(result.current.state).toEqual([10, 20])
  })

  test('should not mutate the initial array', () => {
    const INIT_STATE = ['a', 'b']
    const { result } = renderHook(() => useArray(INIT_STATE))

    act(() => {
      result.current.push('c')
      result.current.update(0, 'x')
    })
    expect(INIT_STATE).toEqual(['a', 'b'])
  })

  test('should keep every method stable between renders', () => {
    const { result } = renderHook(() => useArray(['a']))
    const before = result.current

    act(() => {
      result.current.push('b')
    })
    expect(result.current.push).toBe(before.push)
    expect(result.current.remove).toBe(before.remove)
    expect(result.current.update).toBe(before.update)
    expect(result.current.setState).toBe(before.setState)
  })

  test('should return the right items from several removes in one event', () => {
    const { result } = renderHook(() => useArray(['a', 'b', 'c']))
    const removed: (string | undefined)[] = []

    act(() => {
      removed.push(result.current.remove(0))
      removed.push(result.current.remove(0))
    })
    expect(removed).toEqual(['a', 'b'])
    expect(result.current.state).toEqual(['c'])
  })

  test('should let a setState updater see earlier changes in the same event', () => {
    const { result } = renderHook(() => useArray([1]))
    const seen: number[][] = []

    act(() => {
      result.current.push(2)
      result.current.setState((state) => {
        seen.push(state)
        return state
      })
    })
    expect(seen).toEqual([[1, 2]])
  })

  test.each([-1, 3, 1.5, NaN])('should ignore remove(%s)', (index) => {
    const INIT_STATE = ['a', 'b', 'c']
    const { result } = renderHook(() => useArray(INIT_STATE))
    let removed: string | undefined = 'not called'

    act(() => {
      removed = result.current.remove(index)
    })
    expect(removed).toBeUndefined()
    expect(result.current.state).toBe(INIT_STATE)
  })

  test.each([-1, 3, 10, 1.5, NaN])('should ignore update(%s)', (index) => {
    const INIT_STATE = ['a', 'b', 'c']
    const { result } = renderHook(() => useArray(INIT_STATE))

    act(() => {
      result.current.update(index, 'x')
    })
    expect(result.current.state).toBe(INIT_STATE)
  })

  test('should return the same object while nothing changes', () => {
    const { result, rerender } = renderHook(() => useArray(['a']))
    const before = result.current

    rerender()
    expect(result.current).toBe(before)
  })
})
