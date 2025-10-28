import express from "express";
import cors from 'cors';
import cookieParser from 'cookie-parser'


export const app = express();


app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials:true
})); //to allow cross-origin requests from specified origin with credentials like cookies
app.use(express.urlencoded({
    extended:true,
    limit:"16kb"
})); //to getting data from form submit or from url encoded data
app.use(express.static("public")) //to serve static files like images ,css ,js OR other files from public folder
app.use(express.json({limit:"16kb"})); //to parse json data from request body


//routes
import {router } from "./routes/user.routes.js";

//routes declarations

app.use("/api/v1/users",router)

app.use(cookieParser()); //to parse cookies from request headers