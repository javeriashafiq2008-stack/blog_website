import { createAsyncThunk,createSlice } from '@reduxjs/toolkit';
import api from '../Services/api.js';


export const userRegister=createAsyncThunk('authentication/register',async (data,thunkApi)=>{
    try{
    const response=await api.post('/users/register',data);
     console.log("Response from User Register thunk",response)
     return response.data.data;
    }
    catch(error){
   console.log("Error in Register async thunk", error);
   const message = error.response?.data?.message || error.message || "Error in Register Async Thunk";
   return thunkApi.rejectWithValue(message)
    }
   
})
// Login Async Thunk 


export const userLogin=createAsyncThunk("authentication/login",async(credentials,thunkApi)=>{

    try{
    const response=await api.post("/users/login",credentials);
    console.log("Response From Login AsyncThunk",response);
    return response.data.data;
    }
    catch(error){
      console.log("Error From Login Asyncthunk",error);
      const message = error.response?.data?.message || error.message || "Error From Login Asyncthunk";
      return thunkApi.rejectWithValue(message)
    
    }
})

export const updateProfile = createAsyncThunk("authentication/updateProfile", async (data, thunkApi) => {
    try {
        const response = await api.put("/users/profile", data);
        return response.data.data;
    } catch (error) {
        const message = error.response?.data?.message || error.message || "Failed to update profile";
        return thunkApi.rejectWithValue(message);
    }
});

export const uploadProfileImage = createAsyncThunk("authentication/uploadProfileImage", async (formData, thunkApi) => {
    try {
        const response = await api.put("/users/uploads", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data.data || { profileImage: response.data.imageUrl };
    } catch (error) {
        const message = error.response?.data?.message || error.message || "Failed to upload image";
        return thunkApi.rejectWithValue(message);
    }
});



let initialState={

    loading:false,
    authentication:{
        user:null,
        token:localStorage.getItem("token") || null,
        error:null

    }
}


const authenticationSlice=createSlice({
    name:"authenticationSlice",
 initialState,
  reducers:{
        
        logout:(state)=>{
            localStorage.removeItem('token');
            state.authentication.token = null;
            state.authentication.user = null;
        },
        setUser:(state, action)=>{
            state.authentication.user = action.payload;
        }
  }

  ,
  extraReducers:(builder)=>{
    // Regiter cases

    builder.addCase(userRegister.pending,(state)=>{
      state.loading=true;
       state.authentication.error = null;
      

    })

    builder.addCase(userRegister.fulfilled,(state,action)=>{
        state.loading=false;

          state.authentication.error = null;
    })

    builder.addCase(userRegister.rejected,(state,action)=>{
         state.loading=false;
         state.authentication.error=action.payload;
    })


    // Login Casses 

    builder.addCase(userLogin.pending,(state)=>{
    state.loading=true;
    state.authentication.error=null;
    })



    builder.addCase(userLogin.fulfilled,(state,action)=>{
            state.loading=false;
            state.authentication.user=action.payload.user;
            state.authentication.token=action.payload.token;
            console.log("Login Fulfilled Case",action.payload.token)
            localStorage.setItem("token",action.payload.token)

    })


    builder.addCase(userLogin.rejected,(state,action)=>{
        state.loading=false;
        state.authentication.error=action.payload;
    })

    builder.addCase(updateProfile.pending, (state) => {
        state.loading = true;
    });
    builder.addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.authentication.user = action.payload;
    });
    builder.addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.authentication.error = action.payload;
    });

    builder.addCase(uploadProfileImage.pending, (state) => {
        state.loading = true;
    });
    builder.addCase(uploadProfileImage.fulfilled, (state, action) => {
        state.loading = false;
        state.authentication.user = action.payload;
    });
    builder.addCase(uploadProfileImage.rejected, (state, action) => {
        state.loading = false;
        state.authentication.error = action.payload;
    });
  }
})

export const {logout, setUser} = authenticationSlice.actions;
export default authenticationSlice.reducer;