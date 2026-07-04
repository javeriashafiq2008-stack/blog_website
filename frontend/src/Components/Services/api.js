import axios from "axios";

let API_BASE_URL="http://localhost:3000/blogapp"


const api=axios.create({
   baseURL:API_BASE_URL,
   headers:{
      "Content-type" :"application/json"
   }
  
})


// An interceptor is a function that runs before or after a request (action)


// Interceptor for sending Request

api.interceptors.request.use((config)=>{
   let token=localStorage.getItem("token");
   if(token){
      config.headers.Authorization =`Bearer ${token}`

      
   }
   return config;
})


// Interceptor for sending response

api.interceptors.response.use((response)=>{

    return response;

},

(error)=>{
   console.log("Error in api.js file",error)
   return Promise.reject(error)
   
}


)

export default api;