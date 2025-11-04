import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../model/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
import mongoose from "mongoose";
const generateAccessTokenAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken(); //user. used because generateAccessToken is custom method of userSchema
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false }); // to avoid running all validators again

        return { accessToken, refreshToken }

    } catch (error) {
        console.error("Error generating tokens:", error);
        throw new ApiError(500, "Something Went Wrong While Generating Token")

    }
}

export const registerUser = asyncHandler(async (req, res) => {
    // Debug logs
    // console.log("Request body:", req.body);
    // console.log("Request files:", req.files);


    //todos
    // get user details from frontend
    // validation - not empty
    // check if user already exists: username, email
    // check for images, check for avatar
    // upload them to cloudinary, avatar
    // create user object - create entry in db
    // remove password and refresh token field from response
    // check for user creation
    // return res

    const { fullname, email, password, username } = req.body;
    console.log("Extracted data:", { fullname, email, password, username });

    if (fullname === "" || email === "" || password === "" || username === "") {
        throw new ApiError(400, "All fields are required")
    }

    const existedUser = await User.findOne({
        $or: [{ username }, { email }] // like this ||
    })

    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists")
    }
    const avatarLocalPath = req.files?.avatar[0]?.path;
    //const coverImageLocalPath = req.files?.coverImage[0]?.path; it cause error 
    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path;
    }

    if (!avatarLocalPath) {
        throw new ApiError(400, "avatar file is required");
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath) //automatically return empty string when there is no path set


    if (!avatar) {
        throw new ApiError(400, "avatar file is required");
    }

    const user = await User.create({
        fullname,
        avatar: avatar.url,//cloudinary return url property
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase() //to avoid case sensitivity issues
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken" //it means we didn't needed password and refreshToken, so '-' also used 😂
    )
    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registring the user")
    }
    return res.status(201).json(new ApiResponse(200, createdUser, "User registred successfully"))

});



export const loginUser = asyncHandler(async (req, res) => {
    // req body -> data
    // username or email login
    // find user based on username or email
    //password check
    //access and refresh token
    //send cookie

    const { username, password, email } = req.body;
    console.log("Login data:", { username, email });

    if (!(username || email)) { //if both are not present
        throw new ApiError(400, "Username or Password is required!!")
    }

    const user = await User.findOne(
        {
            $or: [{ username, email }]
        }
    )

    if (!user) {
        throw new ApiError(404, "User doesn't exist");
    }

    const isPasswordValide = await user.isPasswordCorrect(password);//user. used because isPasswordCorrect is custom method of userSchema

    if (!isPasswordValide) {
        throw new ApiError(401, "Invalide user credentials");
    }

    const { accessToken, refreshToken } = await generateAccessTokenAndRefreshToken(user._id)

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    const options = {
        httpOnly: true,
        secure: true, // By default cookies can be modified from frontend, by using httpOnly and secure true, cookies can be modified from server only
    }
    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200, {
                user: loggedInUser, accessToken, refreshToken
            },
                "User Logged In SuccessFully"
            )
        )
})


export const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, {
        $set:
        {
            refreshToken: undefined
        }
    },
        {
            new: true //true means updated document return garne.
        }
    )

     const options = {
         httpOnly: true,
        secure:true
    } // By default cookies can be modified from frontend, by using httpOnly and secure true, cookies can be modified from server only
    return res.status(200)
    .clearCookie("accessToken",options)
    .clearCookie("refreshToken",options)
    .json(new ApiResponse(200,{},"User Logout Successfully"))
})

export const refreshAccessToken = asyncHandler(async (req,res) => {
    const incommingRefreshToken = req.cookies.refreshToken || req.body.refreshToken // or paxi ko code mobile ko lagii
    if (!incommingRefreshToken)
    {
        throw new ApiError(401,"Unauthorized Request");
    }
    try {
        const decodedToken = jwt.verify(
            incommingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
    
       const user = await User.findById(decodedToken?._id);
        if (!user)
        {
            throw new ApiError(401,"Invalid Refresh Token");
        }
        if(incommingRefreshToken !== user?.refreshToken)
        {
            throw new ApiError(401,"Refresh Token is Expired")
        }
    
        const options ={
            httpOnly:true,
            secure:true
        }
    
        const {accessToken, newRefreshToken} = await generateAccessTokenAndRefreshToken(user._id); 
    
        return res
        .status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",newRefreshToken,options)
        .json(new ApiResponse(200,{
            accessToken,
            refreshToken:newRefreshToken
        },"Access token refreshed"))
    } catch (error) {
        throw new ApiError(401,error?.message || "Invalide Refresh Token")
    }
}) 


export const changeCurrentPassword = asyncHandler(async (req,res) => {
    const {oldPasswrod,newPassword} = req.body;

    const user = await User.findById(req.user?._id);

    const checkPassword = await user.isPasswordCorrect(oldPasswrod);

    if(!isPasswordCorrect){
        throw new ApiError(400,"Invalide old pasword");
    }

    user.password = newPassword;

    await user.save({validateBeforeSave:false})

    return res
    .status(200)
    .json(new ApiResponse(200,"Password Changed Successfully"))
});

export const currentUserProfile = asyncHandler(async (req,res) => {
    return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current User Fetch Successfully"))
});

export const updateAccount = asyncHandler(async (req,res) => {
   const {fullname, email} = req.body;
   
   if(!fullname || !email)
   {
    throw new ApiError(400,"All field required");
   }

   const user = await User.findByIdAndUpdate(req.user?._id,
    {
        $set:{
            fullname,
            email
        }
    },
    {
        new:true //it return information after update
    }
   ).select("-password");

   return res
   .status(200)
   .json(new ApiResponse(200, user, "Data updated successfully"));
});

export const avatarUpdate = asyncHandler(async (req,res) => {
   const avatarLocalPath = req.file?.path;

   if(!avatarLocalPath)
   {
    throw new ApiError(400,"Avatar file is missing");
   }

   const avatar = await uploadOnCloudinary(avatarLocalPath);
   if(!avatar.url){
    throw new ApiError(400,"Error while uploading avatar");
   }

   const user = await User.findByIdAndUpdate(req.user._id,
    {
        $set:{
            avatar:avatar.url
        }
    },
    {
        new:true
    }
   ).select("-password");

   
   return res
   .status(200)
   .json(new ApiResponse(200,user,"Updated Successfully"))

});

export const updateCoverImage = asyncHandler(async (req,res) => {
    const coverImageLocalPath = req.file.path;

    if(!coverImageLocalPath){
        throw new ApiError(400,"Coverimage file is missing");
    }

    const coverImage= await uploadOnCloudinary(coverImageLocalPath);

    const user = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                coverImage:coverImage.url
            }
        },{new:true}
    ).select("-password");

    return res
    .status(200)
    .json(new ApiResponse(200,user,"Updated successfully"));
});

export const getUserChannelProfile = asyncHandler(async (req,res) => {
    const {username} = req.params;

    if(!username?.trim()){
        throw new ApiError(400,"username is missing");
    }
//pipeline
   const channel= await User.aggregate([
        {
            $match:{
                username:username?.toLowerCase() // it finds username from User-->users collection
            }
        },
        {
            $lookup:{// it brings data from another collection
                from:"subscriptions",  //Subscription--->subscriptions because in mongoDB database model changes into plural form
                localField:"_id",
                foreignField:"channel",
                as:"subscribers"
            }
        },
        {
            $lookup:{
                from:"subscriptions",
                localField:"_id",
                foreignField:"subscriber",
                as:"subscribedTO"
            }
        },
        {
            $addFields:{ // to add new fields in users collection
                subscribersCount:{ 
                    $size:"$subscribers"
                },
                channelsSubscribedTOCount:{
                    $size:"$subscribedTO"
                },
                isSubscribed:{
                    $cond:{ //conditional statement
                        if: {$in: [req.user?._id, "$subscribers.subscriber"]},// $in checks if first value is present in array or not. Here we are checking if current logged in user id is present in subscribers array or not..//$in check present or not
                        then:true,
                        else:false
                    }
                }
            }
        },
        {
            $project:{ // $project is used to include or exclude fields from the result set. Below field are included
                fullname:1,
                username:1,
                subscribersCount:1,
                channelsSubscribedTOCount:1,
                isSubscribed:1,
                avatar:1,
                coverImage:1,
                email:1
            }
        }
    ])

    if (!channel?.length){
        throw new ApiError(404,"Channel doesnot exists");
    }

    return res
    .status(200)
    .json(new ApiResponse(200, channel[0],"User channel fetched successfully"));
});

export const getWatchHistory = asyncHandler(async (req,res) => {
    const user = await User.aggregate([
        {
            $match:{
                _id: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup:{
                from:"videos",
                localField:"watchHistroy",
                foreignField:"_id",
                as:"watchHistory",
                pipeline:[
                    {//nested pipeline
                        $lookup:{
                            from:"users",
                            localField:"owner",
                            foreignField:"_id",
                            as:"owner",
                            pipeline:[
                                {
                                    $project:{
                                        fullname:1,
                                        username:1,
                                        avatar:1
                                    }
                                },
                                {
                                    $addFields:{
                                        owner:{
                                            $first:"$owner" //first value of an array
                                        }
                                    }
                                }
                            ]
                        }
                    }
                ]
            }
        }
    ]);

    return res
    .status(200)
    .json(
        new ApiResponse(200,user[0].watchHistory,"Watch history fetched successfully")
    )
})