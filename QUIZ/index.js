"use strict";

const elList = document.querySelector(".quiz-list");
const BASE_URL = "http://localhost:3170/quizzes";

async function showQuizzes(el) {
  const res = await fetch(BASE_URL);
  const result = await res.json();
  console.log(result);

  el.innerHTML = "";

  result.data.forEach((quiz) => {
    const answersHtml = quiz.answers.map(ans => `
      <li style="color: ${ans.is_correct ? 'green' : 'black'}">
        ${ans.answer_title}
      </li>
    `).join("");

    const elItem = `
      <div class="quiz-item" style="margin-bottom: 20px; border-bottom: 1px solid #ccc;">
        <h3>${quiz.id}. ${quiz.title}</h3>
        <ul>${answersHtml}</ul>
        <button onclick="deleteQuiz('${quiz.id}')">O'chirish</button>
      </div>
    `;

    el.insertAdjacentHTML("beforeend", elItem);
  });
}

window.deleteQuiz = async (id) => {
  if (confirm("O'chirilsinmi?")) {
    await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    showQuizzes(elList); 
  }
};

showQuizzes(elList);
