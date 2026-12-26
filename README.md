# 向阳而生

向阳的夏日湖畔博客。课程演示用 React 单页应用，支持本地数据和公开 MockAPI。

## 运行与验证

使用 Node.js 24 和 npm 11，在含 package.json 的目录运行以下命令。

    git clone https://github.com/fanghetan684-prog/xiangyang-blog.git
    cd xiangyang-blog
    npm ci
    npm start

压缩包用户从 npm ci 开始。开发地址 http://127.0.0.1:5173/ ，端口占用时以终端输出为准。正式站点 https://fanghetan684-prog.github.io/xiangyang-blog/ 。离线数据模式在地址末尾添加 ?offline#/home 或点击页脚“本地演示”。

    npm run build
    npm run preview

保持预览运行，在另一个终端执行 npm test。该测试使用已安装的 Microsoft Edge，在 localhost:5193 上验证本地流程并把截图写入 shots。api-test.cjs 替换 fetch 以测试四种请求和错误分支。独立运行 node test.cjs http://localhost:5193/ cloud 会在真实公开接口写入、修改和删除一篇测试文章，失败中断可能留存测试记录。

npm run single 用 Webpack 和 Babel 生成 Xiangyang-Pro.html，双击使用本地数据。通过 HTTPS 或 localhost 访问可使用 Web Crypto。单文件不等同于可安装的 PWA。

## 演示路线

1. 首页四条一页。选择随笔杂谈，输入“小脑袋”，再选择 2026-12，点进详情。内置 5 篇博主口述文章，日期为演示日期。
2. 点写文章，注册 2 至 16 位中文、字母、数字或下划线昵称，使用 6 至 40 位测试密码。登录后回到原页面。点击我的可保存本机简介与邮箱。
3. 添加分类，输入标签按回车。选择封面，选中正文后点加粗，发布后刷新查看，详情页可编辑或确认删除。
4. 归档按年月展开，条形图统计分类和最近六个有文章的月份。附加功能包括移动布局、深浅色持久化、组合筛选和支持减弱动效的页面过渡。

## 实现与限制

- src/App.jsx 使用 Context 与 Hooks 管理用户、主题和文章。src/Navigation.jsx 使用 React Router 7 HashRouter。PrivateRoute 通过 Navigate 记录原路径。src/pages/Home.jsx 使用 Ant Design 6 Card 和 Pagination。src/components/Charts.jsx 计算频数。
- src/mockData.js 定义示例文章。src/Editor.jsx 过滤富文本标签并压缩图片。src/api.js 仅对 posts 请求 GET、POST、PUT 和 DELETE。云端只传文章、公开昵称和随机作者标识。大封面会询问是否只传正文。连接失败时可切换本地模式，两个模式的文章不会自动同步。
- 登录、密码摘要及个人资料只在当前浏览器的 localStorage。清除数据或更换域名会失去本机身份。此处是前端演示，公开接口可被他人直接读写，无法提供服务器鉴权。请勿使用真实密码、敏感信息或私人图片。
- Vite 以相对路径输出 build。将目录内容（含 assets、头像、背景、许可证）发布至 gh-pages 分支根目录，仓库 Settings → Pages 选择该分支根目录。路由在 # 后，刷新无需服务器重写。修改样式时同步检查 Vite 入口 index.html 与 Webpack 模板 src/index.html。

## 来源

基于已有课程项目继续开发，布局参考 [Fuwari](https://github.com/saicaca/fuwari) 的视觉风格。头像和湖景沿用项目原件，未核实其原始授权，未另行授予转载许可。五篇使用博主提供的实拍照片。无配图的文章使用纯文字卡片。主要依赖为 [React](https://github.com/facebook/react)、[Ant Design](https://github.com/ant-design/ant-design)、[Ant Design Icons](https://github.com/ant-design/ant-design-icons)、[React Router](https://github.com/remix-run/react-router)，依赖许可文本见 public/licenses.txt，版本见 package-lock.json。
