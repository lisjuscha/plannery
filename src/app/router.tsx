import { createHashRouter, Navigate, type RouteObject } from 'react-router-dom'
import { Layout } from './Layout'
import { Settings } from './Settings'
import { Today } from '@/modules/planner/Today'
import { ClosetHome } from '@/modules/closet/ClosetHome'
import { WellnessLayout } from '@/modules/wellness/WellnessLayout'
import { Rezepte } from '@/modules/wellness/Rezepte'
import { Workouts } from '@/modules/wellness/Workouts'
import { Einkauf } from '@/modules/wellness/Einkauf'
import { MoneyHome } from '@/modules/money/MoneyHome'
import { ResetHome } from '@/modules/reset/ResetHome'
import { DiaryHome } from '@/modules/diary/DiaryHome'

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Today /> },
      { path: 'closet', element: <ClosetHome /> },
      {
        path: 'wellness',
        element: <WellnessLayout />,
        children: [
          { index: true, element: <Navigate to="/wellness/rezepte" replace /> },
          { path: 'rezepte', element: <Rezepte /> },
          { path: 'workouts', element: <Workouts /> },
          { path: 'einkauf', element: <Einkauf /> },
        ],
      },
      { path: 'money', element: <MoneyHome /> },
      { path: 'reset', element: <ResetHome /> },
      { path: 'diary', element: <DiaryHome /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

export const router = createHashRouter(routes)
