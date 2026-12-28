import { useEffect, useState } from 'react'
import { DEFAULT_GOALS, type NutritionGoals } from './types'

const KEY = 'plannery:nutritionGoals'

/**
 * Ernährungsziele. Vorerst gerätelokal (localStorage) — sie ändern sich selten.
 * Cloud-Sync kann später nachgezogen werden.
 */
export function useGoals() {
  const [goals, setGoals] = useState<NutritionGoals>(() => {
    try {
      const raw = window.localStorage.getItem(KEY)
      return raw ? { ...DEFAULT_GOALS, ...JSON.parse(raw) } : DEFAULT_GOALS
    } catch {
      return DEFAULT_GOALS
    }
  })

  useEffect(() => {
    window.localStorage.setItem(KEY, JSON.stringify(goals))
  }, [goals])

  return { goals, setGoals }
}
