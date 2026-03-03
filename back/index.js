const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const data = JSON.parse(fs.readFileSync("./tasks.json", { encoding: "utf-8" }));

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS, PUT, PATCH, DELETE"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");

  const method = req.method;
  const urls = req.url?.split("/");

  if (method === "GET" && urls[1] === "tasks") {
    res.setHeader("Content-Type", "application/json");

    try {
      if (urls[2]) {
        const id = urls[2];
        const task = data.find((el) => el.id == id);

        if (!task) {
          res.statusCode = 404;
          return res.end(
            JSON.stringify({
              success: false,
              message: `ID ${id} не найден`,
            }),
          );
        }

        return res.end(JSON.stringify({ success: true, data: task }));
      }
      res.end(JSON.stringify({ success: true, data }));
    } catch (err) {
      res.statusCode = 500;
      res.end(
        JSON.stringify({
          success: false,
          message: "Внутренняя ошибка сервера",
        }),
      );
    }
    return;
  }
  if (method === "DELETE" && urls[1] === "tasks" && urls[2]) {
    const id = urls[2];

    const taskIndex = data.findIndex((el) => el.id == id);

    if (taskIndex === -1) {
      res.statusCode = 404;
      return res.end(
        JSON.stringify({
          success: false,
          message: `ID: ${id} не найден`,
        }),
      );
    }

    data.splice(taskIndex, 1);

    try {
      fs.writeFileSync("./tasks.json", JSON.stringify(data, null, 2), "utf-8");
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          success: true,
          message: `Задача с ID: ${id} успешно удалена`,
        }),
      );
    } catch (err) {
      res.statusCode = 500;
      res.end(
        JSON.stringify({
          success: false,
          message: "Ошибка при сохранении в файл",
        }),
      );
    }
    return;
  }
  if (method === "POST" && urls[1] === "tasks") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const task = JSON.parse(body);
        const maxId = data.reduce((max, t) => Math.max(max, t.id), 0);
        const newTask = { ...task, id: maxId + 1 };

        data.push(newTask);

        fs.writeFileSync(
          "./tasks.json",
          JSON.stringify(data, null, 2),
          "utf-8",
        );

        res.end(
          JSON.stringify({
            success: true,
            message: `Задача с ID: ${newTask.id} успешно добавлено`,
          }),
        );
      } catch (err) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            message: "Ошибка обработки данных",
          }),
        );
      }
    });
    return;
  }
  if (method === "PUT" && urls[1] == "tasks" && urls[2]) {
    const id = parseInt(urls[2]);
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const taskIndex = data.findIndex((el) => el.id === id);

        if (taskIndex === -1) {
          res.statusCode = 404;
          return res.end(
            JSON.stringify({ success: false, message: "Задача не найдена" }),
          );
        }

        const updatedData = JSON.parse(body);

        data[taskIndex] = { ...updatedData, id };

        fs.writeFileSync(
          "./tasks.json",
          JSON.stringify(data, null, 2),
          "utf-8",
        );

        res.end(
          JSON.stringify({
            success: true,
            message: `Задача ${id} обновлена`,
            data: data[taskIndex],
          }),
        );
      } catch (err) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({ success: false, message: "Ошибка валидации JSON" }),
        );
      }
      return;
    });
  }
  if (method === "PATCH" && urls[1] === "tasks" && urls[2]) {
    const id = parseInt(urls[2]);
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const taskIndex = data.findIndex((el) => el.id === id);

        if (taskIndex === -1) {
          res.statusCode = 404;
          return res.end(
            JSON.stringify({ success: false, message: "Задача не найдена" }),
          );
        }

        const updatedData = JSON.parse(body);

        data[taskIndex] = { ...data[taskIndex], ...updatedData, id };

        fs.writeFileSync(
          "./tasks.json",
          JSON.stringify(data, null, 2),
          "utf-8",
        );

        res.end(
          JSON.stringify({
            success: true,
            message: `Задача ${id} обновлена`,
            data: data[taskIndex],
          }),
        );
      } catch (err) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({ success: false, message: "Ошибка валидации JSON" }),
        );
      }
    });
    return;
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ success: false, message: "Маршрут не найден" }));
});

const PORT = 9876;

server.listen(PORT, () => {
  console.log(`Порт сервера ${PORT}`);
});
