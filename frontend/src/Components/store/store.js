import { configureStore } from "@reduxjs/toolkit";
import authenticationSlice from "../Features/authenticationSlice";
import blogSlice from "../Features/blogSlice";
import adminSlice from "../Features/adminSlice";


const store = configureStore({

    reducer:{
    authentication:authenticationSlice,
    blog:blogSlice,
    admin: adminSlice,
    
    }
})

export default store;