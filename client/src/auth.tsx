import {createContext,useContext,useEffect,useState} from "react";
import {api,setAuthToken} from "./services/api";
export type AppUser={id:number;name:string;email:string;role:"ADMIN"|"USER"};
type AuthValue={user:AppUser|null;loading:boolean;login:(email:string,password:string)=>Promise<AppUser>;register:(name:string,email:string,password:string)=>Promise<AppUser>;logout:()=>void};
const AuthContext=createContext<AuthValue|null>(null);
export function AuthProvider({children}:{children:React.ReactNode}){
 const [user,setUser]=useState<AppUser|null>(null),[loading,setLoading]=useState(true);
 useEffect(()=>{const token=localStorage.getItem("brewpoint_token");if(!token){setLoading(false);return;}setAuthToken(token);api<AppUser>("/auth/me").then(setUser).catch(()=>{localStorage.removeItem("brewpoint_token");setAuthToken(null);}).finally(()=>setLoading(false));},[]);
 async function login(email:string,password:string){const result=await api<{token:string;user:AppUser}>("/auth/login",{method:"POST",body:JSON.stringify({email,password})});localStorage.setItem("brewpoint_token",result.token);setAuthToken(result.token);setUser(result.user);return result.user;}
 async function register(name:string,email:string,password:string){const result=await api<{token:string;user:AppUser}>("/auth/register",{method:"POST",body:JSON.stringify({name,email,password})});localStorage.setItem("brewpoint_token",result.token);setAuthToken(result.token);setUser(result.user);return result.user;}
 function logout(){localStorage.removeItem("brewpoint_token");setAuthToken(null);setUser(null);}
 return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used inside AuthProvider");return value;}
