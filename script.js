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