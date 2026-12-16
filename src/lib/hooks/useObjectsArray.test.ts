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

  test('should keep push, updateAll and update stable between renders', () => {
    const { result } = renderHook(() => useObjectsArray([{ id: 'a' }]))
    const before = result.current

    act(() => {
      result.current.push({ id: 'b' })
    })
    expect(result.current.push).toBe(before.push)
    expect(result.current.updateAll).toBe(before.updateAll)
    expect(result.current.update).toBe(before.update)
  })

})
