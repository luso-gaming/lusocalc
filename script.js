let matchMode = localStorage.getItem("matchMode") || "single";

/*************************************************

* DATA & STORAGE
  *************************************************/
  const STORAGE_KEY = "tournamentTeams";
  function loadJSON(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v ?? fallback;
    } catch (e) {
      return fallback;
    }
  }

  let teams = loadJSON(STORAGE_KEY, []);
  if (!Array.isArray(teams)) teams = [];
  const cleanMatch = m => ({ kills: Math.max(0, Math.floor(Number(m && m.kills)) || 0), place: Math.max(0, Math.floor(Number(m && m.place)) || 0) });
  teams = teams
    .filter(t => t && typeof t.name === "string")
    .map(t => ({ name: t.name, match1: cleanMatch(t.match1), match2: cleanMatch(t.match2), match3: cleanMatch(t.match3) }));

/*************************************************

* POINT SYSTEM
  *************************************************/
let placementPointsData = loadJSON("placementPointsData", null) || {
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
  renderLeaderboards();
  toast("Points system updated", "success");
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

   const activeTab = document.querySelector(".tab-btn.active");
   if (activeTab && ["match2", "match3"].includes(activeTab.dataset.board)) {
     document.querySelector('[data-board="match1"]').click();
   }
  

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

  const nameErr = nameError(name);
  if (nameErr) { toast(nameErr, "error"); teamNameInput.focus(); return; }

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
  renderStats();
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
       <td>${escapeHtml(team.name)}</td>

       <td data-label="M1 Place"><input type="number" min="0" value="${team.match1.place}" data-i="${index}" data-m="1" data-f="place"></td>
       <td data-label="M1 Kills"><input type="number" min="0" value="${team.match1.kills}" data-i="${index}" data-m="1" data-f="kills"></td>

       <td data-label="M2 Place"><input type="number" min="0" value="${team.match2.place}" data-i="${index}" data-m="2" data-f="place"></td>
       <td data-label="M2 Kills"><input type="number" min="0" value="${team.match2.kills}" data-i="${index}" data-m="2" data-f="kills"></td>

       <td data-label="M3 Place"><input type="number" min="0" value="${team.match3.place}" data-i="${index}" data-m="3" data-f="place"></td>
       <td data-label="M3 Kills"><input type="number" min="0" value="${team.match3.kills}" data-i="${index}" data-m="3" data-f="kills"></td>

       <td>
         <button onclick="editTeam(${index})">Edit</button>
         <button onclick="deleteTeam(${index})">Delete</button>
       </td>
   `;

   teamTableBody.appendChild(row);
  

  });

  attachInputListeners();
  validatePlaces();
  }

function attachInputListeners() {
document.querySelectorAll("#teamTableBody input").forEach(input => {
input.oninput = e => {
const i = e.target.dataset.i;
const m = e.target.dataset.m;
const f = e.target.dataset.f;


        teams[i][`match${m}`][f] = Math.max(0, Math.floor(Number(e.target.value)) || 0);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
        renderLeaderboards();
        validatePlaces();
        renderStats();
    };
});


}

/*************************************************

* DELETE TEAM
  *************************************************/
  async function deleteTeam(index) {
    if (!(await uiConfirm(`Delete "${teams[index].name}"? The team and all its results will be removed.`, { title: "Delete team", okText: "Delete", danger: true }))) return;
    teams.splice(index, 1);
    saveAndRender();
  }


  async function editTeam(index) {
    const current = teams[index].name;
    const newName = await openModal({
      title: "Edit team name",
      input: true,
      value: current,
      okText: "Save",
      validate: v => nameError(v, index)
    });
    if (newName === null || newName === current) return;
    teams[index].name = newName;
    saveAndRender();
    toast("Team renamed", "success");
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

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// A team named "--" is an empty / management slot: it never appears on leaderboards
function isEmptySlot(team) {
  return String(team.name).trim() === "--";
}

const RANK_BADGES = [
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#1a1200" stroke="#f5c518" stroke-width="1.5"/><path d="M9 24 L12 14 L19 20 L26 14 L29 24 Z" fill="#f5c518"/><rect x="9" y="24" width="20" height="4" rx="1" fill="#f5c518"/><circle cx="9" cy="14" r="2" fill="#f5c518"/><circle cx="19" cy="11" r="2" fill="#f5c518"/><circle cx="29" cy="14" r="2" fill="#f5c518"/></svg>`, color: "#f5c518" },
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#141418" stroke="#9ea3b0" stroke-width="1.5"/><path d="M11 22 L19 10 L27 22 Z" fill="none" stroke="#9ea3b0" stroke-width="1.5"/><circle cx="19" cy="10" r="2.5" fill="#9ea3b0"/><circle cx="11" cy="22" r="2.5" fill="#9ea3b0"/><circle cx="27" cy="22" r="2.5" fill="#9ea3b0"/></svg>`, color: "#c0c0c0" },
    { icon: `<svg width="22" height="22" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="19" r="17" fill="#1a0e00" stroke="#cd7f32" stroke-width="1.5"/><path d="M12 26 L12 16 L16 20 L19 12 L22 20 L26 16 L26 26 Z" fill="#cd7f32"/><rect x="12" y="26" width="14" height="3" rx="1" fill="#cd7f32"/></svg>`, color: "#cd7f32" }
];

function rankCellHTML(index) {
  if (index < 3) {
    const b = RANK_BADGES[index];
    return `<td style="text-align:center"><div style="display:inline-flex;align-items:center;gap:6px;">${b.icon}<span style="font-weight:700;color:${b.color};font-size:15px;">${index + 1}</span></div></td>`;
  }
  return `<td>${index + 1}</td>`;
}

// Tie-break: points -> kills -> better (lower) placement -> entry order.
// A placement of 0 means "not entered", so it ranks below any real placement.
function sortEntries(a, b) {
  if (b.points !== a.points) return b.points - a.points;
  if (b.kills !== a.kills) return b.kills - a.kills;
  if (a.place !== b.place) {
    const ap = a.place > 0 ? a.place : Infinity;
    const bp = b.place > 0 ? b.place : Infinity;
    return ap - bp;
  }
  return a.order - b.order;
}

function renderMatchLeaderboard(matchNo, tbody) {
  const rows = teams
    .map((team, order) => ({ team, order }))
    .filter(({ team }) => !isEmptySlot(team))
    .map(({ team, order }) => {
      const m = team[`match${matchNo}`];
      return { name: team.name, place: m.place, kills: m.kills, points: calculatePoints(m.kills, m.place), order };
    })
    .sort(sortEntries);

  tbody.innerHTML = rows.map((t, i) => `
    <tr>
      ${rankCellHTML(i)}
      <td>${escapeHtml(t.name)}</td>
      <td>${t.place || "-"}</td>
      <td>${t.kills}</td>
      <td>${t.points}</td>
    </tr>`).join("");
}

function renderFinalLeaderboard() {
  const rows = teams
    .map((team, order) => ({ team, order }))
    .filter(({ team }) => !isEmptySlot(team))
    .map(({ team, order }) => ({
      name: team.name,
      kills: team.match1.kills + team.match2.kills + team.match3.kills,
      points:
        calculatePoints(team.match1.kills, team.match1.place) +
        calculatePoints(team.match2.kills, team.match2.place) +
        calculatePoints(team.match3.kills, team.match3.place),
      order
    }))
    .sort(sortEntries);

  finalBoard.innerHTML = rows.map((t, i) =>
    `<tr>${rankCellHTML(i)}<td>${escapeHtml(t.name)}</td><td>${t.kills}</td><td>${t.points}</td></tr>`
  ).join("");
}

// Highlights duplicate placements and placements bigger than the number of slots
function validatePlaces() {
  const limit = teams.length;
  [1, 2, 3].forEach(m => {
    const seen = {};
    teams.forEach(t => {
      if (isEmptySlot(t)) return;
      const p = t[`match${m}`].place;
      if (p > 0) seen[p] = (seen[p] || 0) + 1;
    });
    document.querySelectorAll(`#teamTableBody input[data-m="${m}"][data-f="place"]`).forEach(inp => {
      const t = teams[Number(inp.dataset.i)];
      const p = t[`match${m}`].place;
      const tooHigh = p > limit;
      const dup = !isEmptySlot(t) && p > 0 && seen[p] > 1;
      inp.classList.toggle("invalid", tooHigh || dup);
      inp.title = tooHigh ? "Placement is higher than the number of slots" : dup ? "Another team has this placement in this match" : "";
    });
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

    if (!leaderboard) return toast("Leaderboard not found!");

    html2canvas(leaderboard, {
      scale: 2,
      useCORS: true,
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
      toast("Final leaderboard not found!");
      return;
    }

    html2canvas(capture, {
      scale: 2,
      useCORS: true,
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

                <div class="slot-name">${escapeHtml(team.name)}</div>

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
            toast("Slot list not found!");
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

/*************************************************
 * REMOVE POINTS FROM ALL TEAMS
 *************************************************/
const resetPointsBtn = document.getElementById("resetPointsBtn");
const resetScope = document.getElementById("resetScope");

resetPointsBtn.addEventListener("click", async () => {
  if (teams.length === 0) return toast("No teams to reset.");

  const scope = resetScope.value;
  const label = scope === "all" ? "ALL matches" : resetScope.options[resetScope.selectedIndex].text;

  if (!(await uiConfirm("Remove points (place + kills) from every team for " + label + "?\nTeam names and slots will stay.", { title: "Remove points", okText: "Remove points", danger: true }))) return;

  const keys = scope === "all" ? ["match1", "match2", "match3"] : [scope];

  teams.forEach(team => {
    keys.forEach(k => { team[k] = { kills: 0, place: 0 }; });
  });

  saveAndRender();
  toast("Points removed from all teams", "success");
});


/*************************************************
 * IN-PAGE DIALOGS, TOASTS & NAME RULES
 *************************************************/
function nameKey(n) { return String(n).trim().toLowerCase().replace(/\s+/g, " "); }

// Team names must be unique (case/spacing ignored). "--" empty slots may repeat.
function nameError(name, ignoreIndex = -1) {
  const n = String(name).trim();
  if (!n) return "Team name cannot be empty.";
  if (n === "--") return "";
  const dup = teams.some((t, i) => i !== ignoreIndex && !isEmptySlot(t) && nameKey(t.name) === nameKey(n));
  return dup ? `A team named "${n}" already exists.` : "";
}

function toast(message, type = "info") {
  let box = document.getElementById("toastBox");
  if (!box) {
    box = document.createElement("div");
    box.id = "toastBox";
    box.setAttribute("aria-live", "polite");
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 250); }, 3200);
}

function openModal(opts) {
  return new Promise(resolve => {
    const prev = document.activeElement;
    const ov = document.createElement("div");
    ov.className = "modal-overlay";
    ov.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <h3 id="modalTitle">${escapeHtml(opts.title || "")}</h3>
        ${opts.message ? `<p class="modal-msg">${escapeHtml(opts.message)}</p>` : ""}
        ${opts.input ? `<input type="text" class="modal-input" maxlength="60" value="${escapeHtml(opts.value || "")}"><div class="modal-error" role="alert"></div>` : ""}
        <div class="modal-actions">
          <button type="button" class="modal-cancel">${opts.cancelText || "Cancel"}</button>
          <button type="button" class="modal-ok${opts.danger ? " danger" : ""}">${opts.okText || "OK"}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    const input = ov.querySelector(".modal-input");
    const err = ov.querySelector(".modal-error");
    const ok = ov.querySelector(".modal-ok");
    const cancel = ov.querySelector(".modal-cancel");

    const close = value => {
      document.removeEventListener("keydown", onKey);
      ov.remove();
      if (prev && prev.focus) prev.focus();
      resolve(value);
    };
    const submit = () => {
      if (!input) return close(true);
      const v = input.value.trim();
      const e = opts.validate ? opts.validate(v) : "";
      if (e) { err.textContent = e; input.classList.add("invalid"); input.focus(); return; }
      close(v);
    };
    const onKey = e => {
      if (e.key === "Escape") close(input ? null : false);
      else if (e.key === "Enter" && document.activeElement !== cancel) { e.preventDefault(); submit(); }
    };

    document.addEventListener("keydown", onKey);
    ok.addEventListener("click", submit);
    cancel.addEventListener("click", () => close(input ? null : false));
    ov.addEventListener("mousedown", e => { if (e.target === ov) close(input ? null : false); });
    if (input) { input.addEventListener("input", () => { err.textContent = ""; input.classList.remove("invalid"); }); input.focus(); input.select(); }
    else ok.focus();
  });
}

function uiConfirm(message, o = {}) {
  return openModal({ title: o.title || "Please confirm", message, okText: o.okText, danger: o.danger });
}

function renderStats() {
  const live = teams.filter(t => !isEmptySlot(t));
  const done = live.filter(t => [1, 2, 3].some(m => t[`match${m}`].place > 0)).length;
  const box = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`;
  document.getElementById("statsBar").innerHTML =
    box(teams.length, "Total slots") + box(live.length, "Teams playing") + box(done + "/" + live.length, "Results in");
}
renderStats();

// Start on the Entry view (hides leaderboards until Match Result is opened)
entryBtn.onclick();