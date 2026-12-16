const express = require("express");
const crypto = require("node:crypto");
const scrypt = require("node:util").promisify(crypto.scrypt);
const mongoose = require("mongoose");
const User = require("../models/User");
const router = express.Router();
const Session = mongoose.model("Session", new mongoose.Schema({
  digest: {type:String, unique:true, required:true},
  user: {type:mongoose.Schema.Types.ObjectId, ref:"User", required:true},
  expiresAt: {type:Date, expires:0, required:true}
}));
const lifetime = 8*60*60*1000;
const cookie = {httpOnly:true, sameSite:"lax", path:"/", secure:process.env.NODE_ENV==="production"};
const digest = token => crypto.createHash("sha256").update(token).digest("hex");
const derive = (password,salt) => scrypt(password,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024});
const profile = user => ({name:user.name,email:user.email,role:user.role});
const clean = value => typeof value === "string" ? value.trim() : "";
const wrap = action => (req,res,next) => Promise.resolve(action(req,res,next)).catch(next);

const load = wrap(async (req,res,next) => {
  res.set("Cache-Control","no-store");
  if (!["GET","HEAD","OPTIONS"].includes(req.method) && req.headers.origin &&
      req.headers.origin !== req.protocol + "://" + req.get("host")) {
    return res.status(403).json({error:"Invalid request origin"});
  }
  const token = req.headers.cookie?.match(/(?:^|;\s*)hbSession=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (token) {
    req.sessionDigest = digest(token);
    const session = await Session.findOne({digest:req.sessionDigest,expiresAt:{$gt:new Date()}}).populate("user");
    req.user = session?.user;
  }
  next();
});
function signedIn(req,res,next) {
  if (!req.user) return res.status(401).json({error:"Please sign in first."});
  next();
}
function admin(req,res,next) {
  signedIn(req,res,() => req.user.role === "admin" ? next() :
    res.status(403).json({error:"Administrator access required."}));
}
router.get("/me",(req,res)=>res.json({user:req.user ? profile(req.user) : null}));
router.post("/register",wrap(async(req,res)=>{
  const {name,email,phone,password} = req.body || {};
  if (typeof password !== "string" || password.length < 8 || password.length > 128 ||
      !/[a-z]/i.test(password) || !/\d/.test(password))
    return res.status(400).json({error:"Use 8–128 characters with letters and numbers."});
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await derive(password,salt);
  try {
    const user = await User.create({name:clean(name),email:clean(email),phone:clean(phone),
      passwordHash:salt+"."+hash.toString("hex")});
    res.status(201).json({user:profile(user)});
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({error:"Email already registered. Please sign in."});
    if (err.name === "ValidationError") return res.status(400).json({error:"Check the name, email and phone number."});
    throw err;
  }
}));
router.post("/login",wrap(async(req,res)=>{
  const {email,password} = req.body || {};
  if (typeof password !== "string" || password.length > 128 || !clean(email))
    return res.status(400).json({error:"Enter your email and password."});
  const user = await User.findOne({email:clean(email).toLowerCase()}).select("+passwordHash");
  const [salt,hash] = user ? user.passwordHash.split(".") : ["missing",""];
  const actual = await derive(password,salt);
  if (!user || !crypto.timingSafeEqual(actual,Buffer.from(hash,"hex")))
    return res.status(401).json({error:"Incorrect email or password."});
  if (req.sessionDigest) await Session.deleteOne({digest:req.sessionDigest});
  const token = crypto.randomBytes(32).toString("hex");
  await Session.create({digest:digest(token),user:user._id,expiresAt:new Date(Date.now()+lifetime)});
  res.cookie("hbSession",token,{...cookie,maxAge:lifetime}).json({user:profile(user)});
}));
router.post("/logout",wrap(async(req,res)=>{
  if (req.sessionDigest) await Session.deleteOne({digest:req.sessionDigest});
  res.clearCookie("hbSession",cookie).sendStatus(204);
}));
module.exports = {router,load,admin,signedIn,init:()=>Promise.all([User.init(),Session.init()])};
