import "dotenv/config";
import {PrismaClient} from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma=new PrismaClient();
async function main(){
 const adminEmail=(process.env.ADMIN_EMAIL??"admin@brewpoint.local").toLowerCase();
 const adminPassword=process.env.ADMIN_PASSWORD??"BrewpointAdmin123!";
 const passwordHash=await bcrypt.hash(adminPassword,12);
 await prisma.user.upsert({where:{email:adminEmail},update:{name:"Brewpoint Administrator",passwordHash,role:"ADMIN"},create:{name:"Brewpoint Administrator",email:adminEmail,passwordHash,role:"ADMIN"}});
 const products=[
  {name:"Caramel Macchiato",description:"Espresso, milk and caramel.",category:"Hot Coffee",size:"Regular",price:145},
  {name:"Iced Spanish Latte",description:"Chilled espresso with sweet creamy milk.",category:"Iced Coffee",size:"Large",price:155},
  {name:"Cold Brew",description:"Slow-steeped coffee served chilled.",category:"Iced Coffee",size:"Large",price:145},
  {name:"Matcha Latte",description:"Japanese green tea with milk.",category:"Non-Coffee",size:"Regular",price:150}
 ];
 for(const product of products) await prisma.product.upsert({where:{id:products.indexOf(product)+1},update:{},create:product});
 console.log(`Seeded products and admin account: ${adminEmail}`);
}
main().catch((error:unknown)=>{console.error(error);process.exit(1)}).finally(async()=>prisma.$disconnect());
