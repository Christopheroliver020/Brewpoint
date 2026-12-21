const BASE=import.meta.env.VITE_API_URL??"http://localhost:4000/api";
export function assetUrl(path:string){if(/^https?:\/\//i.test(path))return path;const base=new URL(BASE,window.location.origin);const proxyPrefix=BASE.startsWith("/")?BASE.replace(/\/api\/?$/,""):"";return `${base.origin}${proxyPrefix}${path.startsWith("/")?path:`/${path}`}`;}
let authToken:string|null=localStorage.getItem("brewpoint_token");
export function setAuthToken(token:string|null){authToken=token;}
export async function api<T>(path:string,options:RequestInit={}):Promise<T>{
 let response:Response;
 try{response=await fetch(`${BASE}${path}`,{...options,headers:{"Content-Type":"application/json",...(authToken?{Authorization:`Bearer ${authToken}`}:{ }),...options.headers}});}
 catch{throw new Error("Unable to connect to Brewpoint API. Check that the server is running.");}
 if(response.status===204)return undefined as T;
 const payload:unknown=await response.json().catch(()=>({error:"Unexpected server response."}));
 if(!response.ok){const message=typeof payload==="object"&&payload!==null&&"error" in payload?String(payload.error):`Request failed (${response.status}).`;throw new Error(message);}
 return payload as T;
}
