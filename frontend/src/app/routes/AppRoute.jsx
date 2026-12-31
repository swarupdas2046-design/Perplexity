import { lazy } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
const AuthenticationLayout = lazy(() => import('../layouts/AuthenticationLayout'))
const Login = lazy(() => import('../../features/auth/pages/Login'))
const Register = lazy(() => import('../../features/auth/pages/Register'))
const AppRoute = () => {

const allRoutes = createBrowserRouter([
    {
        path:"/",
        element:<AuthenticationLayout />,
        children:[
            {
                path:"",
                element:<Login />
            },
            {
                path:"register",
                element:<Register />
            }
        ]
    }
])

  return <RouterProvider router={allRoutes} /> 
}

export default AppRoute
