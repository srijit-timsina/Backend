import 'dotenv/config.js';
import { connection } from './db/index.js'
import { app } from './app.js';



connection()
.then(()=>{
    app.on("error",(error)=>{
        console.log(`EXPRESS APP ERROR :::: `,error);
    })
    app.listen(process.env.PORT || 3000,()=>{
        console.log(`Server is running on port ${process.env.PORT}`)
    })
})
.catch((error)=>{
    console.log('mongoDB connection failed !!!',error);
    
})

















/*
import mongoose from "mongoose";
import 'dotenv/config.js';
import express from 'express';

const app = express();
(async()=>{
    try{
        await mongoose.connect(process.env.MYDB);
        console.log("DATABASE CONNECTED SUCCESSFULLY>>>>")
        app.on("error",(error)=>{
            console.log(error)
        })

        app.listen(process.env.PORT,()=>{
            console.log(`APP IS LISTEN ON PORT ${process.env.PORT}`)
        })
    }
    catch(error){
        console.log("Error::: ", error)
    }
})();
*/