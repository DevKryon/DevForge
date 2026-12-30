
const $ = id => document.getElementById(id);
const number = id => Number($(id).value);
const format = value => Number(value).toLocaleString("en-US", {
  maximumFractionDigits: 2
});
const safeNumber = (value, min = 0) =>
  Number.isFinite(value) && value >= min;

let lastEconomyRows = [];

function showPage(page) {
  document.querySelectorAll(".page").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));

  const target = $(page);
  if (!target) return;

  target.classList.add("active");
  const nav = document.querySelector(`[data-page="${page}"]`);
  if (nav) nav.classList.add("active");

  const titles = {
    dashboard: "Dashboard",
    economy: "Economy Calculator",
    progression: "Progression Simulator",
    rebirth: "Boost & Rebirth",
    gamepass: "Gamepass Calculator",
    profit: "Profit Calculator",
    library: "Config Library"
  };

  $("page-title").textContent = titles[page] || "DevForge";
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});
document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});

function validInputs(ids) {
  for (const id of ids) {
    const input = $(id);
    const value = Number(input.value);
    if (input.value.trim() === "" || !Number.isFinite(value) || value < 0) {
      alert("Please enter valid non-negative numbers in every field.");
      input.focus();
      return false;
    }
  }
  return true;
}

function calculateEconomy() {
  const ids = ["eco-start", "eco-mult", "eco-count", "eco-reward", "eco-reward-mult"];
  if (!validInputs(ids)) return;

  const start = number("eco-start");
  const mult = number("eco-mult");
  const count = number("eco-count");
  const reward = number("eco-reward");
  const rewardMult = number("eco-reward-mult");

  if (!Number.isInteger(count) || count < 1 || count > 500) {
    alert("Number of upgrades must be a whole number between 1 and 500.");
    return;
  }

  let totalCost = 0;
  let totalReward = 0;
  let cost = start;
  let currentReward = reward;
  const rows = [];

  for (let i = 1; i <= count; i++) {
    totalCost += cost;
    totalReward += currentReward;
    rows.push({
      level: i,
      cost,
      spent: totalCost,
      reward: currentReward
    });
    cost *= mult;
    currentReward *= rewardMult;
  }

  lastEconomyRows = rows;
  $("eco-total-cost").textContent = format(totalCost);
  $("eco-total-reward").textContent = format(totalReward);
  $("eco-net").textContent = format(totalReward - totalCost);

  $("eco-table").innerHTML = rows.map(row => `
    <tr>
      <td>${row.level}</td>
      <td>${format(row.cost)}</td>
      <td>${format(row.spent)}</td>
      <td>${format(row.reward)}</td>
    </tr>
  `).join("");

  $("eco-advice").textContent = totalReward >= totalCost
    ? "Rewards are at least as high as the combined upgrade costs in this simplified model. Check whether this is the balance you intended."
    : "Upgrade costs exceed the rewards in this model. Consider whether players earn enough through other gameplay activities.";
}

$("eco-calculate").addEventListener("click", calculateEconomy);

$("eco-export").addEventListener("click", () => {
  if (!lastEconomyRows.length) calculateEconomy();
  if (!lastEconomyRows.length) return;

  const lines = [
    "Level,Cost,Total Spent,Reward",
    ...lastEconomyRows.map(row =>
      [row.level, row.cost, row.spent, row.reward].join(",")
    )
  ];
  downloadCSV("devforge-economy.csv", lines.join("\n"));
});

function calculateProgression() {
  const ids = ["pro-coins", "pro-income", "pro-price", "pro-mult", "pro-levels"];
  if (!validInputs(ids)) return;

  const startingCoins = number("pro-coins");
  const income = number("pro-income");
  const firstPrice = number("pro-price");
  const multiplier = number("pro-mult");
  const levels = number("pro-levels");

  if (income <= 0 || !Number.isInteger(levels) || levels < 1 || levels > 500) {
    alert("Income must be above zero and levels must be a whole number from 1 to 500.");
    return;
  }

  let balance = startingCoins;
  let totalTime = 0;
  let price = firstPrice;
  const rows = [];

  for (let i = 1; i <= levels; i++) {
    const missing = Math.max(0, price - balance);
    const time = missing / income;
    totalTime += time;
    balance = Math.max(0, balance - price) + time * income;
    rows.push({ level: i, price, time });
    price *= multiplier;
  }

  const totalCost = rows.reduce((sum, row) => sum + row.price, 0);
  $("pro-total").textContent = format(totalCost);
  $("pro-time").textContent = formatTime(totalTime);
  $("pro-final").textContent = levels;

  $("pro-table").innerHTML = rows.map(row => `
    <tr>
      <td>${row.level}</td>
      <td>${format(row.price)}</td>
      <td>${formatTime(row.time)}</td>
    </tr>
  `).join("");

  $("pro-advice").textContent = totalTime < 60
    ? "Progression is very fast with these assumptions. Consider whether players will have enough goals to work toward."
    : totalTime > 3600
      ? "Progression takes a long time in this model. Check that the wait feels reasonable for your intended game."
      : "This gives you a baseline estimate. Test it with different income and price multipliers.";
}

$("pro-calculate").addEventListener("click", calculateProgression);

function calculateRebirth() {
  const ids = ["reb-income", "reb-boost", "reb-count", "reb-mult", "reb-duration"];
  if (!validInputs(ids)) return;

  const income = number("reb-income");
  const boost = number("reb-boost");
  const count = number("reb-count");
  const multiplier = number("reb-mult");
  const duration = number("reb-duration");

  if (!Number.isInteger(count) || count > 100) {
    alert("Rebirth count must be a whole number between 0 and 100.");
    return;
  }

  const rebirthMultiplier = Math.pow(multiplier, count);
  const boostedIncome = income * rebirthMultiplier * boost;
  const earnings = boostedIncome * duration;

  $("reb-result").textContent = format(rebirthMultiplier) + "x";
  $("reb-boosted").textContent = format(boostedIncome);
  $("reb-earnings").textContent = format(earnings);

  $("reb-advice").textContent =
    `With ${count} rebirths, the rebirth multiplier is ${format(rebirthMultiplier)}x. ` +
    `During the boost, estimated income is ${format(boostedIncome)} per second.`;
}

$("reb-calculate").addEventListener("click", calculateRebirth);

function calculateGamepass() {
  const ids = ["gp-price", "gp-sales", "gp-fee"];
  if (!validInputs(ids)) return;

  const price = number("gp-price");
  const sales = number("gp-sales");
  const fee = number("gp-fee");

  if (!Number.isInteger(sales) || fee > 100) {
    alert("Purchases must be a whole number and the fee must be between 0 and 100.");
    return;
  }

  const gross = price * sales;
  const feeAmount = gross * fee / 100;
  const net = gross - feeAmount;

  $("gp-gross").textContent = format(gross) + " R$";
  $("gp-fee-result").textContent = format(feeAmount) + " R$";
  $("gp-net").textContent = format(net) + " R$";

  $("gp-advice").textContent =
    `${sales} estimated purchases at ${format(price)} Robux each gives ${format(gross)} Robux gross. ` +
    `After your assumed ${fee}% fee, the estimate is ${format(net)} Robux. Actual transactions can differ.`;
}

$("gp-calculate").addEventListener("click", calculateGamepass);

function calculateProfit() {
  const ids = ["pf-revenue", "pf-dev", "pf-ads", "pf-other"];
  if (!validInputs(ids)) return;

  const revenue = number("pf-revenue");
  const dev = number("pf-dev");
  const ads = number("pf-ads");
  const other = number("pf-other");

  const costs = dev + ads + other;
  const result = revenue - costs;
  const margin = revenue > 0 ? result / revenue * 100 : 0;

  $("pf-costs").textContent = format(costs);
  $("pf-result").textContent = format(result);
  $("pf-margin").textContent = format(margin) + "%";

  $("pf-advice").textContent = result >= 0
    ? "Your estimated revenue is higher than your listed expenses. Remember that this is a simplified estimate."
    : "Your listed expenses are higher than your estimated revenue. Review your assumptions and costs.";
}

$("pf-calculate").addEventListener("click", calculateProfit);

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "—";
  if (seconds < 60) return format(seconds) + " sec";
  if (seconds < 3600) return format(seconds / 60) + " min";
  if (seconds < 86400) return format(seconds / 3600) + " hours";
  return format(seconds / 86400) + " days";
}

function downloadCSV(filename, content) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const STORAGE_KEY = "devforge_configs_v07";

function getConfigs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function collectConfig() {
  const ids = [
    "eco-start", "eco-mult", "eco-count", "eco-reward", "eco-reward-mult",
    "pro-coins", "pro-income", "pro-price", "pro-mult", "pro-levels",
    "reb-income", "reb-boost", "reb-count", "reb-mult", "reb-duration",
    "gp-price", "gp-sales", "gp-fee",
    "pf-revenue", "pf-dev", "pf-ads", "pf-other"
  ];

  return Object.fromEntries(ids.map(id => [id, $(id).value]));
}

function applyConfig(config) {
  Object.entries(config).forEach(([id, value]) => {
    if ($(id)) $(id).value = value;
  });

  calculateEconomy();
  calculateProgression();
  calculateRebirth();
  calculateGamepass();
  calculateProfit();
}

function renderConfigs() {
  const configs = getConfigs();
  $("saved-count").textContent = configs.length;

  if (!configs.length) {
    $("config-list").innerHTML = '<div class="empty-state">No saved configurations yet.</div>';
    return;
  }

  $("config-list").innerHTML = configs.map(config => `
    <div class="config-item">
      <strong>${escapeHTML(config.name)}</strong>
      <div class="config-actions">
        <button class="secondary-btn" data-load="${config.id}">Load</button>
        <button class="secondary-btn" data-delete="${config.id}">Delete</button>
      </div>
    </div>
  `).join("");

  document.querySelectorAll("[data-load]").forEach(button => {
    button.addEventListener("click", () => {
      const selected = getConfigs().find(c => c.id === button.dataset.load);
      if (selected) {
        applyConfig(selected.values);
        showPage("dashboard");
      }
    });
  });

  document.querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", () => {
      const remaining = getConfigs().filter(c => c.id !== button.dataset.delete);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
      renderConfigs();
    });
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

$("save-config").addEventListener("click", () => {
  const name = $("config-name").value.trim();
  if (!name) {
    alert("Please enter a configuration name.");
    return;
  }

  const configs = getConfigs();
  configs.push({
    id: String(Date.now()),
    name,
    values: collectConfig()
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
  $("config-name").value = "";
  renderConfigs();
  alert("Configuration saved on this device.");
});

const presets = {
  balanced: {
    "eco-start": 100, "eco-mult": 1.5, "eco-count": 10,
    "eco-reward": 25, "eco-reward-mult": 1.2,
    "pro-coins": 0, "pro-income": 10, "pro-price": 100,
    "pro-mult": 1.5, "pro-levels": 10,
    "reb-income": 10, "reb-boost": 2, "reb-count": 5,
    "reb-mult": 1.5, "reb-duration": 60,
    "gp-price": 100, "gp-sales": 50, "gp-fee": 30,
    "pf-revenue": 1000, "pf-dev": 100, "pf-ads": 200, "pf-other": 50
  },
  fast: {
    "eco-start": 50, "eco-mult": 1.2, "eco-count": 10,
    "eco-reward": 50, "eco-reward-mult": 1.3,
    "pro-coins": 100, "pro-income": 30, "pro-price": 50,
    "pro-mult": 1.2, "pro-levels": 10,
    "reb-income": 30, "reb-boost": 3, "reb-count": 5,
    "reb-mult": 2, "reb-duration": 120,
    "gp-price": 50, "gp-sales": 100, "gp-fee": 30,
    "pf-revenue": 2000, "pf-dev": 100, "pf-ads": 250, "pf-other": 50
  },
  hardcore: {
    "eco-start": 250, "eco-mult": 2, "eco-count": 15,
    "eco-reward": 10, "eco-reward-mult": 1.05,
    "pro-coins": 0, "pro-income": 5, "pro-price": 250,
    "pro-mult": 1.8, "pro-levels": 15,
    "reb-income": 5, "reb-boost": 1.5, "reb-count": 3,
    "reb-mult": 1.25, "reb-duration": 30,
    "gp-price": 200, "gp-sales": 20, "gp-fee": 30,
    "pf-revenue": 500, "pf-dev": 200, "pf-ads": 150, "pf-other": 100
  }
};

document.querySelectorAll("[data-preset]").forEach(button => {
  button.addEventListener("click", () => {
    applyConfig(presets[button.dataset.preset]);
    alert("Preset loaded.");
  });
});

calculateEconomy();
calculateProgression();
calculateRebirth();
calculateGamepass();
calculateProfit();
renderConfigs();
