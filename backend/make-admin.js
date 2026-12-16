require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const connect = require("./config/db");
async function promote() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw Error("Usage: npm run admin -- email@example.com");
  await connect();
  const result = await User.updateOne({email},{$set:{role:"admin"}});
  if (!result.matchedCount) throw Error("Register that email in the application first.");
  console.log("Admin access enabled. Refresh the website.");
}
promote().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>mongoose.disconnect());
