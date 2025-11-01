import {asyncHandler} from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js";
import jwt  from "jsonwebtoken";
import {User} from "../model/user.model.js"
export const verifyJWT = asyncHandler(async(req,_,next)=>{
   try {
     const token = req.cookies?.accessToken  || req.header("Authorization")?.replace("Bearer ",""); // || for mobile app
     // ? means optional chaining which checks if cookies is present or not before accessing accessToken property
    
    //  console.log("🔑 Extracted Token:", token);
     if (!token) {
         throw new ApiError(401, "Unauthorized request");
     }
 
     const decodedToken = jwt.verify(token ,process.env.ACCESS_TOKEN_SECRET);
     // console.log("✅ Token decoded:", decodedToken);


     const user = await User.findById(decodedToken?._id).select(
         "-password -refreshToken"
     );
 
     if(!user){
        //  console.log("❌ User not found for token ID:", decodedToken?._id);
         throw new ApiError(401,"Invalid Access Token");
     }
     req.user = user; //attach user info to req object so that next middlewares or controllers can access it
     next();
   } catch (error) {
    throw new ApiError(401,error?.message || "Invalid Access Token");
   }

})