const addMatchBtn = document.getElementById("add-match-btn");
const matchDate = document.getElementById("match-date");
const matchTime = document.getElementById("match-time");
const player1 = document.getElementById("player-1");
const player2 = document.getElementById("player-2");
const saveMatchBtn = document.getElementById("save-match-btn");
const createSetBtn = document.getElementById("create-set-btn");
const dateSelect = document.getElementById("date-select");

addMatchBtn.addEventListener("click", generateMatchCard);
saveMatchBtn.addEventListener("click", saveMatchCard);
createSetBtn.addEventListener("click", createSets);
dateSelect.addEventListener("change", renderSelectDateMatch);

function generateMatchCard() {
  const matchCard = document.getElementById("match-card");
  const noDrawMessage = document.getElementById("draw-msg");
  noDrawMessage.style.display = "none";
  matchCard.style.display = "flex";
  addMatchBtn.style.display = "none";
}

function createSets() {
  const matchSets = document.getElementById("match-sets");
  const gamesSets = document.createElement("div");
  gamesSets.setAttribute("class", "games-sets");

  const player1Set = document.createElement("select");
  player1Set.setAttribute("class", "p1-set-select");
  for (let i = 0; i < 8; i++) {
    const i1Option = document.createElement("option");
    i1Option.setAttribute("value", i);
    i1Option.innerText = `${i}`;
    player1Set.appendChild(i1Option);
  }

  const player2Set = document.createElement("select");
  player2Set.setAttribute("class", "p2-set-select");
  for (let i = 0; i < 8; i++) {
    const i2Option = document.createElement("option");
    i2Option.setAttribute("value", i);
    i2Option.innerText = `${i}`;
    player2Set.appendChild(i2Option);
  }

  matchSets.appendChild(gamesSets);
  gamesSets.appendChild(player1Set);
  gamesSets.appendChild(player2Set);
}

function saveMatchCard() {
  const matchCard = document.getElementById("match-card");

  const dateTime = matchDate.value + " " + matchTime.value;
  const dateMatch = new Date(dateTime);

  const p1Sets = document.getElementsByClassName("p1-set-select");
  const p1Games = [];
  for (let i = 0; i < p1Sets.length; i++) {
    p1Games.push(Number(p1Sets[i].value));
  }

  const p2Sets = document.getElementsByClassName("p2-set-select");
  const p2Games = [];
  for (let i = 0; i < p2Sets.length; i++) {
    p2Games.push(Number(p2Sets[i].value));
  }

  if (
    !matchDate.value ||
    !matchTime.value ||
    !player1.value ||
    !player2.value ||
    player1.value === player2.value
  ) {
    return;
  }

  if (p1Games.length === 0 || p2Games.length === 0) {
    return;
  }

  for (let i = 0; i < p1Games.length; i++) {
    let isValidSet = false;
    let isValidTiebreak = false;

    if (
      (p1Games[i] === 6 && p2Games[i] < 6) ||
      (p1Games[i] < 6 && p2Games[i] === 6)
    ) {
      isValidSet = true;
    }

    if (
      (p1Games[i] === 7 && p2Games[i] === 6) ||
      (p1Games[i] === 6 && p2Games[i] === 7)
    ) {
      isValidTiebreak = true;
    }

    if (!isValidSet && !isValidTiebreak) return;
  }

  const match = {
    date: dateMatch.getTime(),
    p1: player1.value,
    p2: player2.value,
    p1Sets: p1Games,
    p2Sets: p2Games,
  };

  const setsWon = countSetsWon(match);

  if (setsWon.player1Wins === setsWon.player2Wins) {
    const noDrawMessage = document.getElementById("draw-msg");
    noDrawMessage.style.display = "inline";
    return;
  }

  matchCard.style.display = "none";
  addMatchBtn.style.display = "inline";

  if (localStorage.getItem("matches") === null) {
    localStorage.setItem("matches", JSON.stringify([]));
  }

  const matches = JSON.parse(localStorage.getItem("matches"));

  matches.push(match);

  localStorage.setItem("matches", JSON.stringify(matches));

  sortMatchesCards(matches);

  const dayKey = dateFormatting(match.date);

  dateSelect.value = dayKey;

  renderSelectDateMatch();

  matchDate.value = "";
  matchTime.value = "";
  player1.value = "";
  player2.value = "";

  const matchSets = document.getElementById("match-sets");
  matchSets.innerHTML = "";

  updateLeaderboard(matches);
}

function renderMatchCard(
  timestamp,
  player1,
  player2,
  player1Sets,
  player2Sets,
) {
  const matchHistory = document.getElementById("match-history");
  const matchSaved = document.createElement("div");
  matchSaved.setAttribute("class", "match-saved");
  const matchTimestamp = document.createElement("p");
  matchTimestamp.innerText = new Date(timestamp);
  const playersSaved = document.createElement("div");
  playersSaved.setAttribute("class", "players-saved");
  const player1Saved = document.createElement("p");
  player1Saved.innerText = player1;
  const player2Saved = document.createElement("p");
  player2Saved.innerText = player2;
  const playerSetsContainer = document.createElement("div");
  playerSetsContainer.setAttribute("class", "sets-saved");
  const player1SetsContainer = document.createElement("div");
  player1SetsContainer.setAttribute("class", "set-p1-saved");
  for (let i = 0; i < player1Sets.length; i++) {
    const player1SetsSaved = document.createElement("p");
    player1SetsSaved.innerText = player1Sets[i];
    player1SetsContainer.appendChild(player1SetsSaved);
  }

  const player2SetsContainer = document.createElement("div");
  player2SetsContainer.setAttribute("class", "set-p2-saved");
  for (let i = 0; i < player2Sets.length; i++) {
    const player2SetsSaved = document.createElement("p");
    player2SetsSaved.innerText = player2Sets[i];
    player2SetsContainer.appendChild(player2SetsSaved);
  }

  matchHistory.appendChild(matchSaved);
  matchSaved.appendChild(matchTimestamp);
  matchSaved.appendChild(playersSaved);
  playersSaved.appendChild(player1Saved);
  playersSaved.appendChild(player2Saved);
  matchSaved.appendChild(playerSetsContainer);
  playerSetsContainer.appendChild(player1SetsContainer);
  playerSetsContainer.appendChild(player2SetsContainer);
}

function renderSelectDateMatch() {
  const matches = JSON.parse(localStorage.getItem("matches"));

  const matchHistory = document.getElementById("match-history");

  matchHistory.innerHTML = "";

  if (matches.length === 0) {
    const emptyMatchesMsg = document.createElement("p");
    emptyMatchesMsg.innerText = "No matches yet.";
    matchHistory.appendChild(emptyMatchesMsg);
    return;
  }

  matches.sort(compareDates);

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];

    const dayKey = dateFormatting(match.date);

    if (dateSelect.value === dayKey) {
      renderMatchCard(
        match.date,
        match.p1,
        match.p2,
        match.p1Sets,
        match.p2Sets,
      );
    }
  }
}

function compareDates(a, b) {
  return b.date - a.date;
}

function rankPlayers(a, b) {
  if (a.wins !== b.wins) {
    return b.wins - a.wins;
  } else if (a.wins === b.wins && a.losses !== b.losses) {
    return a.losses - b.losses;
  } else if (a.wins === b.wins && a.losses === b.losses) {
    return a.name.localeCompare(b.name);
  }
}

function sortMatchesCards(savedMatches) {
  if (savedMatches.length === 0) {
    return;
  }

  savedMatches.sort(compareDates);

  dateSelect.innerHTML = "";

  const uniqueDates = [];

  for (let i = 0; i < savedMatches.length; i++) {
    const match = savedMatches[i];

    const dayKey = dateFormatting(match.date);

    if (!uniqueDates.includes(dayKey)) {
      uniqueDates.push(dayKey);
    }
  }

  for (let i = 0; i < uniqueDates.length; i++) {
    const dateOption = document.createElement("option");
    dateOption.setAttribute("value", uniqueDates[i]);
    dateOption.innerText = `${uniqueDates[i]}`;
    dateSelect.appendChild(dateOption);
  }
}

function dateFormatting(timestamp) {
  const matchDateSaved = new Date(timestamp);
  const matchDay = matchDateSaved.getDate();
  const matchMonth = matchDateSaved.getMonth() + 1;
  const matchYear = matchDateSaved.getFullYear();

  const dateMatchFormat =
    matchYear +
    "-" +
    String(matchMonth).padStart(2, "0") +
    "-" +
    String(matchDay).padStart(2, "0");
  return dateMatchFormat;
}

function countSetsWon(matchChecked) {
  let p1SetWins = 0;
  let p2SetWins = 0;

  for (let i = 0; i < matchChecked.p1Sets.length; i++) {
    if (matchChecked.p1Sets[i] > matchChecked.p2Sets[i]) {
      p1SetWins += 1;
    } else if (matchChecked.p2Sets[i] > matchChecked.p1Sets[i]) {
      p2SetWins += 1;
    }
  }

  const playersWins = {
    player1Wins: p1SetWins,
    player2Wins: p2SetWins,
  };

  return playersWins;
}

function updateLeaderboard(savedMatches) {
  const stats = {};

  for (let i = 0; i < savedMatches.length; i++) {
    const match = savedMatches[i];

    if (!stats[match.p1]) {
      stats[match.p1] = { wins: 0, losses: 0, played: 0 };
    }
    if (!stats[match.p2]) {
      stats[match.p2] = { wins: 0, losses: 0, played: 0 };
    }
    stats[match.p1].played += 1;
    stats[match.p2].played += 1;

    const setsWon = countSetsWon(match);

    if (setsWon.player1Wins > setsWon.player2Wins) {
      stats[match.p1].wins += 1;
      stats[match.p2].losses += 1;
    } else if (setsWon.player2Wins > setsWon.player1Wins) {
      stats[match.p2].wins += 1;
      stats[match.p1].losses += 1;
    }
  }

  const rankedPlayers = getRankedPlayers(stats);

  renderLeaderboardTable(rankedPlayers);

  renderPodium(rankedPlayers);
}

function getRankedPlayers(statsObject) {
  const statsEntries = Object.entries(statsObject);
  const mappedArr = statsEntries.map((entry) => ({
    name: entry[0],
    wins: entry[1].wins,
    losses: entry[1].losses,
    played: entry[1].played,
  }));

  mappedArr.sort(rankPlayers);

  return mappedArr;
}

function renderLeaderboardTable(ranking) {
  const leaderboardBody = document.getElementById("leaderboard-body");
  leaderboardBody.innerHTML = "";

  for (let i = 0; i < ranking.length; i++) {
    const tableRow = document.createElement("tr");
    const rankPlayerCell = document.createElement("td");
    rankPlayerCell.setAttribute("class", "rank-col");
    rankPlayerCell.innerText = i + 1;

    const playerNameCell = document.createElement("td");
    playerNameCell.innerText = ranking[i].name;

    const playerWinsCell = document.createElement("td");
    playerWinsCell.setAttribute("class", "wins-col");
    playerWinsCell.innerText = ranking[i].wins;

    const playerLossesCell = document.createElement("td");
    playerLossesCell.setAttribute("class", "losses-col");
    playerLossesCell.innerText = ranking[i].losses;

    const playerPlayedCell = document.createElement("td");
    playerPlayedCell.setAttribute("class", "played-col");
    playerPlayedCell.innerText = ranking[i].played;

    leaderboardBody.appendChild(tableRow);
    tableRow.appendChild(rankPlayerCell);
    tableRow.appendChild(playerNameCell);
    tableRow.appendChild(playerWinsCell);
    tableRow.appendChild(playerLossesCell);
    tableRow.appendChild(playerPlayedCell);
  }
}

function renderPodium(ranking) {
  const podium = document.getElementById("podium");
  podium.innerHTML = "";

  const podiumPlayers = ranking.slice(0, 3);

  for (let i = 0; i < podiumPlayers.length; i++) {
    const position = document.createElement("li");
    position.innerText = podiumPlayers[i].name;

    podium.appendChild(position);
  }
}

function onLoad() {
  if (localStorage.getItem("matches") === null) {
    localStorage.setItem("matches", JSON.stringify([]));
  }

  const matches = JSON.parse(localStorage.getItem("matches"));

  sortMatchesCards(matches);
  renderSelectDateMatch();
  updateLeaderboard(matches);
}

onLoad();
