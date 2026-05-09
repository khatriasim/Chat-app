import mongoose from "mongoose"


const MessageSchema = new mongoose.Schema({
senderId:{
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
    
},

conversationId:{
    type: mongoose.Schema.ObjectId,
    ref: 'Conversation',
    required: true
},
content:{
    type: String,
    required: true
},
},
{
  timestamps: true
}
)
export default mongoose.models.Message || mongoose.model('Message', MessageSchema);