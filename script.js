function getAge(birthday) {
  const today = new Date();
  let years = today.getFullYear() - birthday.getFullYear();
  let months = today.getMonth() - birthday.getMonth();

  if (today.getDate() < birthday.getDate()) months--;
  if (months < 0) {
    years--;
    months += 12;
  }

  return `${years} years, ${months} months`;
}

const birthday = new Date(2022, 0, 25);
document.querySelector("#age").textContent = `Age: ${getAge(birthday)}`;

function getNextDue(lastDate, gapMonths) {
  const nextDate = new Date(lastDate);
  nextDate.setMonth(nextDate.getMonth() + gapMonths);
  return nextDate;
}

function getDaysLeft(dueDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((dueDate - today) / msPerDay);
}

function getStatus(days) {
  if (days < 0) return `Overdue by ${-days} days`;
  if (days === 0) return "Due today";
  if (days <= 30) return `Due soon: ${days} days left`;
  return `${days} days left`;
}

const saved = JSON.parse(localStorage.getItem("treatments"));

const treatments = saved
  ? saved.map((item) => ({ name: item.name, due: new Date(item.due) }))
  : [
    { name: "Vaccine", due: new Date(2027, 2, 10) },
    { name: "Deworming", due: new Date(2027, 0, 5) },
    { name: "Tick/flea", due: new Date(2026, 11, 15) }
  ];

function showDues(list) {
  const ul = document.querySelector("#dues");
  ul.replaceChildren();
  list.forEach((item, index) => {
    const next = item.due;
    const li = document.createElement("li");
    const days = getDaysLeft(next);
    li.textContent = `${item.name}: ${next.toDateString()} (${getStatus(days)})`;
    li.className = days < 0 ? "overdue" : days <= 30 ? "soon" : "ok";

    const button = document.createElement("button");
    button.textContent = "Delete";
    button.addEventListener("click", () => {
      if (!confirm(`Delete ${item.name}?`)) return;
      list.splice(index, 1);
      localStorage.setItem("treatments", JSON.stringify(list));
      showDues(list);
    });

    const doneButton = document.createElement("button");
    doneButton.textContent = "Done";
    doneButton.addEventListener("click", () => {
      completed.push({ name: item.name, doneOn: new Date().toDateString() });
      list.splice(index, 1);
      localStorage.setItem("completed", JSON.stringify(completed));
      localStorage.setItem("treatments", JSON.stringify(list));
      showDues(list);
      showCompleted();
    });

    li.append(" ", doneButton, " ", button);
    ul.appendChild(li);
  });
}

showDues(treatments);

document.querySelector("#treatment-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.querySelector("#name").value;
  const due = new Date(document.querySelector("#due").value + "T00:00");

  treatments.push({ name, due });
  localStorage.setItem("treatments", JSON.stringify(treatments));
  showDues(treatments);
  event.target.reset();
});

const completed = JSON.parse(localStorage.getItem("completed")) || [];

function showCompleted() {
  const ul = document.querySelector("#completed");
  ul.replaceChildren();
  completed.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.name}: done on ${item.doneOn}`;
    ul.appendChild(li);
  });
}

showCompleted();

const logs = JSON.parse(localStorage.getItem("logs")) || [];
const logFields = ["date", "food", "water", "weight", "appetite", "energy", "stool", "urination", "notes"];

function setToday() {
  document.querySelector("#log-date").value = new Date().toLocaleDateString("en-CA");
}

document.querySelector("#log-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const entry = {};
  logFields.forEach((field) => {
    entry[field] = document.querySelector(`#log-${field}`).value;
  });

  const index = logs.findIndex((log) => log.date === entry.date);
  if (index === -1) {
    logs.push(entry);
  } else {
    if (!confirm("A log for this date exists. Replace it?")) return;
    logs[index] = entry;
  }

  localStorage.setItem("logs", JSON.stringify(logs));
  event.target.reset();
  setToday();
  alert("Log saved");
});

setToday();