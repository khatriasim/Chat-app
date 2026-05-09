import User from "@/models/User";
import connectDB from "@/lib/mongodb";
import mongoose from "mongoose";
import Message from "@/models/Message";
import Conversation from "@/models/Conversation";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    await connectDB();
    
    // Step 1: Get/Create users
    const myUser = await User.findOne({ email: "asim11@gmail.com" });
    const friend = await User.findOne({ email: "hari@gmail.com" });
    // ... create friend if doesn't exist ...
    
    // Step 2: Create conversation
    const conversation = await Conversation.create({
      participants: [myUser._id, friend._id],
      lastMessage: "Hey! How are you?",
      lastMessageTime: new Date()
    });
    
    // Step 3: CREATE MESSAGES HERE ← THIS IS WHERE YOU SEND FROM!
    // Message 1: Friend sends to you
    await Message.create({
      senderId: friend._id,           // ← Friend is sender
      conversationId: conversation._id,
      content: "Hey! How are you?"    // ← Message content
    });
    
    // Message 2: You reply
    await Message.create({
      senderId: myUser._id,            // ← You are sender
      conversationId: conversation._id,
      content: "I'm good! How about you?"
    });
    
    // Message 3: Friend replies
    await Message.create({
      senderId: friend._id,
      conversationId: conversation._id,
      content: "Doing great! Want to hang out?"
    });

     await Message.create({
      senderId: friend._id,
      conversationId: conversation._id,
      content: "ok i will be there"
    });
    
    return NextResponse.json({ 
      message: "Test data created!",
      conversation,
      messagesCreated: 3
    });
    
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}