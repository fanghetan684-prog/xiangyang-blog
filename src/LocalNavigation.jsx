import React,{useState,useEffect} from 'react'
export const Router=React.Fragment
export function usePath(){
 const current=()=>location.hash.replace(/^#\/?/,'')||'home'
 const [path,setPath]=useState(current)
 useEffect(()=>{window.onhashchange=()=>{setPath(current());window.scrollTo(0,0)}},[])
 return path
}
