const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const DB_FILE = "./quiz.json";

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
}

let data = JSON.parse(fs.readFileSync(DB_FILE, { encoding: "utf-8" }));

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS, PUT, PATCH, DELETE",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");

  const urls = req.url.split("/");
  const method = req.method;

  if (method === "GET" && urls[1] === "quizzes") {
    const id = urls[2];
    if (id && id.trim() !== "") {
      const quiz = data.find((el) => el.id == id);
      if (!quiz) {
        res.statusCode = 404;
        return res.end(
          JSON.stringify({ success: false, message: "Quiz topilmadi" }),
        );
      }
      return res.end(JSON.stringify({ success: true, data: quiz }));
    }
    return res.end(JSON.stringify({ success: true, data }));
  }

  if (method === "DELETE" && urls[1] === "quizzes" && urls[2]) {
    const id = urls[2];
    const index = data.findIndex((el) => el.id == id);

    if (index === -1) {
      res.statusCode = 404;
      return res.end(
        JSON.stringify({ success: false, message: "ID topilmadi" }),
      );
    }

    data.splice(index, 1);
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return res.end(JSON.stringify({ success: true, message: "O'chirildi" }));
  }

  if (method === "POST" && urls[1] === "quizzes") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const quiz = JSON.parse(body);
        const maxId = data.reduce(
          (max, q) => Math.max(max, Number(q.id) || 0),
          0,
        );

        const newQuiz = {
          id: (maxId + 1).toString(),
          title: quiz.title || "Savolsiz",
          imagePath: quiz.imagePath || "",
          answers: quiz.answers || [],
        };

        data.push(newQuiz);
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
        res.statusCode = 201;
        res.end(JSON.stringify({ success: true, data: newQuiz }));
      } catch (err) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, message: "JSON xatosi" }));
      }
    });
    return;
  }

  if (method === "PUT" && urls[1] === "quizzes" && urls[2]) {
    const id = urls[2];
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const index = data.findIndex((q) => q.id == id);
      if (index === -1) {
        res.statusCode = 404;
        return res.end(
          JSON.stringify({ success: false, message: "Topilmadi" }),
        );
      }
      const updatedQuiz = JSON.parse(body);
      data[index] = { ...updatedQuiz, id };
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
      res.end(JSON.stringify({ success: true, data: data[index] }));
    });
    return;
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ success: false, message: "Marshrut topilmadi" }));
});

const PORT = 3170;
server.listen(PORT, () => {
  console.log(`Quiz server running on port ${PORT}`);
});
