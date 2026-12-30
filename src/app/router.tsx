import { lazy } from 'react'
import { createHashRouter, Navigate, type RouteObject } from 'react-router-dom'
import { Layout } from './Layout'
import { Hub } from './Hub'
import { Today } from '@/modules/planner/Today'

/** Heavy modules load on demand (keeps the initial bundle - and cold start - small). */
const Settings = lazy(() => import('./Settings').then((m) => ({ default: m.Settings })))
const Tracker = lazy(() => import('@/modules/tracker/TrackerPage').then((m) => ({ default: m.Tracker })))
const ClosetLayout = lazy(() => import('@/modules/closet/ClosetLayout').then((m) => ({ default: m.ClosetLayout })))
const Teile = lazy(() => import('@/modules/closet/Teile').then((m) => ({ default: m.Teile })))
const Outfits = lazy(() => import('@/modules/closet/Outfits').then((m) => ({ default: m.Outfits })))
const Kalender = lazy(() => import('@/modules/closet/Kalender').then((m) => ({ default: m.Kalender })))
const WellnessLayout = lazy(() => import('@/modules/wellness/WellnessLayout').then((m) => ({ default: m.WellnessLayout })))
const Ernaehrung = lazy(() => import('@/modules/wellness/Ernaehrung').then((m) => ({ default: m.Ernaehrung })))
const Wochenplan = lazy(() => import('@/modules/wellness/Wochenplan').then((m) => ({ default: m.Wochenplan })))
const Zutaten = lazy(() => import('@/modules/wellness/Zutaten').then((m) => ({ default: m.Zutaten })))
const Rezepte = lazy(() => import('@/modules/wellness/Rezepte').then((m) => ({ default: m.Rezepte })))
const Einkauf = lazy(() => import('@/modules/wellness/Einkauf').then((m) => ({ default: m.Einkauf })))
const SportWorkouts = lazy(() => import('@/modules/sport/Workouts').then((m) => ({ default: m.Workouts })))
const MoneyLayout = lazy(() => import('@/modules/money/MoneyLayout').then((m) => ({ default: m.MoneyLayout })))
const Uebersicht = lazy(() => import('@/modules/money/Uebersicht').then((m) => ({ default: m.Uebersicht })))
const BudgetTab = lazy(() => import('@/modules/money/Budget').then((m) => ({ default: m.BudgetTab })))
const Sparen = lazy(() => import('@/modules/money/Sparen').then((m) => ({ default: m.Sparen })))
const Anlagen = lazy(() => import('@/modules/money/Anlagen').then((m) => ({ default: m.Anlagen })))
const Vertraege = lazy(() => import('@/modules/money/Vertraege').then((m) => ({ default: m.Vertraege })))
const Termine = lazy(() => import('@/modules/money/Termine').then((m) => ({ default: m.Termine })))
const ResetLayout = lazy(() => import('@/modules/reset/ResetLayout').then((m) => ({ default: m.ResetLayout })))
const Atmen = lazy(() => import('@/modules/reset/Atmen').then((m) => ({ default: m.Atmen })))
const Qigong = lazy(() => import('@/modules/reset/Qigong').then((m) => ({ default: m.Qigong })))
const Dehnen = lazy(() => import('@/modules/reset/Dehnen').then((m) => ({ default: m.Dehnen })))
const Verlauf = lazy(() => import('@/modules/reset/Verlauf').then((m) => ({ default: m.Verlauf })))
const Diary = lazy(() => import('@/modules/diary/Diary').then((m) => ({ default: m.Diary })))
const GoalsPage = lazy(() => import('@/modules/goals/GoalsPage').then((m) => ({ default: m.GoalsPage })))
const SidequestsPage = lazy(() => import('@/modules/sidequests/SidequestsPage').then((m) => ({ default: m.SidequestsPage })))

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Today /> },
      { path: 'uebersicht', element: <Hub /> },
      { path: 'tracker', element: <Tracker /> },
      {
        path: 'closet',
        element: <ClosetLayout />,
        children: [
          { index: true, element: <Teile /> },
          { path: 'outfits', element: <Outfits /> },
          { path: 'kalender', element: <Kalender /> },
        ],
      },
      {
        path: 'wellness',
        element: <WellnessLayout />,
        children: [
          { index: true, element: <Navigate to="/wellness/ernaehrung" replace /> },
          { path: 'ernaehrung', element: <Ernaehrung /> },
          { path: 'wochenplan', element: <Wochenplan /> },
          { path: 'zutaten', element: <Zutaten /> },
          { path: 'rezepte', element: <Rezepte /> },
          { path: 'einkauf', element: <Einkauf /> },
        ],
      },
      {
        path: 'money',
        element: <MoneyLayout />,
        children: [
          { index: true, element: <Uebersicht /> },
          { path: 'budget', element: <BudgetTab /> },
          { path: 'sparen', element: <Sparen /> },
          { path: 'anlagen', element: <Anlagen /> },
          { path: 'vertraege', element: <Vertraege /> },
          { path: 'termine', element: <Termine /> },
        ],
      },
      {
        path: 'reset',
        element: <ResetLayout />,
        children: [
          { index: true, element: <Navigate to="/reset/atmen" replace /> },
          { path: 'atmen', element: <Atmen /> },
          { path: 'qigong', element: <Qigong /> },
          { path: 'dehnen', element: <Dehnen /> },
          { path: 'verlauf', element: <Verlauf /> },
        ],
      },
      { path: 'diary', element: <Diary /> },
      { path: 'ziele', element: <GoalsPage /> },
      { path: 'sidequests', element: <SidequestsPage /> },
      { path: 'sport', element: <SportWorkouts /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

export const router = createHashRouter(routes)
