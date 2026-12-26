const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const url = process.argv[2] || "http://localhost:5193/?offline",
  online = !url.includes("offline") && !url.startsWith("file:");
const prefix = process.argv[3] || "shots";
(async () => {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 900 } }),
      errors = [];
    p.setDefaultTimeout(12000);
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", async (d) => {
      console.log(d.message());
      await d.accept();
    });
    const click = (s) => p.locator(s).first().click(),
      fill = (s, v) => p.fill(s, v),
      see = (s) => p.waitForSelector(s),
      shot = async (n) => {
        await p.waitForTimeout(400);
        await p.screenshot({ path: prefix + "/" + n + ".png" });
      };
    const name = "Test" + Date.now().toString().slice(-8),
      title = "课程演示 · 从一条记录开始" + name.slice(-4);
    async function auth(reg, n = name) {
      if (reg) await click("text=注册新账号");
      await fill("#name", n);
      await fill("#password", "sample-123");
      await click("[type=submit]");
    }
    try {
      await p.goto(url);
      await see(".post");
      await p.evaluate(async () => {
        const lake = new Image();
        lake.src = getComputedStyle(
          document.querySelector("section"),
        ).backgroundImage.match(/url\("([^"]+)"\)/)[1];
        await Promise.all([
          lake.decode(),
          ...Array.from(document.querySelectorAll(".thumb.custom"), (el) => {
            const img = new Image();
            img.src = getComputedStyle(el).backgroundImage.slice(5, -2);
            return img.decode();
          }),
          document.querySelector(".panel img").decode(),
        ]);
      });
      await shot("home");
      assert.equal(await p.locator(".post").count(), 4);
      if (online) await see("text=云端文章");
      await click(".ant-pagination-item-2");
      await see(".ant-pagination-item-2.ant-pagination-item-active");
      await fill(".search input", "鼻子多露");
      await click('.tools button:has-text("技术笔记")');
      await p.selectOption(".search select", "2026-12");
      await see(".post");
      assert.equal(await p.locator(".post").count(), 1);
      await click(".post a");
      await see(".body");
      await shot("detail");
      await click('a[href="#/home"]');
      await fill(".search input", "zzzxxyy");
      await see("text=没有找到");
      console.log("PASS home pagination fulltext category month detail empty");
      await click("[title=切换主题]");
      await p.reload();
      await see("body.dark .post");
      await p.setViewportSize({ width: 390, height: 844 });
      await shot("mobile");
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= 390),
      );
      await click("[title=切换主题]");
      await p.setViewportSize({ width: 1366, height: 900 });
      await click('[href="#/write"]');
      await see("#password");
      await shot("auth");
      await fill("#name", "!");
      await fill("#password", "1");
      await click("[type=submit]");
      await see(".ant-form-item-explain-error");
      await auth(true);
      await see(".writing");
      await p.reload();
      await see(".writing");
      console.log("PASS mobile theme guard validation register return reload");
      await fill("[name=title]", title);
      await p.selectOption("[name=cat]", "技术笔记");
      for (const t of ["React", "测试"]) {
        await p.locator(".ant-select input").fill(t);
        await p.keyboard.press("Enter");
      }
      await p.keyboard.press("Escape");
      await click("summary");
      await p.setInputFiles("[type=file]", "public/avatar.jpg");
      await see(".cover");
      await fill(".writing", "观察页面刷新前后，列表中同一条记录的变化。");
      await p.keyboard.press("Control+a");
      await click("text=加粗");
      await p.locator("summary").click();
      await p.evaluate(() => scrollTo(0, 0));
      await shot("editor");
      await click("form .primary");
      await see(".body b");
      await see("article .cover");
      const link = p.url();
      await p.reload();
      await see(".body b");
      await see("text=#React #测试");
      if (online) {
        const other = await chromium.launch({ channel: "msedge" });
        try {
          const q = await other.newPage();
          await q.goto(link);
          await q.waitForSelector(".body b");
          assert.equal(await q.textContent("article h2"), title);
          console.log("PASS independent browser GET");
        } finally {
          await other.close();
        }
      }
      await click("text=编辑文章");
      await fill(".writing", "已更新的文章正文");
      await click("form .primary");
      await see(".body");
      await p.reload();
      await see("text=已更新");
      console.log("PASS create rich cover tags refresh edit refresh", link);
      await click('a[href="#/archive"]');
      await see(".charts");
      await shot("archive");
      await see("text=" + title);
      await click('a[href="#/me"]');
      await fill("[name=bio]", "记录课程里的调试笔记。");
      await click("text=保存资料");
      await p.reload();
      await see("[name=bio]");
      assert.match(await p.inputValue("[name=bio]"), /调试/);
      await shot("profile");
      await click("text=退出");
      await see(".post");
      await p.goto(link.replace("/post/", "/edit/"));
      await auth(true, name + "b");
      await see("text=没有编辑权限");
      await click("text=退出");
      await see(".post");
      await click('a[href="#/archive"]');
      await auth(false);
      await see(".charts");
      console.log(
        "PASS archive profile logout other user denied login redirect",
      );
      await p.goto(link);
      await click("text=删除文章");
      await see(".post");
      await p.goto(link);
      await p.waitForURL(link);
      await p.reload();
      await see("text=404");
      console.log("PASS delete refresh 404");
      assert.deepEqual(errors, []);
      console.log("PASS console clean");
    } catch (e) {
      console.log(
        errors,
        p.url(),
        (await p.locator("body").innerText()).slice(0, 240),
      );
      await shot("error");
      throw e;
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
