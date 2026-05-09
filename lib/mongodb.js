import mongoose, { mongo } from "mongoose";

const connectDB = async () =>{
    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI)
            console.log("mongo connected successfully")
        }
    }catch(error) {
        console.log(error)
    
    }
}

export default connectDB