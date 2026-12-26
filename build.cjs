const fs = require("fs"),
  path = require("path"),
  webpack = require("webpack");
const modules = path.dirname(
  path.dirname(require.resolve("react/package.json")),
);
webpack(
  {
    mode: "production",
    entry: "./src/App.jsx",
    resolve: { modules: [modules, "node_modules"] },
    output: { path: path.resolve("dist"), filename: "app.js" },
    module: {
      rules: [
        {
          test: /\.jsx$/,
          loader: require.resolve("babel-loader"),
          options: { presets: [require.resolve("@babel/preset-react")] },
        },
      ],
    },
  },
  (err, s) => {
    if (err || s.hasErrors()) {
      console.error(err || s.toString({ all: false, errors: true }));
      process.exitCode = 1;
      return;
    }
    let html = fs
      .readFileSync("src/index.html", "utf8")
      .replace(
        "</style>",
        fs.readFileSync("src/summer.css", "utf8") + "</style>",
      );
    fs.copyFileSync("public/avatar.jpg", "dist/avatar.jpg");
    html = html
      .replaceAll("/lake.webp", "lake.webp")
      .replaceAll(
        "lake.webp",
        "data:image/webp;base64," +
          fs.readFileSync("public/lake.webp").toString("base64"),
      );
    fs.writeFileSync("dist/index.html", html);
    fs.writeFileSync(
      "Xiangyang-Pro.html",
      html
        .replace(
          "avatar.jpg",
          "data:image/jpeg;base64," +
            fs.readFileSync("public/avatar.jpg").toString("base64"),
        )
        .replace(
          '<script src="app.js"></script>',
          () =>
            "<script>" +
            fs
              .readFileSync("dist/app.js", "utf8")
              .replace(/<\/script/gi, "<\\/script") +
            "</script>",
        ),
    );
    console.log("Build OK");
  },
);
