import {configureStore} from '@reduxjs/toolkit'
import AuthReducer from '../../features/auth/auth.slice.js'

export const reduxStore = configureStore({
    reducer:{
        auth: AuthReducer, 
    }
})