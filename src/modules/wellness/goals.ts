import { useEffect, useState } from 'react'
import { DEFAULT_GOALS, type NutritionGoals } from './types'

const KEY = 'plannery:nutritionGoals'

/**
 * Nutrition goals. For now device-local (localStorage) - they rarely change.
 * Cloud sync can be added later.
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
