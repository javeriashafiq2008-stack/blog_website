const express= require('express');
const appRouter = require('./Routes/UserRouter.cjs');
const cors = require('cors');
const BlogRouter=require("./Routes/BlogRouter.cjs");
const app=express()
app.use(express.json());

app.use(cors({origin:"*"}))
app.use("/uploads",express.static("uploads"))
app.use('/blogapp/users',appRouter);
app.use('/blogapp/blogs',BlogRouter)


module.exports= app;