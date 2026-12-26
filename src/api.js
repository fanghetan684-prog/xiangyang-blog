// 仅配置公开的 posts 资源地址，保持空字符串时使用本地数据
export const endpoint = ''
export async function request(method,id,item){
 const url=endpoint.replace(/\/$/,'')+(id?'/'+encodeURIComponent(id):'')
 const res=await fetch(url,{method,signal:AbortSignal.timeout(10000),...(item?{headers:{'Content-Type':'application/json'},body:JSON.stringify(item)}:{})})
 if(!res.ok)throw Error('接口返回 '+res.status)
 if(method==='DELETE')return
 const data=await res.json()
 if(method==='GET'){
 if(!Array.isArray(data))throw Error('接口未返回文章列表')
 return data.filter(p=>p.id!=null&&['title','text','author','date'].every(k=>typeof p[k]==='string')).map(p=>({...p,id:String(p.id),tags:String(p.tags||''),summary:String(p.summary||''),cat:String(p.cat||'随笔杂谈')})).sort((a,b)=>b.date.localeCompare(a.date))
 }
 if(!data.id)throw Error('接口未返回文章编号')
 return {...item,id:String(data.id)}
}
