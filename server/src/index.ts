import "dotenv/config";
import express from "express";
import cors from "cors";
import {productsRouter} from "./routes/products.js";
import {ordersRouter} from "./routes/orders.js";
import {authRouter} from "./routes/auth.js";
import {requireAuth,requireRole} from "./middleware/auth.js";
import {notFound,errorHandler} from "./middleware/errors.js";
import {prisma} from "./lib.js";
import {uploadDir} from "./imageStorage.js";
if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32) throw new Error("JWT_SECRET must be set to a random value of at least 32 characters.");
const app=express();
app.use(cors({origin:true}));app.use(express.json({limit:"7mb"}));
app.use("/uploads",express.static(uploadDir,{fallthrough:false,maxAge:"1d"}));
app.get("/api/health",(_req,res)=>res.json({status:"ok",service:"Brewpoint API"}));
app.use("/api/auth",authRouter);app.use("/api/products",productsRouter);app.use("/api/orders",ordersRouter);
app.get("/api/dashboard",requireAuth,requireRole("ADMIN"),async(_req,res)=>{
 const [products,orders,pending,completed,revenue,recentOrders]=await Promise.all([
 prisma.product.count(),prisma.customerOrder.count(),prisma.customerOrder.count({where:{status:{in:["PENDING","PREPARING","READY"]}}}),
 prisma.customerOrder.count({where:{status:"COMPLETED"}}),prisma.customerOrder.aggregate({where:{status:"COMPLETED"},_sum:{total:true}}),
 prisma.customerOrder.findMany({take:5,orderBy:{createdAt:"desc"},include:{items:true,user:{select:{name:true,email:true}}}})
 ]);
 res.json({products,orders,pending,completed,revenue:Number(revenue._sum.total??0),recentOrders});
});
app.use(notFound);app.use(errorHandler);
const port=Number(process.env.PORT)||4000;app.listen(port,()=>console.log(`Brewpoint API running on http://localhost:${port}`));
