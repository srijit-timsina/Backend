import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js";
import {User} from "../model/user.model.js";
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";


export const registerUser = asyncHandler( async (req,res) =>{
    // Debug logs
    console.log("Request body:", req.body);
    console.log("Request files:", req.files);
    
    const {fullname,email,password,username} = req.body;
    console.log("Extracted data:", {fullname,email,password,username});

    if (fullname === "" || email === "" || password === "" || username === "" )
    {
        throw new ApiError(400,"All fields are required") 
    }

   const existedUser = await User.findOne({
        $or :[{username},{email}] // like this ||
    })

    if (existedUser){
        throw new ApiError(409, "User with email or username already exists")
    }
    const avatarLocalPath = req.files?.avatar[0]?.path;
    //const coverImageLocalPath = req.files?.coverImage[0]?.path; it cause error 
    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length>0) {
        coverImageLocalPath = req.files.coverImage[0].path;
    }

    if (!avatarLocalPath){
        throw new ApiError(400,"avatar file is required");
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath) //automatically return empty string when there is no path set
    

    if (!avatar) {
        throw new ApiError(400,"avatar file is required");
    }

    const user = await User.create({
        fullname,
        avatar: avatar.url,
        coverImage:coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
    "-password -refreshToken" //it means we didn't needed password and refreshToken, so '-' also used 😂
    )
    if (!createdUser) {
        throw new ApiError(500,"Something went wrong while registring the user")
    }
    return res.status(201).json(new ApiResponse(200, createdUser, "User registred successfully"))

});
