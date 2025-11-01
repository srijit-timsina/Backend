import {Router} from "express";
import { loginUser, logoutUser, registerUser } from "../controller/user.controller.js";
import {upload} from "../middleware/multer.middleware.js"
import { verifyJWT } from "../middleware/auth.middleware.js";
import {refreshAccessToken} from "../controller/user.controller.js"



export const router = Router(); //by importing express use can use express.Router()


router.post("/register",upload.fields([ //upload comes from multer middleware
    {
        name:"avatar",
        maxCount:1
    },
    {
        name:"coverImage",
        maxCount:1
    }

]),registerUser);

router.post("/login",loginUser);

//secured routes
router.post("/logout",verifyJWT,logoutUser)
router.post("/refresh-token",refreshAccessToken)