import {Router} from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {z} from "zod";
import {prisma} from "../lib.js";
import {AppError} from "../middleware/errors.js";
import {requireAuth} from "../middleware/auth.js";
export const authRouter=Router();
const credentials=z.object({email:z.string().email().max(191),password:z.string().min(8).max(100)});
function tokenFor(user:{id:number;name:string;email:string;role:"ADMIN"|"USER"}) {
 return jwt.sign(user,process.env.JWT_SECRET!,{expiresIn:"12h"});
}
authRouter.post("/register",async(req,res)=>{
 const schema=z.object({name:z.string().trim().min(2).max(100),email:z.string().email().max(191),password:z.string().min(8).max(100)});
 const parsed=schema.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Enter a name, valid email, and password with at least 8 characters."});return;}
 const email=parsed.data.email.toLowerCase();
 if(await prisma.user.findUnique({where:{email}})) throw new AppError(409,"An account with this email already exists.");
 const user=await prisma.user.create({data:{name:parsed.data.name,email,passwordHash:await bcrypt.hash(parsed.data.password,12),role:"USER"},select:{id:true,name:true,email:true,role:true}});
 const token=tokenFor(user);res.status(201).json({token,user});
});
authRouter.post("/login",async(req,res)=>{
 const parsed=credentials.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Enter a valid email and password."});return;}
 const user=await prisma.user.findUnique({where:{email:parsed.data.email.toLowerCase()}});
 if(!user||!await bcrypt.compare(parsed.data.password,user.passwordHash)) throw new AppError(401,"Incorrect email or password.");
 const safe={id:user.id,name:user.name,email:user.email,role:user.role};res.json({token:tokenFor(safe),user:safe});
});
authRouter.get("/me",requireAuth,async(req,res)=>res.json(req.user));
