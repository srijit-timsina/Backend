import {Router} from "express";
import { registerUser } from "../controller/user.controller.js";
import {upload} from "../middleware/multer.middleware.js"


export const router = Router(); //by importing express use can use express.Router()


router.post("/register",upload.fields([
    {
        name:"avatar",
        maxCount:1
    },
    {
        name:"coverImage",
        maxCount:1
    }

]),registerUser)