import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom'
import ProtectedRoute from '@/components/ProtectedRoute'
import AccessRoute from '@/components/AccessRoute'
import Layout from '@/components/Layout'
import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import ModulesPage from '@/pages/ModulesPage'
import RolesPage from '@/pages/RolesPage'
import UserManagementPage from '@/pages/UserManagementPage'
import UsersPage from '@/pages/UsersPage'
import ModuleCategoriesPage from '@/pages/ModuleCategoriesPage'
import PersonsPage from '@/pages/PersonsPage'
import TestPage from '@/pages/TestPage'

// Layout wrapper for protected routes
function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <Layout>
        <Outlet />
      </Layout>
    </ProtectedRoute>
  )
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <ProtectedLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: 'dashboard',
        element: (
          <AccessRoute requiredCategory="DASHBOARD">
            <DashboardPage />
          </AccessRoute>
        ),
      },
      {
        path: 'dashboard/home',
        element: (
          <AccessRoute requiredCategory="DASHBOARD">
            <DashboardPage />
          </AccessRoute>
        ),
      },
      {
        path: 'user-management',
        element: (
          <AccessRoute requiredCategory="USER_MANAGEMENT">
            <UserManagementPage />
          </AccessRoute>
        ),
      },
      {
        path: 'user-management/users',
        element: (
          <AccessRoute requiredCategory="USER_MANAGEMENT">
            <UsersPage />
          </AccessRoute>
        ),
      },
      {
        path: 'user-management/roles',
        element: (
          <AccessRoute requiredCategory="USER_MANAGEMENT">
            <RolesPage />
          </AccessRoute>
        ),
      },
      {
        path: 'user-management/modules',
        element: (
          <AccessRoute requiredCategory="USER_MANAGEMENT">
            <ModulesPage />
          </AccessRoute>
        ),
      },
      {
        path: 'user-management/module-categories',
        element: (
          <AccessRoute requiredCategory="USER_MANAGEMENT">
            <ModuleCategoriesPage />
          </AccessRoute>
        ),
      },
      { path: 'users', element: <Navigate to="/user-management/users" replace /> },
      {
        path: 'person-management/persons',
        element: (
          <AccessRoute requiredCategory="PERSON_MANAGEMENT">
            <PersonsPage />
          </AccessRoute>
        ),
      },
      {
        path: 'test-1',
        element: (
          <AccessRoute requiredModule="TEST">
            <TestPage />
          </AccessRoute>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
])

export default function App() {
  return <RouterProvider router={router} />
}


