const authorization=(allowedRole)=>{
    return (req,res,next)=>{
       
        try{
         if(!req.user || !allowedRole.includes(req.user.role)) {
          return res.status(403).json({
            message:"Unauthorized Role Request "

          })
         }
      
         next()
        }
    
       catch(error){
         console.log("Error From Authorization Middleware");
        return res.status(500).json({
            message:"Internal Server Issue"
        })

       }
    }
}

module.exports=authorization;