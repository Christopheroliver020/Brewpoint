import {Router} from "express";
import {prisma} from "../lib.js";
import {AppError} from "../middleware/errors.js";
import {productSchema} from "../schemas.js";
import {requireAuth,requireRole} from "../middleware/auth.js";
import {isUploadedImageUrl,removeUploadedImage,saveImageData} from "../imageStorage.js";
import {z} from "zod";
export const productsRouter=Router();
function productId(raw:string|string[]):number{const value=Array.isArray(raw)?raw[0]:raw;const id=Number(value);if(!value||!Number.isSafeInteger(id)||id<1)throw new AppError(400,"Product ID must be a positive integer.");return id;}
const productInput=z.object({imageData:z.string().optional()}).passthrough();
function parseProduct(body:unknown){const input=productInput.safeParse(body);if(!input.success)return {error:input.error};const {imageData,...product}=input.data;const parsed=productSchema.safeParse(product);if(!parsed.success)return {error:parsed.error};return {data:parsed.data,imageData};}
productsRouter.get("/",async(req,res)=>{
 const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(50,Math.max(1,Number(req.query.limit)||10));
 const search=String(req.query.search??"").trim(),category=String(req.query.category??"").trim();
 const where={...(search?{name:{contains:search}}:{}),...(category?{category}:{}),...(req.query.available!==undefined?{isAvailable:req.query.available==="true"}:{})};
 const [data,total]=await Promise.all([prisma.product.findMany({where,skip:(page-1)*limit,take:limit,orderBy:{createdAt:"desc"}}),prisma.product.count({where})]);
 res.json({data,pagination:{page,limit,total,totalPages:Math.ceil(total/limit)}});
});
productsRouter.get("/:id",async(req,res)=>{const item=await prisma.product.findUnique({where:{id:productId(req.params.id)}});if(!item)throw new AppError(404,"Product not found.");res.json(item);});
productsRouter.post("/",requireAuth,requireRole("ADMIN"),async(req,res)=>{const parsed=parseProduct(req.body);if(parsed.error){res.status(400).json({error:"Validation failed.",details:parsed.error.flatten()});return;}let imageUrl=parsed.data.imageUrl||null;if(parsed.imageData){try{imageUrl=await saveImageData(parsed.imageData);}catch(error){res.status(400).json({error:(error as Error).message});return;}}const item=await prisma.product.create({data:{...parsed.data,imageUrl}});res.status(201).json(item);});
productsRouter.put("/:id",requireAuth,requireRole("ADMIN"),async(req,res)=>{const id=productId(req.params.id),parsed=parseProduct(req.body);if(parsed.error){res.status(400).json({error:"Validation failed.",details:parsed.error.flatten()});return;}const previous=await prisma.product.findUnique({where:{id}});if(!previous)throw new AppError(404,"Product not found.");let imageUrl=parsed.data.imageUrl||null;if(parsed.imageData){try{imageUrl=await saveImageData(parsed.imageData);}catch(error){res.status(400).json({error:(error as Error).message});return;}}const updated=await prisma.product.update({where:{id},data:{...parsed.data,imageUrl}});if(previous.imageUrl!==imageUrl&&isUploadedImageUrl(previous.imageUrl??""))await removeUploadedImage(previous.imageUrl);res.json(updated);});
productsRouter.delete("/:id",requireAuth,requireRole("ADMIN"),async(req,res)=>{const id=productId(req.params.id);if(!await prisma.product.findUnique({where:{id}}))throw new AppError(404,"Product not found.");try{await prisma.product.delete({where:{id}});}catch{throw new AppError(400,"Product is used by an existing order and cannot be deleted.");}res.status(204).send();});
