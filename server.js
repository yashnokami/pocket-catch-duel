const express=require("express");
const http=require("http");
const {Server}=require("socket.io");
const crypto=require("crypto");
const app=express();
app.use(express.static(__dirname));
app.get("/health",(_req,res)=>res.json({name:"Pocket Catch Duel",status:"online"}));
const server=http.createServer(app);
const io=new Server(server,{cors:{origin:process.env.ALLOWED_ORIGIN?process.env.ALLOWED_ORIGIN.split(","):"*"},transports:["websocket","polling"]});
const rooms=new Map(),MAX=8;
const makeCode=()=>crypto.randomBytes(3).toString("hex").toUpperCase();
const clean=s=>String(s||"Player").replace(/[<>]/g,"").trim().slice(0,16)||"Player";
function view(r){return {code:r.code,mode:r.mode,hostId:r.hostId,status:r.status,players:[...r.players.values()].map(p=>({...p}))}}
function send(r){io.to(r.code).emit("room_update",view(r))}
function leave(s){const id=s.data.room;if(!id)return;const r=rooms.get(id);s.leave(id);s.data.room=null;if(!r)return;r.players.delete(s.id);if(!r.players.size)rooms.delete(id);else{if(r.hostId===s.id)r.hostId=r.players.keys().next().value;send(r)}}
io.on("connection",s=>{
 s.on("create_room",({name,mode}={})=>{leave(s);if(!["royale","teams"].includes(mode))return s.emit("error_message",{message:"Invalid mode"});let id;do{id=makeCode()}while(rooms.has(id));const r={code:id,mode,hostId:s.id,status:"waiting",players:new Map()};r.players.set(s.id,{id:s.id,name:clean(name),ready:false,team:mode==="teams"?1:null});rooms.set(id,r);s.join(id);s.data.room=id;send(r)});
 s.on("join_room",({name,code}={})=>{leave(s);const r=rooms.get(String(code||"").toUpperCase());if(!r)return s.emit("error_message",{message:"Room not found"});if(r.status!=="waiting")return s.emit("error_message",{message:"Match already started"});if(r.players.size>=MAX)return s.emit("error_message",{message:"Room full"});const team=r.mode==="teams"?(r.players.size%2)+1:null;r.players.set(s.id,{id:s.id,name:clean(name),ready:false,team});s.join(r.code);s.data.room=r.code;send(r)});
 s.on("set_ready",({ready}={})=>{const r=rooms.get(s.data.room),p=r?.players.get(s.id);if(!p||r.status!=="waiting")return;p.ready=!!ready;send(r)});
 s.on("start_match",()=>{const r=rooms.get(s.data.room);if(!r||r.hostId!==s.id||r.status!=="waiting")return;if(r.players.size<2)return s.emit("error_message",{message:"Need at least 2 players"});if([...r.players.values()].some(p=>!p.ready&&p.id!==r.hostId))return s.emit("error_message",{message:"Wait until everyone is ready"});r.status="playing";io.to(r.code).emit("match_started",{code:r.code,mode:r.mode,players:view(r).players});send(r)});
 s.on("leave_room",()=>leave(s));s.on("disconnect",()=>leave(s));
});
const port=process.env.PORT||3000;server.listen(port,"0.0.0.0",()=>console.log("Pocket Catch Duel server listening on "+port));