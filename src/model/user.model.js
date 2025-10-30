import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
const userSchema = new mongoose.Schema({
    username: {
        required: true,
        type: String,
        unique: true,
        lowercase: true,
        trim: true, //remove first and last spaces
        index: true //making field search able..
    },
    email: {
        required: true,
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    fullname: {
        required: true,
        type: String,
        trim: true,
        index: true
    },
    avatar: {
        type: String, //cloudinary url
        required: true
    },
    coverImage: {
        type: String,
    },
    watchHistroy: [
        {
            required: true,
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video"
        }
    ],
    password: {
        type: String,
        required: [true, "Password is required"]
    },
    refreshToken: {
        type: String
    }
}, { timestamps: true })

//pre isa Mongoose middleware (hook) — a special function that runs automatically before or after certain actions (like saving, updating, deleting a document).
    /*.pre("save", ...) means
👉 “Run this function before saving a user document to the database.” */


userSchema.pre("save", async function (next) { 
    if(!this.isModified("password")) return next()
        
    this.password = await bcrypt.hash(this.password,10) //10 salt roundes
    next()
});

//custom method .method helps to make custom method

userSchema.methods.isPasswordCorrect = async function (password){//in arrow function this keyword doesn't work
      return await bcrypt.compare(password, this.password) 
}
/* 
password → the plain text password user entered during login

this.password → the hashed password stored in MongoDB (from your earlier .pre("save") middleware)

bcrypt.compare() takes both and checks if they match — even though the database version is encrypted.
*/

userSchema.methods.generateAccessToken = function (){
   return jwt.sign(
        {
            _id:this._id,
            email:this.email,
            username:this.username,
            fullname:this.fullname
        },
          process.env.ACCESS_TOKEN_SECRET,
        {
          expiresIn : process.env.ACCESS_TOKEN_EXPIRY 
        }
    )
}
userSchema.methods.generateRefreshToken = function (){
    return jwt.sign(
        {
            _id:this._id
        },
          process.env.REFRESH_TOKEN_SECRET,
        {
          expiresIn : process.env.REFRESH_TOKEN_EXPIRY 
        }
    )
}
export const User = mongoose.model("User", userSchema);