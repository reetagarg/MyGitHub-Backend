const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const http = require("http");
const { Server } = require("socket.io");
const mainRouter = require("./routes/main.router.js"); 
const userRouter = require("./routes/user.router.js"); 



const yargs = require("yargs");
const { hideBin } = require("yargs/helpers");

const { initRepo } = require("./controllers/init.js");
const { addRepo } = require("./controllers/add.js");
const { commitRepo } = require("./controllers/commit.js");
const { pushRepo } = require("./controllers/push.js");
const { pullRepo } = require("./controllers/pull.js");
const { revertRepo } = require("./controllers/revert.js");



dotenv.config();

yargs(hideBin (process.argv))
 .command("start", "start a new server",{},startServer)
 .command("init", "Initialise a new repository",{},initRepo)
 .command("add <file>", "Add a file to repository",(yargs)=>{
    yargs.positional("file",{
        describe: "File to add the staging area",
        type: "string",
    });
 },(argv)=>{
   addRepo(argv.file);
 })
 .command("commit <message>", "Commit the staged files",(yargs)=>{
    yargs.positional("message",{
        describe: "Commit Message",
        type: "string",
    });
 },(argv)=>{
   commitRepo(argv.message);
 } )
 .command("push", "push commit to S3", {} ,pushRepo)
 .command("pull", "pull commit to S3", {} ,pullRepo)
 .command("revert <commitId>", "Revert to spacific Commit",(yargs)=>{
    yargs.positional("commitId",{
        describe: "Commit Id to revert to ",
        type: "string",
    });
 },(argv)=>{
   revertRepo(argv.commitId)
 } )
 .demandCommand(1,"you need at least one command")
 .help().argv;

function startServer(){
   console.log("server getting started");
   const app =express();
   const port = process.env.PORT || 3000;

   app.use(bodyParser.json());
   app.use(express.json());

   const mongoURI = process.env.MONGODB_URL;

   mongoose
     .connect(mongoURI)
     .then(()=> console.log("mongoDB connected!"))
     .catch(()=> console.error("unable to connect: ", err));
   
   app.use(cors({origin: "*"}));
   
   app.use("/",mainRouter);

   let user = "test";
   const httpServer = http.createServer(app);
   const io = new Server(httpServer, {
      cors:{
         origin: "*",
         methods: ["GET","POST"]
      },
   });

   io.on("connection" , (socket)=>{
      socket.on("joinRoom" , (userID)=>{
         user = userID;
         console.log("====");
         console.log(user);
         console.log("====");
         socket.join(userID);

      });
   });

   const db = mongoose.connection;

   db.once("open" , async()=>{
      console.log("CRUD operstions called");

   });

   httpServer.listen(port,()=>{
      console.log(`server is running on port 3000`);

   });

} 


