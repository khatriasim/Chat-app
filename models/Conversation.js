import mongoose from "mongoose";
import User from "./User";

const ConversationSchema = new mongoose.Schema({

    participants:[
        {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    lastMessage: {
        type: String,
        default: null
    },
    lastMessageTime:{
         type: Date,
        default: null
    }

},{
    timestamps: true
})

export default mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema);