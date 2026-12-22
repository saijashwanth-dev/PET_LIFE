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

const lastVaccine = new Date(2026, 2, 10);
const nextVaccine = getNextDue(lastVaccine, 12);

function getStatus(days) {
  if (days < 0) return `Overdue by ${-days} days`;
  if (days === 0) return "Due today";
  if (days <= 30) return `Due soon: ${days} days left`;
  return `${days} days left`;
}

document.querySelector("#vaccine").textContent =
  `Next vaccine: ${nextVaccine.toDateString()} (${getStatus(getDaysLeft(nextVaccine))})`;