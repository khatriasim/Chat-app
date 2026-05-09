"use client";

import Chat from "@/components/Chat";
import Image from "next/image";
import { RedirectType, useRouter } from "next/navigation";
import { useState , useEffect} from "react";

export default function Home() {
  const [IsSidebarOpen, setIsSidebarOpen] = useState(false)
  const [userData, setuserData] = useState({})
  const [conversations, setconversations] = useState([])
  const [selectedChat, setselectedChat] = useState()
  const [searchTerm, setsearchTerm] = useState("")
  const [searchResult, setsearchResult] = useState([])
  const router = useRouter()

const handleLogout = () =>{
  localStorage.removeItem("user")
  router.push("/login")
}

useEffect(() => {
if (!searchTerm.trim()) {
  setsearchResult([])
  return
}

const searchUsers = async () => {
  try{
    const res = await fetch(`api/users/search?q=${searchTerm}`)
    const data = await res.json()

    const filteredUsers = data.users.filter(user => user._id !== userData.id)
    setsearchResult(filteredUsers)
  }catch(err){
    console.log("search failed");
    
  }
}

const timeout = setTimeout( searchUsers, 100)
return ()=> clearTimeout(timeout) 
}, [searchTerm])


useEffect(() => {
 let user =  localStorage.getItem("user")
  if(user){
    const parsedata = JSON.parse(user)
    setuserData(parsedata)
    console.log(parsedata)
  }

}, [])

useEffect(() => {
const fetchConversation = async () =>{

  if (!userData.id) return

  let res = await fetch(`api/conversation?userId=${userData.id}`)
  const data = await res.json()
  setconversations(data.conversations)
  
}

fetchConversation()
}, [userData.id])

  return (
    <>
      <div className="main flex min-h-0 h-screen bg-slate-900 p-6 gap-4 relative">
        <div className={` left border border-slate-700 rounded-2xl w-80  bg-slate-800 flex flex-col 
        fixed lg:static z-40 transition-transform duration-300 ease-in-out
        ${IsSidebarOpen ? "translate-x-0 top-6 left-6 bottom-6 h-[calc(100vh-3rem)]" : "-translate-x-full top-0 left-0 h-screen"
          }
        lg:translate-x-0 lg:w-80 lg:h-auto lg:top-0 lg:left-0 lg:bottom-auto
        `}>
          <div className="profile  flex items-center gap-3 p-4 border-b border-slate-700">
             <div className="w-12 h-12 rounded-full bg-slate-600 flex items-center justify-center text-white font-bold">
          {userData.username ? userData.username[0].toUpperCase() : "?"}
        </div>
            <div>
              <p className="text-white font-semibold">{userData.username || "Guest"}</p>
              <p className="text-slate-400 text-sm">{userData.status || "unknown"}</p>
            </div>
            <div className="ml-auto lg:hidden">
              <button onClick={() => setIsSidebarOpen(false)}>
                <img className="invert" src="cancel.svg" alt=""/>
              </button></div>
          </div>

          <div className="tabs flex gap-4 border-b border-slate-700">
            <button className="flex-1 py-3 text-cyan-400 border-b-2 ml-2 border-cyan-400">
              Chats
            </button>
<input onChange={(e) => setsearchTerm(e.target.value)} value={searchTerm} className="border rounded-2xl p-2 w-full m-2 ml-2 text-white" placeholder="Search..." type="text" />

          </div>
          {!userData.username ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
            <div className="text-cyan-400 text-5xl mb-4">💬</div>
            <p className="text-white font-semibold mb-2">No conversations yet</p>
            <p className="text-slate-400 text-sm mb-4">
              Start your chat by login in to the account</p>
            <button onClick={() => (router.push("/login"))} className="text-cyan-400 text-sm hover:underline  cursor-pointer">
              Login
            </button>
          </div>
      ) : searchTerm.trim() ? (
        <div className="overflow-y-auto p-4">
          {searchResult.length === 0 ? (
            <p className="text-white">Searching...</p>
          ): (
            searchResult.map((user) => (
              <button key={user._id} onClick={async () => {
  try {
    const res = await fetch('/api/conversation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        participants: [userData.id, user._id]
      })
    });

    const data = await res.json();

    if(data.success){
      setselectedChat(data.conversation);
      setsearchTerm("");
      setsearchResult([]);

      const convRes = await fetch(`/api/conversation?userId=${userData.id}`);
      const convData = await convRes.json();
      setconversations(convData.conversations);
    }
  } catch(err) {
    console.log(err);
  }
}} className="w-full text-left hover:bg-slate-700 p-4 rounded-lg transition flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-slate-600 flex items-center justify-center text-white font-bold">
          {user.username[0].toUpperCase()}
        </div>
            <div className="flex-1">
              <h3 className="text-white font-medium">{user.username}</h3>
              <p className="text-sm text-slate-400">{user.email}</p>
            </div>
              </button>
            ))
          )}
        </div>
      )
      : conversations.length === 0 ? (
       <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
    <div className="text-cyan-400 text-5xl mb-4">💬</div>
    <p className="text-white font-semibold mb-2">No conversations yet</p>
    <p className="text-slate-400 text-sm">
      Say hello to someone or wait for messages!
    </p>
  </div>
      ):(
        <div className="overflow-y-auto">
    {conversations.map((conv) => {
      const otherUser = conv.participants.find(
        p => p._id !== userData.id
      )

      if(!otherUser) return null
      return(
      <button
        key={conv._id}
        onClick={() => {
          setselectedChat(conv);
          setIsSidebarOpen(false); 
        }}
        className={`w-full text-left hover:bg-slate-700 p-4 rounded-lg transition flex items-center gap-3 ${
          selectedChat?._id === conv._id ? "bg-slate-700" : ""
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-slate-600 flex items-center justify-center text-white font-bold">
          {otherUser.username[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-medium truncate">{otherUser.username}</h3>
          <p className="text-sm text-slate-400 truncate">
            {conv.lastMessage || "No messages yet"}
          </p>
        </div>
        {otherUser.status === "online" && <div className="w-3 h-3 rounded-full bg-green-500"></div>}
      </button>
    )
    })}
  </div>
      )}

{
  userData.username? (
<div className="ml-auto mt-auto p-4 mx-5 flex  cursor-pointer"  >
      <button className="flex gap-2"  onClick={handleLogout}>

<p className="text-white">LogOut</p>
        <img className="brightness-0 invert" src="logout.svg" alt="" />
      </button>
        </div>): null
}
</div>



        {IsSidebarOpen && (
          <div onClick={() => setIsSidebarOpen(false)} className="lg:hidden fixed inset-0 backdrop-blur-sm z-30"></div>
        )}

        <div className="right flex-1 border border-slate-700 rounded-2xl bg-slate-800 flex flex-col min-h-0 overflow-hidden">
           <div className="p-4 flex items-center gap-3 border-b border-slate-700">
    <button className="lg:hidden" onClick={() => setIsSidebarOpen(true)}>
      <img className="invert" src="menu.svg" alt="" />
    </button>
   
  </div>
<div className="flex-1 min-h-0">

{ selectedChat ? (<Chat chat={selectedChat} />) :(
  <div className="flex-1 flex flex-col items-center justify-center">
  
  <div className="text-cyan-400 text-6xl mb-4">💬</div>
            <p className="text-white text-xl font-semibold mb-2">
              Select a conversation
            </p>
            <p className="text-slate-400 text-sm m-6">
              Choose a chat from the sidebar to start chatting or continue a previous conversation
            </p>
          </div>
           )}
           </div>
        </div>
      </div>
    </>
  );
}