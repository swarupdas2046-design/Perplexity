import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router'

const ProtectedMainLayout = () => {

    const {user,loading} = useSelector(state => state.auth)
    // const {loading} = useSelector(state => state.a)

    console.log(user);
    
    if (loading) {
        return <h1 className='text-5xl text-taupe-100'>Loading.....</h1>
    }

    if (!user) {
        return <Navigate to="/"/>
    }
    

    return <Outlet/>
}

export default ProtectedMainLayout
