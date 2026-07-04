import { configureStore } from "@reduxjs/toolkit";
import authenticationSlice from "../Features/authenticationSlice";
import blogSlice from "../Features/blogSlice";


const store = configureStore({

    reducer:{
    authentication:authenticationSlice,
    blog:blogSlice
    
    }
})

export default store;