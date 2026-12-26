import React, { useState, useEffect } from "react";
import { Select } from "antd";

const allowed = new Set(
  "P DIV BR B STRONG EM I UL OL LI H2 H3 BLOCKQUOTE U S PRE CODE".split(" "),
);
export function clean(html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  const copy = (n) => {
    if (n.nodeType === 3) return document.createTextNode(n.data);
    const el = allowed.has(n.nodeName)
      ? document.createElement(n.nodeName)
      : document.createDocumentFragment();
    n.childNodes.forEach((x) => el.append(copy(x)));
    return el;
  };
  const root = document.createElement("div");
  root.append(copy(t.content));
  return root.innerHTML;
}
export const validCover = (url) =>
  (typeof url === "string" &&
    /^covers\/(dog|sky|court|lights|sunset)\.jpg$/.test(url)) ||
  (typeof url === "string" &&
    /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(url));
function Cover({ cover, set }) {
  async function pick(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const image = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 400 / image.width, 300 / image.height);
      canvas.width = image.width * scale;
      canvas.height = image.height * scale;
      canvas
        .getContext("2d")
        .drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      set(canvas.toDataURL("image/jpeg", 0.64));
    } catch {
      alert("请重新选择有效的图片");
    }
  }
  return (
    <details>
      <summary>文章封面 · {cover ? "已选择" : "无封面"}</summary>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={pick}
      />
      {validCover(cover) && (
        <>
          <img className="cover" src={cover} />
          <button type="button" onClick={() => set("")}>
            移除封面
          </button>
        </>
      )}
    </details>
  );
}
export default function Editor({ post, user, cats, save }) {
  const ref = React.useRef();
  const [tags, setTags] = useState(
    post?.tags.split(/[,，]/).filter(Boolean) || [],
  );
  const [cover, setCover] = useState(post?.cover || "");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (post?.html) ref.current.innerHTML = clean(post.html);
    else ref.current.textContent = post?.text || "";
  }, []);
  function format(cmd, value) {
    ref.current.focus();
    document.execCommand(cmd, false, value);
  }
  async function submit(e) {
    e.preventDefault();
    const { title, summary, cat } = Object.fromEntries(new FormData(e.target));
    const text = (ref.current.innerText || ref.current.textContent).trim();
    if (!title.trim() || !text) return alert("标题和正文不能为空");
    setBusy(true);
    try {
      await save({
        title: title.trim(),
        summary: summary.trim() || text.slice(0, 75),
        cat,
        author: user,
        date: post?.date || new Date().toISOString(),
        text,
        html: clean(ref.current.innerHTML),
        tags: [...new Set(tags.map((x) => x.trim()).filter(Boolean))].join(","),
        cover,
      });
    } catch (err) {
      alert("保存失败，正文已保留。" + err.message);
      setBusy(false);
    }
  }
  return (
    <article>
      <h2>{post ? "编辑文章" : "写文章"}</h2>
      <form onSubmit={submit}>
        <input
          name="title"
          defaultValue={post?.title}
          placeholder="文章标题"
          required
          maxLength="80"
        />
        <select name="cat" defaultValue={post?.cat}>
          {cats.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <Select
          mode="tags"
          style={{ width: "100%", marginBottom: 14 }}
          value={tags}
          onChange={setTags}
          tokenSeparators={[",", "，"]}
          placeholder="选择标签，或输入新标签并按回车"
          options={["React", "学习笔记", "日常", "训练", "校园"].map(
            (value) => ({ value }),
          )}
        />
        <input
          name="summary"
          defaultValue={post?.summary}
          placeholder="摘要（留空自动生成）"
        />
        <Cover cover={cover} set={setCover} />
        <nav className="tools">
          {[
            ["加粗", "bold"],
            ["斜体", "italic"],
            ["标题", "formatBlock", "h2"],
            ["正文", "formatBlock", "p"],
            ["引用", "formatBlock", "blockquote"],
            ["列表", "insertUnorderedList"],
            ["撤销", "undo"],
          ].map(([label, cmd, val]) => (
            <button
              key={label}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => format(cmd, val)}
            >
              {label}
            </button>
          ))}
        </nav>
        <div
          ref={ref}
          role="textbox"
          aria-label="文章正文"
          className="writing"
          contentEditable
          onPaste={(e) => {
            e.preventDefault();
            document.execCommand(
              "insertText",
              false,
              e.clipboardData.getData("text/plain"),
            );
          }}
          onDrop={(e) => e.preventDefault()}
        />
        <button disabled={busy} className="primary">
          {busy ? "保存中…" : post ? "保存修改" : "发布文章"}
        </button>
      </form>
    </article>
  );
}
