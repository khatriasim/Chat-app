import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import { NextResponse } from "next/server";
import User from "@/models/User";
import Message from "@/models/Message";

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')

    const conversations = await Conversation.find({
      participants: new mongoose.Types.ObjectId(userId),
    }).populate("participants", "username email status");

    return NextResponse.json({ conversations });
  } catch (error) {
    return NextResponse.json({ error: error.message });
  }
}


export async function POST(req) {

    try{
        await connectDB()

        const { participants } = await req.json()

        if (!participants || participants.length !== 2) {
            return NextResponse.json({
                success : false,
                error: 'need 2 user'
            }, {status: 400})      
        }
        const sortedParticipants = participants.sort()

        const existingConv = await Conversation.findOne({
            participants: { $all : sortedParticipants}
        }).populate('participants', 'username email status')

        if(existingConv){
            return NextResponse.json({
                success: true,
                Conversation: existingConv
            })
        }

        const newConv = await Conversation.create({
            participants: sortedParticipants,
            lastMessage: "",
            lastMessageTime: new Date()
        })

        await newConv.populate('participants', 'username email status')
        return NextResponse.json({
            success: true,
            conversation: newConv
        }, {status: 200})
    }catch(err){
        return NextResponse.json({
            success: false,
            error: err.message
        },{status: 500})
    }
    
}