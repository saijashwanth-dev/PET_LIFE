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

const treatments = [
  { name: "Vaccine", last: new Date(2026, 2, 10), gap: 12 },
  { name: "Deworming", last: new Date(2026, 9, 5), gap: 3 },
  { name: "Tick/flea", last: new Date(2026, 10, 15), gap: 1 }
];

function showDues(list) {
  const ul = document.querySelector("#dues");
  list.forEach((item) => {
    const next = getNextDue(item.last, item.gap);
    const li = document.createElement("li");
    li.textContent = `${item.name}: ${next.toDateString()} (${getStatus(getDaysLeft(next))})`;
    const days = getDaysLeft(next);
    li.className = days < 0 ? "overdue" : days <= 30 ? "soon" : "ok";
    ul.appendChild(li);
  });
}

showDues(treatments);
