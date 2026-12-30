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
  showLogs();
  showChart();
  event.target.reset();
  setToday();
  alert("Log saved");
});

setToday();
const labels = { food: "Food (g)", water: "Water (ml)", weight: "Weight (kg)", appetite: "Appetite",
  energy: "Energy", stool: "Stool", urination: "Urination", notes: "Notes" };
let reportLogs = [];
let current = 0;

function showCard(animation) {
  const log = reportLogs[current];
  document.querySelector("#report-date").textContent = new Date(log.date + "T00:00").toDateString();
    document.querySelector("#report-jump").value = log.date;
  document.querySelector("#report-msg").textContent = "";

  const list = document.querySelector("#report-details");
  list.replaceChildren();
  Object.entries(labels).forEach(([field, label]) => {
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = log[field] || "—";
    list.append(dt, dd);
  });

  document.querySelector("#report-count").textContent = `${current + 1} of ${reportLogs.length}`;
  document.querySelector("#older").disabled = current === 0;
  document.querySelector("#newer").disabled = current === reportLogs.length - 1;

  const card = document.querySelector("#report-card");
  card.className = "";
  if (animation) {
    void card.offsetWidth; // lets the animation restart
    card.className = animation;
  }
}

function showLogs() {
  reportLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  current = reportLogs.length - 1;
  document.querySelector("#report-empty").hidden = reportLogs.length > 0;
  document.querySelector("#report").hidden = reportLogs.length === 0;
  if (reportLogs.length) showCard();
}

document.querySelector("#older").addEventListener("click", () => {
  current--;
  showCard("from-left");
});
document.querySelector("#newer").addEventListener("click", () => {
  current++;
  showCard("from-right");
});

showLogs();
let weightChart;

function showChart() {
  const select = document.querySelector("#chart-metric");
  const metric = select.value;
  const title = select.options[select.selectedIndex].text;

  const points = logs
    .filter((log) => log[metric] && matchesFilter(log.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  document.querySelector("#chart-empty").hidden = points.length > 0;
  document.querySelector("#chart-box").hidden = points.length === 0;

  if (weightChart) weightChart.destroy();
  if (points.length === 0) return;

  weightChart = new Chart(document.querySelector("#weight-chart"), {
    type: metric === "weight" ? "line" : "bar",
    data: {
      labels: points.map((log) => log.date),
      datasets: [{
        label: title,
        data: points.map((log) => Number(log[metric])),
        borderColor: "#2563eb",
        backgroundColor: "#2563eb"
      }]
    }
  });
}

showChart();
// Report: jump to the picked date
document.querySelector("#report-jump").addEventListener("change", (event) => {
  const picked = event.target.value;
  if (!picked) return;

  const index = reportLogs.findIndex((log) => log.date === picked);
  if (index === -1) {
    document.querySelector("#report-msg").textContent = "No log for that date.";
    return;
  }

  const direction = index < current ? "from-left" : "from-right";
  current = index;
  showCard(direction);
});

// Chart: should this date be shown?
function matchesFilter(date) {
  const mode = document.querySelector("#chart-mode").value;
  if (mode === "all") return true;

  if (mode === "range") {
    const from = document.querySelector("#chart-from").value;
    const to = document.querySelector("#chart-to").value;
    return (!from || date >= from) && (!to || date <= to);
  }

  return date.startsWith(document.querySelector(`#chart-${mode}`).value);
}

// Chart: show the right inputs, then redraw
function updateFilters() {
  const mode = document.querySelector("#chart-mode").value;
  document.querySelectorAll(".chart-filter").forEach((label) => {
    label.hidden = label.dataset.mode !== mode;
  });
  showChart();
}

document.querySelectorAll("#chart-metric, #chart-mode, .chart-filter input").forEach((element) => {  element.addEventListener("input", updateFilters);
});
// Edit: copy the shown log back into the form
document.querySelector("#edit-log").addEventListener("click", () => {
  const log = reportLogs[current];
  logFields.forEach((field) => {
    document.querySelector(`#log-${field}`).value = log[field] || "";
  });

  const form = document.querySelector("#log-form");
  form.closest("details").open = true;
  form.scrollIntoView({ behavior: "smooth" });
});

// Delete: remove the shown log
document.querySelector("#delete-log").addEventListener("click", () => {
  const log = reportLogs[current];
  if (!confirm(`Delete the log for ${log.date}?`)) return;

  const index = logs.findIndex((item) => item.date === log.date);
  logs.splice(index, 1);
  localStorage.setItem("logs", JSON.stringify(logs));
  showLogs();
  showChart();
});