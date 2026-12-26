import { Navigate, useLocation } from "react-router-dom";
import { Layout } from "antd";
import Charts from "./components/Charts.jsx";
import Editor, { clean, validCover } from "./Editor.jsx";
import { endpoint, request } from "./api";
import { Router, usePath } from "./Navigation.jsx";
import { cats, seed, mockUser } from "./mockData";
import {
  SunFilled,
  MoonOutlined,
  EditOutlined,
  HomeOutlined,
  InboxOutlined,
  UserOutlined,
} from "@ant-design/icons";
import React, { useState, useContext, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Form, Input, Button, ConfigProvider, theme } from "antd";
import { C } from "./context";
import Home from "./pages/Home.jsx";
function readLocal(k, init) {
  try {
    const v = JSON.parse(localStorage.getItem(k) || "null") ?? init;
    if (k === "xy.posts" && Array.isArray(v))
      return [...v.filter((p) => p.author !== "向阳"), ...seed].sort((a, b) =>
        b.date.localeCompare(a.date),
      );
    return Array.isArray(init) && !Array.isArray(v) ? init : v;
  } catch {
    return init;
  }
}
function useSaved(k, init) {
  const [v, set] = useState(() => readLocal(k, init));
  return [
    v,
    (x) => {
      localStorage.setItem(
        k,
        JSON.stringify(k === "xy.posts" ? x.filter((p) => !p.demo) : x),
      );
      set(x);
    },
  ];
}
const go = (x) => (location.hash = "/" + x);
function Auth() {
  const back = useLocation().state?.from || "/home";
  const { users, setUsers, login, path } = useContext(C),
    [reg, toggle] = useState(false),
    [error, fail] = useState("");
  async function submit({ name, password }) {
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(name + "|" + password),
    );
    const hash = Array.from(new Uint8Array(bytes)).join(".");
    const u = users.find((v) => v.name === name);
    if (reg) {
      if (u || name === "向阳") return fail("昵称已使用");
      setUsers([
        ...users,
        { ...mockUser, name, hash, owner: crypto.randomUUID() },
      ]);
    } else if (!u || hash !== u.hash) return fail("昵称或密码错误");
    login(name);
    go(back.slice(1));
  }
  return (
    <article className="form">
      <h2>{reg ? "注册" : "登录"}向阳而生</h2>
      <p>仅用测试昵称和密码。云端文章、昵称和封面公开可读写。</p>
      <Form layout="vertical" onFinish={submit}>
        <Form.Item
          name="name"
          label="昵称"
          rules={[
            {
              required: true,
              pattern: /^[\u4e00-\u9fa5\w]{2,16}$/,
              message: "请输入 2–16 位中文、字母、数字或下划线",
            },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="password"
          label="密码"
          rules={[
            {
              required: true,
              min: 6,
              max: 40,
              whitespace: true,
              message: "请输入 6–40 位密码",
            },
          ]}
        >
          <Input.Password />
        </Form.Item>
        <p className="error">{error}</p>
        <Button type="primary" htmlType="submit">
          {reg ? "注册并登录" : "登录"}
        </Button>{" "}
        <button
          type="button"
          onClick={() => {
            toggle(!reg);
            fail("");
          }}
        >
          {reg ? "已有账号，去登录" : "注册新账号"}
        </button>
      </Form>
    </article>
  );
}
function Body({ text }) {
  return (
    <div className="body">
      {text.split("\n").map((line, i) =>
        line.startsWith("## ") ? (
          <h3 key={i}>{line.slice(3)}</h3>
        ) : line.startsWith("> ") ? (
          <blockquote key={i}>{line.slice(2)}</blockquote>
        ) : (
          <div key={i}>
            {line
              .split(/(\*\*.+?\*\*)/g)
              .map((s, j) => (j % 2 ? <b key={j}>{s.slice(2, -2)}</b> : s)) ||
              null}
            {!line && <br />}
          </div>
        ),
      )}
    </div>
  );
}
function PrivateRoute({ children }) {
  const from = useLocation().pathname;
  return useContext(C).user ? (
    children
  ) : (
    <Navigate replace to="/auth" state={{ from }} />
  );
}
function Profile() {
  const { user, users, setUsers, posts, owns } = useContext(C);
  const me = users.find((x) => x.name === user);
  return (
    <article>
      <h2>{user}</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setUsers(
            users.map((x) =>
              x === me
                ? { ...x, ...Object.fromEntries(new FormData(e.target)) }
                : x,
            ),
          );
          alert("资料已保存");
        }}
      >
        <label>
          个人简介
          <input name="bio" defaultValue={me.bio} />
        </label>
        <label>
          邮箱
          <input name="email" type="email" defaultValue={me.email} />
        </label>
        <button className="primary">保存资料</button>
      </form>
      <h3>我的文章</h3>
      {posts.filter(owns).map((p) => (
        <p key={p.id}>
          <a href={"#/post/" + p.id}>{p.title}</a>　
          <a href={"#/edit/" + p.id}>编辑</a>
        </p>
      ))}
    </article>
  );
}
function App() {
  const [local, setLocal] = useSaved("xy.posts", seed),
    [users, setUsers] = useSaved("xy.accounts", []),
    [name, login] = useSaved("xy.login", ""),
    [dark, switchMode] = useSaved("xy.dark", false);
  const user = users.some((x) => x.name === name) ? name : "";
  useEffect(() => {
    if (users.some((x) => !x.owner))
      setUsers(
        users.map((x) => (x.owner ? x : { ...x, owner: crypto.randomUUID() })),
      );
  }, []);
  const owner = users.find((x) => x.name === user)?.owner;
  const owns = (x) =>
    !!user &&
    x?.author === user &&
    (!endpoint || (!!owner && owner === x.owner));
  const path = usePath();
  const [remote, setRemote] = useState(null),
    [status, setStatus] = useState(endpoint ? "正在连接云端" : "本地演示版");
  const posts = remote
    ? [...remote, ...seed].sort((a, b) => b.date.localeCompare(a.date))
    : local;
  useEffect(() => {
    if (endpoint)
      request("GET")
        .then((list) => {
          setRemote(list);
          setStatus("云端文章");
        })
        .catch(() => setStatus("接口暂不可用 · 仅浏览本地数据"));
  }, []);
  async function save(item) {
    if (endpoint && !remote) throw Error("云端未连接");
    const old = route === "edit" ? p : null;
    if (!user || (old && !owns(old))) throw Error("无权操作");
    item.owner = owner;
    if (endpoint && item.cover.length > 30000) {
      if (!confirm("封面较大，是否不带封面发布？"))
        throw Error("已取消");
      item.cover = "";
    }
    const next = endpoint
      ? await request(old ? "PUT" : "POST", old?.id, item)
      : { ...item, id: old?.id || crypto.randomUUID() };
    const stored = remote ?? local;
    const result = old
      ? stored.map((x) => (x.id === old.id ? next : x))
      : [next, ...stored];
    if (endpoint) setRemote(result);
    else setLocal(result);
    go("post/" + next.id);
  }
  async function remove() {
    if (!user || !owns(p) || !confirm("确定删除这篇文章？")) return;
    try {
      if (endpoint && !remote) throw Error("云端未连接");
      if (endpoint) await request("DELETE", p.id);
      const list = (remote ?? local).filter((x) => x.id !== p.id);
      if (endpoint) setRemote(list);
      else setLocal(list);
      go("home");
    } catch (err) {
      alert("删除失败：" + err.message);
    }
  }
  useEffect(() => {
    document.body.classList.toggle("dark", dark);
  }, [dark]);
  const [route, id] = /^(home|auth|archive|me|write|(post|edit)\/[^/]+)$/.test(
      path,
    )
      ? path.split("/")
      : ["404"],
    p = posts.find((x) => x.id === id);
  let view = (
    <article>
      404 · 找不到这一页　<a href="#/home">返回首页</a>
    </article>
  );
  if (route === "home") view = <Home />;
  if (route === "auth") view = user ? <Profile /> : <Auth />;
  if (route === "me")
    view = (
      <PrivateRoute>
        <Profile />
      </PrivateRoute>
    );
  if (route === "write" || route === "edit")
    view = (
      <PrivateRoute>
        {route === "edit" && (!p || !owns(p)) ? (
          <article>文章不存在或没有编辑权限</article>
        ) : (
          <Editor
            cats={cats}
            user={user}
            save={save}
            key={path}
            post={route === "edit" ? p : null}
          />
        )}
      </PrivateRoute>
    );
  if (route === "archive")
    view = (
      <PrivateRoute>
        <article>
          <h2>文章归档 · {posts.length} 篇</h2>
          <Charts posts={posts} />
          {[...new Set(posts.map((x) => x.date.slice(0, 7)))]
            .sort()
            .reverse()
            .map((month) => {
              const articles = posts.filter((x) => x.date.startsWith(month));
              return (
                <div key={month}>
                  <h3>
                    {month}　·　{articles.length} 篇
                  </h3>
                  {articles.map((x) => (
                    <p key={x.id}>
                      <small>{x.date.slice(5, 10)}</small>　
                      <a href={"#/post/" + x.id}>{x.title}</a>
                    </p>
                  ))}
                </div>
              );
            })}
        </article>
      </PrivateRoute>
    );
  if (route === "post" && p)
    view = (
      <article>
        <a href="#/home">← 返回首页</a>
        <h2>{p.title}</h2>
        <small>
          {p.author}
          {p.demo && !p.personal ? " · 示例文章" : ""} · {p.date.slice(0, 10)} · {p.cat}　
          {p.tags
            .split(/[,，]/)
            .filter(Boolean)
            .map((t) => "#" + t.trim())
            .join(" ")}
        </small>
        <hr />
        {validCover(p.cover) && <img className="cover" src={p.cover} />}
        {typeof p.html === "string" && p.html ? (
          <div
            className="body"
            dangerouslySetInnerHTML={{ __html: clean(p.html) }}
          />
        ) : (
          <Body text={p.text} />
        )}
        {owns(p) && (
          <nav className="tools">
            <a href={"#/edit/" + p.id}>编辑文章</a>
            <button onClick={remove}>删除文章</button>
          </nav>
        )}
      </article>
    );
  return (
    <ConfigProvider
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { colorPrimary: "#137e97" },
      }}
    >
      <C.Provider value={{ owns, user, login, posts, users, setUsers, path }}>
        <header>
          <a className="logo" href="#/home">
            <SunFilled /> 向阳而生
          </a>
          <nav>
            <a href="#/home">
              <HomeOutlined /> 首页
            </a>
            <a href="#/archive">
              <InboxOutlined /> 归档
            </a>
            <a href="#/me">
              <UserOutlined /> 我的
            </a>
          </nav>
          <nav>
            <a className="primary" href="#/write">
              <EditOutlined /> 写文章
            </a>
            <button title="切换主题" onClick={() => switchMode(!dark)}>
              {dark ? <SunFilled /> : <MoonOutlined />}
            </button>
            {user ? (
              <button
                onClick={() => {
                  localStorage.removeItem("xy.login");
                  location.replace("#/home");
                  location.reload();
                }}
              >
                退出
              </button>
            ) : (
              <a href="#/auth">登录</a>
            )}
          </nav>
        </header>
        <Layout.Content key={path}>
          {status === "正在连接云端" ? (
            <article role="status">{status}…</article>
          ) : (
            view
          )}
        </Layout.Content>
        <footer>
          向阳而生　·　{status}　
          <a href={endpoint ? "?offline#/home" : "./#/home"}>
            {endpoint ? "本地演示" : "在线模式"}
          </a>
        </footer>
      </C.Provider>
    </ConfigProvider>
  );
}
createRoot(document.getElementById("root")).render(
  <Router>
    <App />
  </Router>,
);
