"use strick";

const elList = document.querySelector(".tasks-list");

const BASE_URL = "http://localhost:9876";

async function showTasks(el) {
  const res = await fetch(`${BASE_URL}/tasks`);
  const data = await res.json();

  console.log(data);

  data.data.forEach((ts) => {
    const content = `${ts.id} - ${ts.title}`;
    const elItem = `<li>${ts.completed ? content : `<s>${content}</s>`}</li>`;
  
    el.insertAdjacentHTML("beforeend", elItem);
  });
}

showTasks(elList);

