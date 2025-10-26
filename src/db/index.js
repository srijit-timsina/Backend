import mongoose from "mongoose";



export const connection = async () => {
    try {
        const connectionInstance = await mongoose.connect(process.env.MYDB);
        console.log(`\n MongoDB connected !! DB HOST : ${connectionInstance.connection.host}`)
    } catch (error) {
        console.log("MongoDB COnnection ERROR:::: ",error);
    }
}