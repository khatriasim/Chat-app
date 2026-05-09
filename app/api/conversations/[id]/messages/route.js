import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Message from "@/models/Message";
import Conversation from "@/models/Conversation";
import { cookies, headers } from "next/headers";
import jwt from "jsonwebtoken";

export async function GET(req, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    const conversationId = id;

    const messages = await Message.find({
      conversationId,
    })
      .populate("senderId", "username")
      .sort({ createdAt: 1 });

    return NextResponse.json(
      {
        messages,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET messages error:", error);
    return NextResponse.json(
      {
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(req, { params }) {
  try {
    // const cookieStore = await cookies();
    // const token = cookieStore.get("token")?.value;
    // console.log(token);
    // if (!token) {
    //   return NextResponse.json(
    //     {
    //       success: false,
    //       message: "unauthorized access",
    //     },
    //     { status: 500 }
    //   );
    // }

    // const decode = jwt.verify(token, process.env.JWT_SECRET || "")
    //  if (!decode) {
    //   return NextResponse.json(
    //     {
    //       success: false,
    //       message: "unauthorized access",
    //     },
    //     { status: 500 }
    //   );
    // }
    await connectDB();

    const { id } = await params;
    const body = await req.json();
    const { senderId, content } = body;

    // Validate
    if (!senderId || !content || !content.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields",
        },
        { status: 400 }
      );
    }

    // Create message
    const message = await Message.create({
      senderId,
      conversationId: id,
      content: content.trim(),
    });

    // Populate sender info
    await message.populate("senderId", "username email");

    // Update conversation's last message
    await Conversation.findByIdAndUpdate(id, {
      lastMessage: content.trim(),
      lastMessageTime: new Date(),
    });

    console.log("✅ Message created:", message._id);

    // Return with success flag
    return NextResponse.json(
      {
        success: true,
        message,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST message error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}
