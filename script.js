let matchMode = localStorage.getItem("matchMode") || "single";

/*************************************************

* DATA & STORAGE
  *************************************************/
  const STORAGE_KEY = "tournamentTeams";
  let teams = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

/*************************************************

* POINT SYSTEM
  *************************************************/
let placementPointsData = JSON.parse(localStorage.getItem("placementPointsData")) || {
  kill: 1, // ✅ default kill point
  placement: {
    1: 10,
    2: 6, 
    3: 5, 
    4: 4,
    5: 3, 
    6: 2, 
    7: 1, 
    8: 1,
    9: 1, 
    10: 1, 
    11: 1, 
    12: 1,
    13: 1, 
    14: 1, 
    15: 1, 
    16: 1
  }
};

// Save from input
function savePoints() {
  let placement = {};

  for (let i = 1; i <= 16; i++) {
    placement[i] = Number(document.getElementById("p" + i).value) || 0;
  }

  placementPointsData = {
    kill: Number(document.getElementById("kill").value) || 0,
    placement: placement
  };

  localStorage.setItem("placementPointsData", JSON.stringify(placementPointsData));
  alert("Points system updated!");
}

// Use dynamic points
function placementPoints(position) {
  if (position > 16) {
    return 0; 
  }
  return placementPointsData.placement[position] ?? 0;
}

function calculatePoints(kills, position) {
  const killPoints = kills * (placementPointsData.kill || 0);
  const placePoints = placementPoints(position);

  return killPoints + placePoints;
}

window.addEventListener("load", () => {
  document.getElementById("kill").value = placementPointsData.kill;

  for (let i = 1; i <= 16; i++) {
    document.getElementById("p" + i).value =
      placementPointsData.placement[i] ?? 0;
  }
});
const container = document.getElementById("pointsContainer");

container.innerHTML = `
  <div class="point-row">
    <label>Kills</label>
    <input type="number" id="kill">
  </div>
`;

for (let i = 1; i <= 16; i++) {
  container.innerHTML += `
    <div class="point-row">
      <label>${i} Place</label>
      <input type="number" id="p${i}">
    </div>
  `;
}
/*************************************************

* ELEMENT REFERENCES
  *************************************************/
  const singleModeBtn = document.getElementById("singleModeBtn");
  const doubleModeBtn = document.getElementById("doubleModeBtn");

const teamNameInput = document.getElementById("teamNameInput");
const addTeamBtn = document.getElementById("addTeamBtn");
const teamTableBody = document.getElementById("teamTableBody");

const match1Board = document.getElementById("match1Board");
const match2Board = document.getElementById("match2Board");
const match3Board = document.getElementById("match3Board");
const finalBoard  = document.getElementById("finalBoard");

const tabButtons = document.querySelectorAll(".tab-btn");

const leaderboards = {
match1: document.getElementById("leaderboard-match1"),
match2: document.getElementById("leaderboard-match2"),
match3: document.getElementById("leaderboard-match3"),
final:  document.getElementById("leaderboard-final")
};

/*************************************************

* MODE SWITCH
  *************************************************/
  function applyMatchMode() {
  const match2Inputs = document.querySelectorAll('input[data-m="2"]');
  const match3Inputs = document.querySelectorAll('input[data-m="3"]');

  const match2TabBtn = document.querySelector('[data-board="match2"]');
  const match3TabBtn = document.querySelector('[data-board="match3"]');

  if (matchMode === "single") {
  match2Inputs.forEach(i => i.closest("td").style.display = "none");
  match3Inputs.forEach(i => i.closest("td").style.display = "none");

  
   if (match2TabBtn) match2TabBtn.style.display = "none";
   if (match3TabBtn) match3TabBtn.style.display = "none";

   leaderboards.match2.classList.add("hidden");
   leaderboards.match3.classList.add("hidden");
  

  } else {
  match2Inputs.forEach(i => i.closest("td").style.display = "");
  match3Inputs.forEach(i => i.closest("td").style.display = "");

  
   if (match2TabBtn) match2TabBtn.style.display = "";
   if (match3TabBtn) match3TabBtn.style.display = "";
  

  }

  updateTableHeaders();
  }

function setActiveMode(button) {
  document.querySelectorAll(".mode-btn").forEach(btn => {
    btn.classList.remove("active");
  });
  button.classList.add("active");
}

singleModeBtn.onclick = () => {
  matchMode = "single";
  localStorage.setItem("matchMode", matchMode);

  singleModeBtn.classList.add("active");
  doubleModeBtn.classList.remove("active");

  applyMatchMode();
};

doubleModeBtn.onclick = () => {
  matchMode = "double";
  localStorage.setItem("matchMode", matchMode);

  doubleModeBtn.classList.add("active");
  singleModeBtn.classList.remove("active");

  applyMatchMode();
};
function updateTableHeaders() {
document.querySelectorAll('[data-m="2"], [data-m="3"]').forEach(th => {
th.style.display = (matchMode === "single") ? "none" : "";
});
}

/*************************************************

* ADD TEAM
  *************************************************/
  addTeamBtn.onclick = () => {
  const name = teamNameInput.value.trim();

  if (!name) return alert("Enter team name");

  teams.push({
  name,
  match1: { kills: 0, place: 0 },
  match2: { kills: 0, place: 0 },
  match3: { kills: 0, place: 0 }
  });

  teamNameInput.value = "";
  saveAndRender();
  };

/*************************************************

* SAVE + RENDER
  *************************************************/
  function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
  renderTeamTable();
  renderLeaderboards();
  applyMatchMode();
  }

/*************************************************

* TEAM TABLE
  *************************************************/
  function renderTeamTable() {
  teamTableBody.innerHTML = "";

  teams.forEach((team, index) => {
  const row = document.createElement("tr");

  
   row.innerHTML = `
       <td>${index + 1}</td>
       <td>${team.name}</td>

       <td><input type="number" min="0" value="${team.match1.place}" data-i="${index}" data-m="1" data-f="place"></td>
       <td><input type="number" min="0" value="${team.match1.kills}" data-i="${index}" data-m="1" data-f="kills"></td>

       <td><input type="number" min="0" value="${team.match2.place}" data-i="${index}" data-m="2" data-f="place"></td>
       <td><input type="number" min="0" value="${team.match2.kills}" data-i="${index}" data-m="2" data-f="kills"></td>

       <td><input type="number" min="0" value="${team.match3.place}" data-i="${index}" data-m="3" data-f="place"></td>
       <td><input type="number" min="0" value="${team.match3.kills}" data-i="${index}" data-m="3" data-f="kills"></td>

       <td>
         <button onclick="editTeam(${index})">Edit</button>
         <button onclick="deleteTeam(${index})">Delete</button>
       </td>
   `;

   teamTableBody.appendChild(row);
  

  });

  attachInputListeners();
  }

function attachInputListeners() {
document.querySelectorAll("#teamTableBody input").forEach(input => {
input.oninput = e => {
const i = e.target.dataset.i;
const m = e.target.dataset.m;
const f = e.target.dataset.f;


        teams[i][`match${m}`][f] = Number(e.target.value);
        saveAndRender();
    };
});


}

/*************************************************

* DELETE TEAM
  *************************************************/
  function deleteTeam(index) {
    if (!confirm("Delete this team?")) return;
    teams.splice(index, 1);
    saveAndRender();
  }


  function editTeam(index) {
    const newName = prompt("Edit team name:", teams[index].name);
  
    if (newName === null) return; // user pressed cancel
  
    const trimmedName = newName.trim();
  
    if (!trimmedName) {
      alert("Team name cannot be empty");
      return;
    }
  
    teams[index].name = trimmedName;
    saveAndRender();
  }

/*************************************************

* LEADERBOARDS
  *************************************************/
  function renderLeaderboards() {
  renderMatchLeaderboard(1, match1Board);
  renderMatchLeaderboard(2, match2Board);
  renderMatchLeaderboard(3, match3Board);
  renderFinalLeaderboard();
  }

function renderMatchLeaderboard(matchNo, tbody) {
tbody.innerHTML = "";


const sorted = teams.map(team => {
    const match = team[`match${matchNo}`];
    return {
        name: team.name,
        place: match.place,
        kills: match.kills,
        points: calculatePoints(match.kills, match.place)
    };
}).sort((a, b) => b.points - a.points);

const badges = [
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#1a1200" stroke="#f5c518" stroke-width="1.5"/><path d="M9 24 L12 14 L19 20 L26 14 L29 24 Z" fill="#f5c518"/><rect x="9" y="24" width="20" height="4" rx="1" fill="#f5c518"/><circle cx="9" cy="14" r="2" fill="#f5c518"/><circle cx="19" cy="11" r="2" fill="#f5c518"/><circle cx="29" cy="14" r="2" fill="#f5c518"/></svg>`, color: "#f5c518" },
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#141418" stroke="#9ea3b0" stroke-width="1.5"/><path d="M11 22 L19 10 L27 22 Z" fill="none" stroke="#9ea3b0" stroke-width="1.5"/><circle cx="19" cy="10" r="2.5" fill="#9ea3b0"/><circle cx="11" cy="22" r="2.5" fill="#9ea3b0"/><circle cx="27" cy="22" r="2.5" fill="#9ea3b0"/></svg>`, color: "#c0c0c0" },
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#1a0e00" stroke="#cd7f32" stroke-width="1.5"/><path d="M12 26 L12 16 L16 20 L19 12 L22 20 L26 16 L26 26 Z" fill="#cd7f32"/><rect x="12" y="26" width="14" height="3" rx="1" fill="#cd7f32"/></svg>`, color: "#cd7f32" }
];

sorted.forEach((team, index) => {
    const rankCell = index < 3
        ? `<td style="text-align:center"><div style="display:inline-flex;align-items:center;gap:6px;">${badges[index].icon}<span style="font-weight:700;color:${badges[index].color};font-size:15px;">${index + 1}</span></div></td>`
        : `<td>${index + 1}</td>`;
    tbody.innerHTML += `
        <tr>
            ${rankCell}
            <td>${team.name}</td>
            <td>${team.place || "-"}</td>
            <td>${team.kills}</td>
            <td>${team.points}</td>
        </tr>
    `;
});


}

/*************************************************

* FINAL LEADERBOARD (ALL 3 MATCHES)
  *************************************************/
  function renderFinalLeaderboard() {
  finalBoard.innerHTML = "";

  const combined = teams.map(team => {
  const totalKills =
  team.match1.kills +
  team.match2.kills +
  team.match3.kills;

  
   const totalPoints =
       calculatePoints(team.match1.kills, team.match1.place) +
       calculatePoints(team.match2.kills, team.match2.place) +
       calculatePoints(team.match3.kills, team.match3.place);

   return {
       name: team.name,
       kills: totalKills,
       points: totalPoints
   };
  

  }).sort((a, b) => b.points - a.points);

  const finalBadges = [
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#1a1200" stroke="#f5c518" stroke-width="1.5"/><path d="M9 24 L12 14 L19 20 L26 14 L29 24 Z" fill="#f5c518"/><rect x="9" y="24" width="20" height="4" rx="1" fill="#f5c518"/><circle cx="9" cy="14" r="2" fill="#f5c518"/><circle cx="19" cy="11" r="2" fill="#f5c518"/><circle cx="29" cy="14" r="2" fill="#f5c518"/></svg>`, color: "#f5c518" },
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#141418" stroke="#9ea3b0" stroke-width="1.5"/><path d="M11 22 L19 10 L27 22 Z" fill="none" stroke="#9ea3b0" stroke-width="1.5"/><circle cx="19" cy="10" r="2.5" fill="#9ea3b0"/><circle cx="11" cy="22" r="2.5" fill="#9ea3b0"/><circle cx="27" cy="22" r="2.5" fill="#9ea3b0"/></svg>`, color: "#c0c0c0" },
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#1a0e00" stroke="#cd7f32" stroke-width="1.5"/><path d="M12 26 L12 16 L16 20 L19 12 L22 20 L26 16 L26 26 Z" fill="#cd7f32"/><rect x="12" y="26" width="14" height="3" rx="1" fill="#cd7f32"/></svg>`, color: "#cd7f32" }
  ];

  combined.forEach((team, index) => {
    const rankCell = index < 3
        ? `<td style="text-align:center"><div style="display:inline-flex;align-items:center;gap:6px;">${finalBadges[index].icon}<span style="font-weight:700;color:${finalBadges[index].color};font-size:15px;">${index + 1}</span></div></td>`
        : `<td>${index + 1}</td>`;
    finalBoard.innerHTML += `<tr>${rankCell}<td>${team.name}</td><td>${team.kills}</td><td>${team.points}</td></tr>`;
  });
  }

/*************************************************

* TAB SWITCH
  *************************************************/
  tabButtons.forEach(btn => {
  btn.onclick = () => {
  tabButtons.forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  
   Object.values(leaderboards).forEach(lb => lb.classList.add("hidden"));
   leaderboards[btn.dataset.board].classList.remove("hidden");
  

  };
  });

/*************************************************
 * DOWNLOAD MATCH LEADERBOARDS
 *************************************************/
document.querySelectorAll(".download-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const leaderboardId = btn.dataset.capture;

    const leaderboard = document.querySelector(
      `#${leaderboardId} .leaderboard-capture`
    );

    if (!leaderboard) return alert("Leaderboard not found!");

    html2canvas(leaderboard, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#0a0a0a"
    }).then(canvas => {
      const link = document.createElement("a");
      link.download = `${leaderboardId}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    });
  });
});


/*************************************************
 * DOWNLOAD FINAL LEADERBOARD
 *************************************************/
const downloadBtn = document.getElementById("downloadBtn");

if (downloadBtn) {
  downloadBtn.addEventListener("click", () => {
    const capture = document.getElementById("finalCapture");

    if (!capture) {
      alert("Final leaderboard not found!");
      return;
    }

    html2canvas(capture, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#0a0a0a"
    }).then(canvas => {
      const link = document.createElement("a");
      link.download = "final_leaderboard.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    });
  });
}

const entryBtn = document.getElementById("entryViewBtn");
const resultViewBtn = document.getElementById("resultViewBtn");
const slotViewBtn = document.getElementById("slotViewBtn");
const settingsBtn = document.getElementById("settingsBtn");



const leaderboardSection = document.querySelector(".leaderboard-section");
const slotSection = document.getElementById("slotSection");
const inputSection = document.querySelector(".entry");
const leaderboardControls = document.querySelector(".leaderboard-controls");
const matchControls = document.querySelector(".match-controls");
const pointsConfig = document.getElementById("pointsConfig");
const resultControls = document.getElementById("resultControls");

entryBtn.onclick = () => {
    entryBtn.classList.add("active");
    resultViewBtn.classList.remove("active");
    slotViewBtn.classList.remove("active");
    settingsBtn.classList.remove("active");

    leaderboardSection.classList.add("hidden");
    leaderboardControls.classList.add("hidden");
    matchControls.classList.add("hidden");
    inputSection.classList.remove("hidden");
    slotSection.classList.add("hidden");
    pointsConfig.classList.add("hidden");
    resultControls.classList.add("hidden");
};


resultViewBtn.onclick = () => {
    entryBtn.classList.remove("active");
    resultViewBtn.classList.add("active");
    slotViewBtn.classList.remove("active");
    settingsBtn.classList.remove("active");

    leaderboardSection.classList.remove("hidden");
    leaderboardControls.classList.remove("hidden");
    matchControls.classList.remove("hidden");
    inputSection.classList.add("hidden");
    slotSection.classList.add("hidden");
    pointsConfig.classList.add("hidden");
    resultControls.classList.remove("hidden");
};

slotViewBtn.onclick = () => {
    entryBtn.classList.remove("active");
    slotViewBtn.classList.add("active");
    resultViewBtn.classList.remove("active");
    settingsBtn.classList.remove("active");

    leaderboardSection.classList.add("hidden");
    leaderboardControls.classList.add("hidden");
    matchControls.classList.add("hidden");
    inputSection.classList.add("hidden");
    slotSection.classList.remove("hidden");
    pointsConfig.classList.add("hidden");
    resultControls.classList.add("hidden");

    renderSlots(); // 
};

settingsBtn.onclick = () => {
    entryBtn.classList.remove("active");
    settingsBtn.classList.add("active");
    resultViewBtn.classList.remove("active");
    slotViewBtn.classList.remove("active");

    leaderboardSection.classList.add("hidden");
    leaderboardControls.classList.add("hidden");
    matchControls.classList.add("hidden");
    inputSection.classList.add("hidden");
    slotSection.classList.add("hidden");
    pointsConfig.classList.remove("hidden");
    resultControls.classList.add("hidden");
};

function renderSlots() {
    const left = document.getElementById("slotLeft");
    const right = document.getElementById("slotRight");

    left.innerHTML = "";
    right.innerHTML = "";

    teams.forEach((team, index) => {

        const number = (index + 1).toString().padStart(2, "0");

        const slotHTML = `
            <div class="slot-row">

                <div class="slot-number">
                    <svg viewBox="0 0 24 24" preserveAspectRatio="none" class="slot-svg">
                        
                        <defs>
                            <linearGradient id="grad${index}" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stop-color="#12c91b"/>
                                <stop offset="100%" stop-color="#0d420f"/>
                            </linearGradient>
                        </defs>
                        <g transform="rotate(90 12 12)">
                            <path d="M2 0 L22 0 L20 22 L12 25 L4 22 Z"
                            fill="url(#grad${index})"/>
                        </g>
                        <text 
                            x="50%" 
                            y="55%" 
                            text-anchor="middle" 
                            dominant-baseline="middle"
                            fill="white" 
                            font-size="12" 
                            font-weight="bold"
                        >
                            ${number}
                        </text>

                    </svg>
                </div>

                <div class="slot-name">${team.name}</div>

            </div>
        `;

        if (index < Math.ceil(teams.length / 2)) {
            left.innerHTML += slotHTML;
        } else {
            right.innerHTML += slotHTML;
        }
    });
}

const downloadSlotBtn = document.getElementById("downloadSlotBtn");

if (downloadSlotBtn) {
    downloadSlotBtn.addEventListener("click", () => {
        const capture = document.getElementById("slotCapture");

        if (!capture) {
            alert("Slot list not found!");
            return;
        }

        html2canvas(capture, {
            scale: 3,
            useCORS: true,
            backgroundColor: null
        }).then(canvas => {
            const link = document.createElement("a");
            link.download = "slot_list.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
        });
    });
}

const logoInput = document.getElementById("logoInput");
const titleInput = document.getElementById("titleInput");
const subtitleInput = document.getElementById("subtitleInput");
const weekInput = document.getElementById("weekInput");

const posterLogo = document.getElementById("posterLogo");
const posterTitle = document.getElementById("posterTitle");
const posterSubtitle = document.getElementById("posterSubtitle");
const posterWeek = document.getElementById("posterWeek");

const applyPosterBtn = document.getElementById("applyPosterBtn");

applyPosterBtn.addEventListener("click", () => {

    // LOGO
    if (logoInput.value.trim() !== "") {
        posterLogo.src = logoInput.value;
    }

    // TITLE
    if (titleInput.value.trim() !== "") {
        posterTitle.textContent = titleInput.value;
    }

    // SUBTITLE
    if (subtitleInput.value.trim() !== "") {
        posterSubtitle.textContent = subtitleInput.value;
    }

    // WEEK
    if (weekInput.value.trim() !== "") {
        posterWeek.textContent = weekInput.value;
    }

});
/*************************************************
 * MATCH RESULT BANNER CONTROLS
 *************************************************/
const matchIds = ["match1", "match2", "match3", "final"];

document.getElementById("applyResultBtn").addEventListener("click", () => {
    const logo    = document.getElementById("resultLogoInput").value.trim();
    const title   = document.getElementById("resultTitleInput").value.trim();
    const subtitle = document.getElementById("resultSubtitleInput").value.trim();
    const week    = document.getElementById("resultWeekInput").value.trim();

    matchIds.forEach(id => {
        if (logo)     document.getElementById("resultBannerLogo_" + id).src = logo;
        if (title)    document.getElementById("resultBannerTitle_" + id).textContent = title;
        if (subtitle) document.getElementById("resultBannerSubtitle_" + id).textContent = subtitle;
        if (week)     document.getElementById("resultBannerWeek_" + id).textContent = week;
    });
});

/*************************************************

* INIT
  *************************************************/
  if (matchMode === "single") {
  singleModeBtn.classList.add("active");
  doubleModeBtn.classList.remove("active");
} else {
  doubleModeBtn.classList.add("active");
  singleModeBtn.classList.remove("active");
}

  saveAndRender();
  applyMatchMode();