"use client"
import socket from '@/lib/socket'
import React, { useState, useEffect, useRef } from 'react'

const Chat = ({ chat }) => {
  const [messages, setmessages] = useState([])
  const [newMessage, setnewMessage] = useState("")
  const [userData, setuserData] = useState({})
  const messagesEndRef = useRef();

  useEffect(() => {
    const user = localStorage.getItem("user")
    if (user) {
      setuserData(JSON.parse(user))
    }
  }, [])

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Join conversation room
  useEffect(() => {
    if (!chat?._id) return;

    const joinRoom = () => {
      socket.emit("join_conversation", chat._id);
      console.log("🔵 Joined room:", chat._id);
    };

    if (socket.connected) joinRoom();

    socket.on("connect", joinRoom);

    return () => {
      socket.off("connect", joinRoom);
    };
  }, [chat._id]);

  // Fetch initial messages
  useEffect(() => {
    const fetchmessage = async () => {
      if (!chat?._id) return
      
      try {
        const res = await fetch(`/api/conversations/${chat._id}/messages`)
        const data = await res.json()
        setmessages(data.messages || [])
        console.log("📥 Loaded messages:", data.messages?.length)
      } catch (error) {
        console.error("Error fetching messages:", error)
      }
    }
    
    fetchmessage()
  }, [chat._id])

  // Listen for new messages from Socket.IO
  useEffect(() => {
    const handleNewMessage = (message) => {
      console.log("🔔 New message received via socket:", message);
      
      // Only add if not already in list (prevent duplicates)
      setmessages((prev) => {
        const exists = prev.some(m => m._id === message._id);
        if (exists) return prev;
        return [...prev, message];
      });
    };

    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
    };
  }, []);

  const otherUser = chat?.participants?.find(
    p => p._id !== userData.id
  ) || {};

  // ✅ FIXED: Send message
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !userData.id) return

    const tempMessage = {
      _id: Date.now().toString(), // Temporary ID
      senderId: { _id: userData.id, username: userData.username },
      content: newMessage.trim(),
      createdAt: new Date().toISOString(),
    };

    setmessages(prev => [...prev, tempMessage]);
    setnewMessage(""); // Clear input immediately

    try {
      const res = await fetch(`/api/conversations/${chat._id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          conversationId: chat._id,  // ✅ Add this
          senderId: userData.id,
          content: tempMessage.content
        })
      });

      if (!res.ok) {
        setmessages(prev => prev.filter(m => m._id !== tempMessage._id));
        return;
      }

      const data = await res.json();
      console.log("✅ Message sent:", data);

      if (data.success && data.message) {
        // Replace temp message with real one
        setmessages(prev => 
          prev.map(m => m._id === tempMessage._id ? data.message : m)
        );

        // Emit to Socket.IO
        socket.emit("send_message", {
          conversationId: chat._id,
          message: data.message,
        });
        console.log("📤 Emitted to socket:", data.message);
      }

    } catch (error) {
      console.error("Error sending message:", error);
      // Remove temp message on error
      setmessages(prev => prev.filter(m => m._id !== tempMessage._id));
    }
  }

  return (
    <div className="flex flex-col h-full max-h-full">
      
      <div className='flex gap-2 m-4 items-center border-b border-slate-700 pb-3'>
        <div className="rounded-full text-white flex items-center justify-center bg-slate-600 w-10 h-10">
          {otherUser.username?.[0]?.toUpperCase() || "?"}
        </div>
        <div>
          <p className='text-white text-lg font-semibold'>
            {otherUser?.username || "Loading..."}
          </p>
          <p className='text-xs text-slate-400'>
            {otherUser?.status === "online" ? "🟢 Online" : "⚫ Offline"}
          </p>
        </div>
      </div>

      <div className='flex-1 overflow-y-auto scrollbar-hide min-h-0 px-4 space-y-3'>
        {messages.length === 0 ? (
          <p className='text-slate-400 text-center mt-10'>No messages yet!</p>
        ) : (
          messages.map((msg) => {
            const isMymessage = msg.senderId?._id === userData.id;

            return (
              <div 
                key={msg._id} 
                className={`flex ${isMymessage ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[70%] min-w-0 ${isMymessage ? 'items-end' : 'items-start'} flex flex-col`}>
                  
                  {!isMymessage && (
                    <p className='text-xs text-slate-400 mb-1 ml-2'>
                      {msg.senderId?.username}
                    </p>
                  )}

                  <div className={`rounded-2xl px-4 py-2 break-words ${
                    isMymessage ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-white'
                  }`}>
                    <p className="break-words whitespace-pre-wrap overflow-wrap-anywhere">
                      {msg.content}
                    </p>
                  </div>

                  <p className='text-xs text-slate-500 mt-1 mx-2'>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef}></div>
      </div>

      <form 
        onSubmit={handleSubmit} 
        className="flex items-center gap-2 p-4 border-t border-slate-700"
      >
        <input
          value={newMessage}
          onChange={(e) => setnewMessage(e.target.value)}
          className="rounded-full flex-1 border-2 border-slate-600 px-4 py-2 text-white bg-slate-700 outline-none focus:ring-2 focus:ring-cyan-500"
          placeholder="Type a message..."
          type="text"
        />
        
        <button 
          type="submit" 
          className="flex-shrink-0 hover:scale-110 transition"
          disabled={!newMessage.trim()}
        >
          <img 
            width={40} 
            height={40} 
            className="brightness-0 invert cursor-pointer" 
            src="send.svg" 
            alt="Send" 
          />
        </button>
      </form>

    </div>
  )
}

export default Chat