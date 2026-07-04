const jwt=require('jsonwebtoken');
const USER=require('../model/usermodel.cjs');

const Authentication=async(req,res,next)=>{
   try{
    const token=req.headers.authorization|| req.headers.Authorization;

    if(!token){
        return res.status(401).json({
            message:"Please Provide Token"
        })
    }
    
   let split_token = token.startsWith("Bearer ") ? token.split(" ")[1] : token;

   let verifytoken;

   try{
    verifytoken=jwt.verify(split_token, process.env.JWT_SECRET);


   }


   catch(error){
   return res.status(401).json({
    message:"Failed to verify Token",
    error:error.message
   })}

   

    let user = await USER.findByPk(verifytoken.id);
    if (!user) {
      return res.status(401).json({
        message: "User no longer exists"
      });
    }

   req.id=verifytoken.id;
   req.user = user;

   next() }

   catch(error){

    console.log("Error From Authentication Middleware",error)
    return res.status(500).json({
        message:"Internal Server Issue",
        error:error.message
    })
   }



}

module.exports=Authentication;