import { renderHook, act } from '@testing-library/react'
import { describe, test, expect } from 'vitest'

import { useObjectsArray } from './useObjectsArray'

describe('useObjectsArray', () => {

  test('should return init state', () => {
    const INIT_STATE = [{ 1: 'a'}]
    const { result } = renderHook(() => useObjectsArray(INIT_STATE))

    expect(result.current.state).toBe(INIT_STATE)
  })

  test('should delete item by index', () => {
    const INIT_STATE = [{ 1: 'a'}]
    const { result } = renderHook(() => useObjectsArray(INIT_STATE))

    act(() => {
      result.current.remove(0)
    })
    expect(result.current.state.length).toBe(0)
  })

  test('should update item by index', () => {
    const INIT_STATE = [{ 1: 'a'}]
    const { result } = renderHook(() => useObjectsArray(INIT_STATE))

    act(() => {
      result.current.update(0, { 1: 'b'})
    })
    expect(result.current.state[0][1]).toBe('b')
  })

  test('should merge a partial item when updating by index', () => {
    const { result } = renderHook(() => useObjectsArray([{ id: 'a', value: 0 }]))

    act(() => {
      result.current.update(0, { value: 1 })
    })
    expect(result.current.state).toEqual([{ id: 'a', value: 1 }])
  })

  test('should delete item by property', () => {
    const INIT_STATE = [{ id: 'a', value: 0 }]
    const { result } = renderHook(() => useObjectsArray(INIT_STATE))

    act(() => {
      result.current.removeAll({id: 'a'})
    })
    expect(result.current.state.length).toBe(0)
  })

  test('should return the items removed by property', () => {
    const { result } = renderHook(() => useObjectsArray([
      { id: 'a', value: 0 },
      { id: 'b', value: 1 },
      { id: 'a', value: 2 },
    ]))
    let removed: unknown

    act(() => {
      removed = result.current.removeAll({ id: 'a' })
    })
    expect(removed).toEqual([{ id: 'a', value: 0 }, { id: 'a', value: 2 }])
    expect(result.current.state).toEqual([{ id: 'b', value: 1 }])
  })

  test('should update item by property', () => {
    const INIT_STATE = [{ id: 'a', value: 0 }]
    const { result } = renderHook(() => useObjectsArray(INIT_STATE))

    act(() => {
      result.current.updateAll({id: 'a'}, { value: 1 } )
    })
    expect(result.current.state[0].value).toBe(1)
  })

  test('should leave non-matching items untouched in updateAll', () => {
    const b = { id: 'b', value: 0 }
    const { result } = renderHook(() => useObjectsArray([{ id: 'a', value: 0 }, b]))

    act(() => {
      result.current.updateAll({ id: 'a' }, { value: 1 })
    })
    expect(result.current.state).toEqual([{ id: 'a', value: 1 }, b])
    expect(result.current.state[1]).toBe(b)
  })

  test('should accept interfaces as the item type', () => {
    interface User {
      name: string
      age: number
    }
    const { result } = renderHook(() => useObjectsArray<User>([{ name: 'Jack', age: 30 }]))

    act(() => {
      result.current.updateAll({ name: 'Jack' }, { age: 31 })
    })
    expect(result.current.state).toEqual([{ name: 'Jack', age: 31 }])
  })

  test('should keep every method stable between renders', () => {
    const { result } = renderHook(() => useObjectsArray([{ id: 'a' }]))
    const before = result.current

    act(() => {
      result.current.push({ id: 'b' })
    })
    expect(result.current.push).toBe(before.push)
    expect(result.current.remove).toBe(before.remove)
    expect(result.current.removeAll).toBe(before.removeAll)
    expect(result.current.updateAll).toBe(before.updateAll)
    expect(result.current.update).toBe(before.update)
  })

  test('should treat an empty query as matching nothing', () => {
    const INIT_STATE = [{ id: 1 }, { id: 2 }]
    const { result } = renderHook(() => useObjectsArray(INIT_STATE))
    let removed: unknown

    act(() => {
      removed = result.current.removeAll({})
      result.current.updateAll({}, { id: 0 })
    })
    expect(removed).toEqual([])
    expect(result.current.state).toBe(INIT_STATE)
  })

  test('should match on every property of the query', () => {
    const { result } = renderHook(() => useObjectsArray([{ a: 1, b: 1 }, { a: 1, b: 2 }]))

    act(() => {
      result.current.removeAll({ a: 1, b: 2 })
    })
    expect(result.current.state).toEqual([{ a: 1, b: 1 }])

    act(() => {
      result.current.updateAll({ a: 1, b: 2 }, { a: 9 })
    })
    expect(result.current.state).toEqual([{ a: 1, b: 1 }])
  })

  test('should compare values strictly', () => {
    const { result } = renderHook(() => useObjectsArray<{ id?: unknown }>([
      { id: 1 }, { id: '1' }, { id: null }, { id: undefined }, {},
    ]))

    act(() => {
      result.current.removeAll({ id: '1' })
    })
    expect(result.current.state).toEqual([{ id: 1 }, { id: null }, { id: undefined }, {}])

    act(() => {
      result.current.removeAll({ id: null })
    })
    expect(result.current.state).toEqual([{ id: 1 }, { id: undefined }, {}])
  })

  test('should return the right items from several removeAll calls in one event', () => {
    const { result } = renderHook(() => useObjectsArray([{ id: 'a' }, { id: 'b' }]))
    let first: unknown
    let second: unknown

    act(() => {
      first = result.current.removeAll({ id: 'a' })
      second = result.current.removeAll({ id: 'a' })
    })
    expect(first).toEqual([{ id: 'a' }])
    expect(second).toEqual([])
  })

  test('should keep the same array when nothing matches', () => {
    const INIT_STATE = [{ id: 'a' }]
    const { result } = renderHook(() => useObjectsArray(INIT_STATE))

    act(() => {
      result.current.removeAll({ id: 'z' })
      result.current.updateAll({ id: 'z' }, { id: 'y' })
    })
    expect(result.current.state).toBe(INIT_STATE)
  })

  test.each([-1, 1, 1.5])('should ignore update(%s)', (index) => {
    const INIT_STATE = [{ id: 'a', value: 0 }]
    const { result } = renderHook(() => useObjectsArray(INIT_STATE))

    act(() => {
      result.current.update(index, { value: 1 })
    })
    expect(result.current.state).toBe(INIT_STATE)
  })

})
