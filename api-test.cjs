const assert = require("node:assert/strict");
(async () => {
  const { request } = await import("./src/api.js");
  const calls = [];
  const post = {
    id: "10",
    title: "test",
    author: "tester",
    date: "2026-12-26",
    text: "content",
  };
  global.fetch = async (url, o) => {
    calls.push([url, o.method]);
    return { ok: true, json: async () => (o.method === "GET" ? [post] : post) };
  };
  assert.equal((await request("GET"))[0].id, "10");
  assert.equal((await request("POST", null, post)).id, "10");
  await request("PUT", "10", post);
  await request("DELETE", "10");
  assert.deepEqual(calls, [
    ["", "GET"],
    ["", "POST"],
    ["/10", "PUT"],
    ["/10", "DELETE"],
  ]);
  global.fetch = async () => ({ ok: false, status: 500 });
  await assert.rejects(request("GET"), /500/);
  console.log("PASS API simulation");
})();
