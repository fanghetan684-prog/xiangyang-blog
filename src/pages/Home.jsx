import React, { useState, useContext } from "react";
import { Card, Pagination } from "antd";
import {
  CalendarOutlined,
  TagOutlined,
  RightOutlined,
  FolderOpenOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { validCover } from "../Editor.jsx";
import { cats } from "../mockData";
import { C, avatar } from "../context.js";
export default function Home() {
  const { posts } = useContext(C),
    [q, search] = useState(""),
    [cat, choose] = useState("全部"),
    [page, turn] = useState(1);
  const [month, selectMonth] = useState("");
  const results = posts.filter(
    (p) =>
      p.date.startsWith(month) &&
      (cat === "全部" || p.cat === cat) &&
      [p.title, p.summary, p.text, p.tags, p.author]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <section>
        <h1>向阳而生</h1>
        <p>追光而遇，沐光而行，向阳而生。</p>
      </section>
      <div className="grid">
        <div className="feed">
          <div className="search">
            <SearchOutlined />
            <input
              placeholder="搜索全文、标签或作者"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                turn(1);
              }}
            />
            <select
              aria-label="月份"
              value={month}
              onChange={(e) => {
                selectMonth(e.target.value);
                turn(1);
              }}
            >
              <option value="">月份</option>
              {[...new Set(posts.map((x) => x.date.slice(0, 7)))]
                .sort()
                .reverse()
                .map((m) => (
                  <option key={m}>{m}</option>
                ))}
            </select>
          </div>
          <nav className="tools">
            {["全部", ...cats].map((c) => (
              <button
                key={c}
                className={c === cat ? "active" : ""}
                onClick={() => {
                  choose(c);
                  turn(1);
                }}
              >
                {c}
              </button>
            ))}
          </nav>
          {results.slice(page * 4 - 4, page * 4).map((p) => (
            <article className="post" key={p.id}>
              <Card variant="borderless" styles={{ body: { padding: 0 } }}>
                <a href={"#/post/" + p.id}>
                  <div className="copy">
                    <h2>{p.title}</h2>
                    <div className="meta">
                      <CalendarOutlined /> {p.date.slice(0, 10)}　
                      <FolderOpenOutlined /> {p.cat} · {p.author}
                      {p.demo ? " · 示例" : ""}
                    </div>
                    <p>{p.summary}</p>
                    <small>
                      <TagOutlined /> {p.tags || p.author}
                    </small>
                  </div>
                  <div
                    className={
                      validCover(p.cover)
                        ? "thumb custom"
                        : "thumb t" + cats.indexOf(p.cat)
                    }
                    style={
                      validCover(p.cover)
                        ? { backgroundImage: "url(" + p.cover + ")" }
                        : undefined
                    }
                  >
                    <RightOutlined />
                  </div>
                </a>
              </Card>
            </article>
          ))}
          {!results.length && (
            <article>没有找到相关文章，试试其他关键词。</article>
          )}
          <Pagination
            current={page}
            pageSize={4}
            total={results.length}
            onChange={turn}
            showSizeChanger={false}
          />
        </div>
        <aside>
          <div className="panel">
            <img src={avatar} alt="向阳" />
            <h3>向阳</h3>
            <p>
              写代码，打羽毛球，
              <br />
              也记录校园里的小事。
            </p>
            <div className="stats">
              <span>
                {posts.length}
                <small>文章</small>
              </span>
              <span>
                {cats.length}
                <small>分类</small>
              </span>
              <span>
                {
                  new Set(
                    posts.flatMap((p) => p.tags.split(/[,，]/)).filter(Boolean),
                  ).size
                }
                <small>标签</small>
              </span>
            </div>
          </div>
          <div className="panel">
            <h4>文章分类</h4>
            {cats.map((c) => (
              <button
                className="category"
                key={c}
                onClick={() => {
                  choose(c);
                  turn(1);
                  document
                    .querySelector(".feed")
                    .scrollIntoView({ block: "start" });
                }}
              >
                {c}
                <b>{posts.filter((p) => p.cat === c).length}</b>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
