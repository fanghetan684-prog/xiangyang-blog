import Editor,{clean,validCover} from './Editor.jsx'
import {endpoint,request} from './api'
import {Router,usePath} from './Navigation.jsx'
import {cats,seed} from './mockData'
import {SunFilled, MoonOutlined,SearchOutlined,EditOutlined,HomeOutlined,InboxOutlined,UserOutlined,CalendarOutlined,TagOutlined,RightOutlined,FolderOpenOutlined} from '@ant-design/icons'
import React,{useState as state,useContext,useEffect,createContext} from 'react'
import {createRoot} from 'react-dom/client'
import {Form,Input,Button,Pagination,ConfigProvider,theme} from 'antd'
const C=createContext(), avatar=document.querySelector('template').content.firstChild.getAttribute('src')
function saved(k,init){
 const [v,set]=state(()=>JSON.parse(localStorage.getItem(k)||'null')??init)
 return [v,x=>{localStorage.setItem(k,JSON.stringify(x));set(x)}]
}
const go=x=>location.hash=x
function Auth(){
 const {users,setUsers,login,path}=useContext(C),[reg,toggle]=state(false),[error,fail]=state('')
 async function submit({name,password}){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(name+'|'+password))
 const hash=Array.from(new Uint8Array(bytes)).join('.')
 const u=users.find(v=>v.name===name)
 if(reg){
 if(u||name==='向阳')return fail('昵称已使用')
 setUsers([...users,{name,hash,bio:''}])
 }else if(!u||hash!==u.hash)return fail('昵称或密码错误')
 login(name);go(path==='auth'?'home':path)
 }
 return <article className="form"><h2>{reg?'注册':'登录'}向阳而生</h2><p>本机演示账号，请使用测试密码。</p>
 <Form layout="vertical" onFinish={submit}><Form.Item name="name" label="昵称" rules={[{required:true,pattern:/^[\u4e00-\u9fa5\w]{2,16}$/,message:'请输入 2–16 位中文、字母、数字或下划线'}]}><Input/></Form.Item>
 <Form.Item name="password" label="密码" rules={[{required:true,min:6,max:40,message:'请输入 6–40 位密码'}]}><Input.Password/></Form.Item><p className="error">{error}</p>
 <Button type="primary" htmlType="submit">{reg?'注册并登录':'登录'}</Button> <button type="button" onClick={()=>{toggle(!reg);fail('')}}>{reg?'已有账号，去登录':'注册新账号'}</button></Form></article>
}
function Home(){
 const {posts}=useContext(C),[q,search]=state(''),[cat,choose]=state('全部'),[page,turn]=state(1)
 const results=posts.filter(p=>(cat==='全部'||p.cat===cat)&&[p.title,p.summary,p.text,p.tags,p.author].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 return <><section><h1>向阳而生</h1><p>追光而遇，沐光而行，向阳而生。</p></section>
 <div className="grid"><div className="feed"><div className="search"><SearchOutlined/><input placeholder="搜索文章、标签或作者" value={q} onChange={e=>{search(e.target.value);turn(1)}}/></div>
 <nav className="tools">{['全部',...cats].map(c=><button key={c} className={c===cat?'active':''} onClick={()=>{choose(c);turn(1)}}>{c}</button>)}</nav>
 {results.slice(page*4-4,page*4).map(p=><article className="post" key={p.id}><a href={'#post/'+p.id}><div className="copy"><h2>{p.title}</h2><div className="meta"><CalendarOutlined/> {p.date.slice(0,10)}　<FolderOpenOutlined/> {p.cat}</div><p>{p.summary}</p><small><TagOutlined/> {p.tags||p.author}</small></div><div className={validCover(p.cover)?'thumb custom':'thumb t'+cats.indexOf(p.cat)} style={validCover(p.cover)?{backgroundImage:'url('+p.cover+')'}:undefined}><RightOutlined/></div></a></article>)}
 {!results.length&&<article>没有找到相关文章，试试其他关键词。</article>}
 <Pagination current={page} pageSize={4} total={results.length} onChange={turn} showSizeChanger={false}/></div>
 <aside><div className="panel"><img src={avatar} alt="向阳"/><h3>向阳</h3><p>写代码，打羽毛球，<br/>也记录校园里的小事。</p><div className="stats"><span>{posts.length}<small>文章</small></span><span>{cats.length}<small>分类</small></span><span>{new Set(posts.flatMap(p=>p.tags.split(/[,，]/)).filter(Boolean)).size}<small>标签</small></span></div></div>
 <div className="panel"><h4>文章分类</h4>{cats.map(c=><button className="category" key={c} onClick={()=>{choose(c);turn(1);document.querySelector('.feed').scrollIntoView({block:'start'})}}>{c}<b>{posts.filter(p=>p.cat===c).length}</b></button>)}</div></aside></div></>
}
function Body({text}){
 return <div className="body">{text.split('\n').map((line,i)=>line.startsWith('## ')?<h3 key={i}>{line.slice(3)}</h3>:line.startsWith('> ')?<blockquote key={i}>{line.slice(2)}</blockquote>:<div key={i}>{line.split(/(\*\*.+?\*\*)/g).map((s,j)=>j%2?<b key={j}>{s.slice(2,-2)}</b>:s)||null}{!line&&<br/>}</div>)}</div>
}
function PrivateRoute({children}){
 return useContext(C).user?children:<Auth/>
}
function Profile(){
 const {user,users,setUsers,posts}=useContext(C)
 const me=users.find(x=>x.name===user)
 return <article><h2>{user}</h2><form onSubmit={e=>{e.preventDefault();setUsers(users.map(x=>x===me?{...x,...Object.fromEntries(new FormData(e.target))}:x));alert('资料已保存')}}>
 <label>个人简介<input name="bio" defaultValue={me.bio}/></label><label>邮箱<input name="email" type="email" defaultValue={me.email}/></label><button className="primary">保存资料</button></form>
 <h3>我的文章</h3>{posts.filter(x=>x.author===user).map(p=><p key={p.id}><a href={'#post/'+p.id}>{p.title}</a>　<a href={'#edit/'+p.id}>编辑</a></p>)}</article>
}
function App(){
 const [local,setLocal]=saved('xy.posts',seed),[users,setUsers]=saved('xy.accounts',[]),[name,login]=saved('xy.login',''),[dark,switchMode]=saved('xy.dark',false)
 const user=users.some(x=>x.name===name)?name:''
 const path=usePath()
 const [remote,setRemote]=state(null),[status,setStatus]=state(endpoint?'正在连接云端':'本地演示版')
 const posts=remote??local
 useEffect(()=>{
 if(endpoint)request('GET').then(list=>{setRemote(list);setStatus('云端文章')}).catch(()=>setStatus('接口暂不可用 · 仅浏览本地数据'))
 },[])
 async function save(item){
 if(endpoint&&!remote)throw Error('云端未连接')
 const old=route==='edit'?p:null
 if(!user||old&&old.author!==user)throw Error('无权操作')
 const next=endpoint?await request(old?'PUT':'POST',old?.id,item):{...item,id:old?.id||crypto.randomUUID()}
 const result=old?posts.map(x=>x.id===old.id?next:x):[next,...posts]
 if(endpoint)setRemote(result);else setLocal(result)
 go('post/'+next.id)
 }
 async function remove(){
 if(!user||p.author!==user||!confirm('确定删除这篇文章？'))return
 try{
 if(endpoint&&!remote)throw Error('云端未连接')
 if(endpoint)await request('DELETE',p.id)
 const list=posts.filter(x=>x.id!==p.id)
 if(endpoint)setRemote(list);else setLocal(list)
 go('home')
 }catch(err){alert('删除失败：'+err.message)}
 }
 useEffect(()=>{document.body.classList.toggle('dark',dark)},[dark])
 const [route,id]=path.split('/'),p=posts.find(x=>x.id===id)
 let view=<article>404 · 找不到这一页　<a href="#home">返回首页</a></article>
 if(route==='home')view=<Home/>
 if(route==='auth')view=user?<Profile/>:<Auth/>
 if(route==='me')view=<PrivateRoute><Profile/></PrivateRoute>
 if(route==='write'||route==='edit')view=<PrivateRoute>{route==='edit'&&(!p||p.author!==user)?<article>文章不存在或没有编辑权限</article>:<Editor cats={cats} user={user} save={save} key={path} post={route==='edit'?p:null}/>}</PrivateRoute>
 if(route==='archive')view=<PrivateRoute><article><h2>文章归档 · {posts.length} 篇</h2>{[...new Set(posts.map(x=>x.date.slice(0,7)))].sort().reverse().map(month=>{
 const articles=posts.filter(x=>x.date.startsWith(month))
 return <div key={month}><h3>{month}　·　{articles.length} 篇</h3>{articles.map(x=><p key={x.id}><small>{x.date.slice(5,10)}</small>　<a href={'#post/'+x.id}>{x.title}</a></p>)}</div>
 })}</article></PrivateRoute>
 if(route==='post'&&p)view=<article><a href="#home">← 返回首页</a><h2>{p.title}</h2><small>{p.author} · {p.date.slice(0,10)} · {p.cat}　{p.tags.split(/[,，]/).filter(Boolean).map(t=>'#'+t.trim()).join(' ')}</small><hr/>{validCover(p.cover)&&<img className="cover" src={p.cover}/>}{typeof p.html==="string"&&p.html?<div className="body" dangerouslySetInnerHTML={{__html:clean(p.html)}}/>:<Body text={p.text}/>}{user===p.author&&<nav className="tools"><a href={'#edit/'+p.id}>编辑文章</a><button onClick={remove}>删除文章</button></nav>}</article>
 return <ConfigProvider theme={{algorithm:dark?theme.darkAlgorithm:theme.defaultAlgorithm,token:{colorPrimary:'#137e97'}}}><C.Provider value={{user,login,posts,users,setUsers,path}}>
 <header><a className="logo" href="#home"><SunFilled/> 向阳而生</a><nav><a href="#home"><HomeOutlined/> 首页</a><a href="#archive"><InboxOutlined/> 归档</a><a href="#me"><UserOutlined/> 我的</a></nav><nav><a className="primary" href="#write"><EditOutlined/> 写文章</a><button title="切换主题" onClick={()=>switchMode(!dark)}>{dark?<SunFilled/>:<MoonOutlined/>}</button>{user?<button onClick={()=>{login('');go('home')}}>退出</button>:<a href="#auth">登录</a>}</nav></header>
 <main>{view}</main><footer>向阳而生　·　{status}</footer></C.Provider></ConfigProvider>
}
createRoot(document.getElementById('root')).render(<Router><App/></Router>)

