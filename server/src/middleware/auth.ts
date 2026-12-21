import type {Request,Response,NextFunction} from "express";
import jwt from "jsonwebtoken";
import {AppError} from "./errors.js";
export type AuthUser={id:number;name:string;email:string;role:"ADMIN"|"USER"};
declare global { namespace Express { interface Request { user?:AuthUser } } }
export function requireAuth(req:Request,_res:Response,next:NextFunction){
  const header=req.headers.authorization;
  if(!header?.startsWith("Bearer ")) return next(new AppError(401,"Please sign in to continue."));
  try { const decoded=jwt.verify(header.slice(7),process.env.JWT_SECRET!) as AuthUser; req.user=decoded; next(); }
  catch { next(new AppError(401,"Your session is invalid or expired. Please sign in again.")); }
}
export function requireRole(...roles:Array<"ADMIN"|"USER">){
  return (req:Request,_res:Response,next:NextFunction)=> {
    if(!req.user) return next(new AppError(401,"Authentication required."));
    if(!roles.includes(req.user.role)) return next(new AppError(403,"You do not have permission to perform this action."));
    next();
  };
}
