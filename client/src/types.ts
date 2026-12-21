export type Product={id:number;name:string;description:string|null;category:string;size:string;price:string|number;imageUrl:string|null;isAvailable:boolean};
export type OrderItem={id:number;productId:number;quantity:number;unitPrice:string|number;subtotal:string|number;product:Product};
export type Order={id:number;orderNumber:string;customerName:string;customerNote:string|null;status:"PENDING"|"PREPARING"|"READY"|"COMPLETED"|"CANCELLED";total:string|number;createdAt:string;items:OrderItem[]};
export type PageResult<T>={data:T[];pagination:{page:number;limit:number;total:number;totalPages:number}};
