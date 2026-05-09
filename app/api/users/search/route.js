import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import User from "@/models/User";
import { connection, NextResponse } from "next/server";

export async function GET(req) {
    try{
        await connectDB()

        const {searchParams } = new URL(req.url)
        const query = searchParams.get('q')
       
        const users = await User.find({
            $or:[
                {username: {$regex: query, $options: 'i'}},
                {email: {$regex: query, $options: 'i'}}
            ]
        }).select('username email')

        return NextResponse.json({ users })
    }catch(err){
        return NextResponse.json({error: err.message})
    }

}

