import {Router} from "express";
import {randomUUID} from "node:crypto";
import {prisma} from "../lib.js";
import {AppError} from "../middleware/errors.js";
import {orderSchema} from "../schemas.js";
import {requireAuth,requireRole} from "../middleware/auth.js";
import {z} from "zod";
export const ordersRouter=Router();
function orderId(raw:string|string[]):number{const value=Array.isArray(raw)?raw[0]:raw;const id=Number(value);if(!value||!Number.isSafeInteger(id)||id<1)throw new AppError(400,"Order ID must be a positive integer.");return id;}
ordersRouter.use(requireAuth);
ordersRouter.get("/summary",async(req,res)=>{
 const completed=await prisma.customerOrder.aggregate({where:{userId:req.user!.id,status:"COMPLETED"},_sum:{total:true},_count:{_all:true}});
 res.json({totalSpent:Number(completed._sum.total??0),completedOrders:completed._count._all});
});
ordersRouter.get("/",async(req,res)=>{
 const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(50,Math.max(1,Number(req.query.limit)||10));
 const status=String(req.query.status??""),search=String(req.query.search??"").trim();
 const validStatus=z.enum(["PENDING","PREPARING","READY","COMPLETED","CANCELLED"]).safeParse(status);
 if(status&&!validStatus.success){res.status(400).json({error:"Invalid order status filter."});return;}
 const where={...(req.user!.role==="USER"?{userId:req.user!.id}:{}),...(status?{status:status as "PENDING"|"PREPARING"|"READY"|"COMPLETED"|"CANCELLED"}:{}),...(search?{OR:[{customerName:{contains:search}},{orderNumber:{contains:search}}]}:{})};
 const [data,total]=await Promise.all([prisma.customerOrder.findMany({where,include:{items:{include:{product:true}}},skip:(page-1)*limit,take:limit,orderBy:{createdAt:"desc"}}),prisma.customerOrder.count({where})]);
 res.json({data,pagination:{page,limit,total,totalPages:Math.ceil(total/limit)}});
});
ordersRouter.get("/:id",async(req,res)=>{
 const order=await prisma.customerOrder.findUnique({where:{id:orderId(req.params.id)},include:{items:{include:{product:true}}}});
 if(!order)throw new AppError(404,"Order not found.");
 if(req.user!.role!=="ADMIN"&&order.userId!==req.user!.id)throw new AppError(403,"You cannot view another customer's order.");
 res.json(order);
});
ordersRouter.post("/",async(req,res)=>{
 const parsed=orderSchema.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Validation failed.",details:parsed.error.flatten()});return;}
 const ids=[...new Set(parsed.data.items.map(i=>i.productId))],products=await prisma.product.findMany({where:{id:{in:ids},isAvailable:true}});
 if(products.length!==ids.length)throw new AppError(400,"One or more products are unavailable or do not exist.");
 const rows=parsed.data.items.map(i=>{const p=products.find(x=>x.id===i.productId)!;const unitPrice=Number(p.price);return {productId:i.productId,quantity:i.quantity,unitPrice,subtotal:unitPrice*i.quantity};});
 const total=rows.reduce((sum,r)=>sum+r.subtotal,0);
 const order=await prisma.customerOrder.create({data:{orderNumber:`BP-${Date.now()}-${randomUUID().slice(0,4).toUpperCase()}`,userId:req.user!.id,customerName:req.user!.name,customerNote:parsed.data.customerNote,total,items:{create:rows}},include:{items:{include:{product:true}}}});
 res.status(201).json(order);
});
ordersRouter.put("/:id",requireRole("ADMIN"),async(req,res)=>{
 const parsed=orderSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Validation failed.",details:parsed.error.flatten()});return;}
 const id=orderId(req.params.id);if(!await prisma.customerOrder.findUnique({where:{id}}))throw new AppError(404,"Order not found.");
 const ids=[...new Set(parsed.data.items.map(i=>i.productId))],products=await prisma.product.findMany({where:{id:{in:ids},isAvailable:true}});
 if(products.length!==ids.length)throw new AppError(400,"One or more products are unavailable or do not exist.");
 const rows=parsed.data.items.map(i=>{const p=products.find(x=>x.id===i.productId)!;const unitPrice=Number(p.price);return {productId:i.productId,quantity:i.quantity,unitPrice,subtotal:unitPrice*i.quantity};});
 const total=rows.reduce((sum,r)=>sum+r.subtotal,0);
 const updated=await prisma.$transaction(async tx=>{await tx.orderItem.deleteMany({where:{orderId:id}});return tx.customerOrder.update({where:{id},data:{customerName:parsed.data.customerName,customerNote:parsed.data.customerNote,total,items:{create:rows}},include:{items:{include:{product:true}}}});});
 res.json(updated);
});
ordersRouter.patch("/:id/status",requireRole("ADMIN"),async(req,res)=>{
 const schema=z.object({status:z.enum(["PENDING","PREPARING","READY","COMPLETED","CANCELLED"])});
 const parsed=schema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid order status."});return;}
 const id=orderId(req.params.id);if(!await prisma.customerOrder.findUnique({where:{id}}))throw new AppError(404,"Order not found.");
 res.json(await prisma.customerOrder.update({where:{id},data:{status:parsed.data.status},include:{items:true}}));
});
ordersRouter.delete("/:id",requireRole("ADMIN"),async(req,res)=>{const id=orderId(req.params.id);if(!await prisma.customerOrder.findUnique({where:{id}}))throw new AppError(404,"Order not found.");await prisma.customerOrder.delete({where:{id}});res.status(204).send();});
