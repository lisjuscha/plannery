import { createHashRouter, Navigate, type RouteObject } from 'react-router-dom'
import { Layout } from './Layout'
import { Settings } from './Settings'
import { Today } from '@/modules/planner/Today'
import { Tracker } from '@/modules/tracker/TrackerPage'
import { ClosetLayout } from '@/modules/closet/ClosetLayout'
import { Teile } from '@/modules/closet/Teile'
import { Outfits } from '@/modules/closet/Outfits'
import { Kalender } from '@/modules/closet/Kalender'
import { WellnessLayout } from '@/modules/wellness/WellnessLayout'
import { Ernaehrung } from '@/modules/wellness/Ernaehrung'
import { Wochenplan } from '@/modules/wellness/Wochenplan'
import { Zutaten } from '@/modules/wellness/Zutaten'
import { Rezepte } from '@/modules/wellness/Rezepte'
import { Workouts } from '@/modules/wellness/Workouts'
import { Einkauf } from '@/modules/wellness/Einkauf'
import { MoneyLayout } from '@/modules/money/MoneyLayout'
import { Uebersicht } from '@/modules/money/Uebersicht'
import { BudgetTab } from '@/modules/money/Budget'
import { Sparen } from '@/modules/money/Sparen'
import { Anlagen } from '@/modules/money/Anlagen'
import { Vertraege } from '@/modules/money/Vertraege'
import { Termine } from '@/modules/money/Termine'
import { ResetLayout } from '@/modules/reset/ResetLayout'
import { Atmen } from '@/modules/reset/Atmen'
import { Qigong } from '@/modules/reset/Qigong'
import { Dehnen } from '@/modules/reset/Dehnen'
import { Verlauf } from '@/modules/reset/Verlauf'
import { Diary } from '@/modules/diary/Diary'

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Today /> },
      { path: 'uebersicht', element: <Tracker /> },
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
          { path: 'workouts', element: <Workouts /> },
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
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

export const router = createHashRouter(routes)
