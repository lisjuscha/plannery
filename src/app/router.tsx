import { createHashRouter, Navigate, type RouteObject } from 'react-router-dom'
import { Layout } from './Layout'
import { Settings } from './Settings'
import { Today } from '@/modules/planner/Today'
import { ClosetHome } from '@/modules/closet/ClosetHome'
import { ContentHome } from '@/modules/content/ContentHome'
import { WellnessHome } from '@/modules/wellness/WellnessHome'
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
      { path: 'content', element: <ContentHome /> },
      { path: 'wellness', element: <Navigate to="/wellness/rezepte" replace /> },
      { path: 'wellness/rezepte', element: <WellnessHome /> },
      { path: 'money', element: <MoneyHome /> },
      { path: 'reset', element: <ResetHome /> },
      { path: 'diary', element: <DiaryHome /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

export const router = createHashRouter(routes)
