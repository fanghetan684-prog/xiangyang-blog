import React from "react";
import { cats } from "../mockData";
export default function Charts({ posts }) {
  const months = [...new Set(posts.map((p) => p.date.slice(0, 7)))]
    .sort()
    .slice(-6);
  function plot(title, labels, key) {
    const values = labels.map((l) => posts.filter((p) => key(p) === l).length);
    return (
      <figure>
        <h3>{title}</h3>
        {labels.map((l, i) => (
          <div key={l}>
            {l} · {values[i]} 篇
            <i
              style={{
                width: (100 * values[i]) / Math.max(1, ...values) + "%",
              }}
            />
          </div>
        ))}
      </figure>
    );
  }
  return (
    <div className="charts">
      {plot("分类分布", cats, (p) => p.cat)}
      {plot("发布趋势 · 最近有更新的月份", months, (p) => p.date.slice(0, 7))}
    </div>
  );
}
