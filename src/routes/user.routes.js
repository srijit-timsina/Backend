import { Router } from "express";
import {
    avatarUpdate,
    changeCurrentPassword,
    currentUserProfile,
    getUserChannelProfile,
    getWatchHistory,
    loginUser,
    logoutUser,
    registerUser,
    updateAccount,
    updateCoverImage
} from "../controller/user.controller.js";
import { upload } from "../middleware/multer.middleware.js"
import { verifyJWT } from "../middleware/auth.middleware.js";
import { refreshAccessToken } from "../controller/user.controller.js"



export const router = Router(); //by importing express use can use express.Router()


router.post("/register", upload.fields([ //upload comes from multer middleware
    {
        name: "avatar",
        maxCount: 1
    },
    {
        name: "coverImage",
        maxCount: 1
    }

]), registerUser);

router.post("/login", loginUser);

//secured routes
router.post("/logout", verifyJWT, logoutUser);
router.post("/refresh-token", refreshAccessToken);
router.post("/change-password", verifyJWT, changeCurrentPassword);
router.get("/current-user", verifyJWT, currentUserProfile);
router.patch("update-account", verifyJWT, updateAccount);
router.patch("/avatar", verifyJWT, upload.single("avatar"), avatarUpdate);
router.patch("/cover-image", verifyJWT, upload.single("coverImage"), updateCoverImage);
router.get("/c/:username", verifyJWT, getUserChannelProfile);
router.get("/history", verifyJWT, getWatchHistory);