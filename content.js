console.log("[VTOP Bulk] Extension script active");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getMaterialsTable() {
  const tables = document.querySelectorAll("table");
  for (const table of tables) {
    if (table.innerText.includes("Material Detail")) {
      return table;
    }
  }
  return null;
}

function updateButtonCount() {
  const btn = document.getElementById("vtop-bulk-dl-btn");
  if (!btn) return;
  const count = document.querySelectorAll(".vtop-bulk-cb:checked").length;
  btn.textContent = `Download Selected (${count})`;
}

async function downloadSelected() {
  const checked = Array.from(document.querySelectorAll(".vtop-bulk-cb:checked"));
  const btn = document.getElementById("vtop-bulk-dl-btn");

  if (checked.length === 0) {
    alert("Select at least one material first.");
    return;
  }

  btn.disabled = true;

  for (let i = 0; i < checked.length; i++) {
    btn.textContent = `Downloading ${i + 1} / ${checked.length}...`;
    const row = checked[i].closest("tr");
    const lastCell = row.querySelector("td:last-child");
    const downloadTrigger = lastCell?.querySelector("a, button, i, span");

    if (downloadTrigger) {
      downloadTrigger.click();
      await sleep(700);
    }
  }

  btn.disabled = false;
  updateButtonCount();
}

function setupBulkUI() {
  const table = getMaterialsTable();
  if (!table) return;

  // 1. Add top action button once
  if (!document.getElementById("vtop-bulk-dl-btn")) {
    const btn = document.createElement("button");
    btn.id = "vtop-bulk-dl-btn";
    btn.type = "button";
    btn.textContent = "Download Selected (0)";
    btn.style.cssText =
      "margin-bottom: 10px; padding: 6px 14px; background: #198754; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-weight: 600;";
    btn.addEventListener("click", downloadSelected);
    table.parentElement.insertBefore(btn, table);
  }

  // 2. Add Select-All checkbox to table header
  const headerRow = table.querySelector("thead tr");
  if (headerRow && !headerRow.querySelector(".vtop-select-all")) {
    const th = document.createElement("th");
    const selectAll = document.createElement("input");
    selectAll.type = "checkbox";
    selectAll.className = "vtop-select-all";
    selectAll.title = "Select all on this page";
    selectAll.addEventListener("change", (e) => {
      table.querySelectorAll(".vtop-bulk-cb").forEach((cb) => {
        cb.checked = e.target.checked;
      });
      updateButtonCount();
    });
    th.appendChild(selectAll);
    headerRow.prepend(th);
  }

  // 3. Add checkbox to each material row
  const rows = table.querySelectorAll("tbody tr");
  rows.forEach((row) => {
    if (row.querySelector(".vtop-bulk-cb") || row.children.length < 3) return;

    const td = document.createElement("td");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "vtop-bulk-cb";
    cb.addEventListener("change", updateButtonCount);
    td.appendChild(cb);
    row.prepend(td);
  });
}

// Run now and re-run whenever VTOP loads or switches pages via AJAX
setupBulkUI();
const observer = new MutationObserver(() => setupBulkUI());
observer.observe(document.body, { childList: true, subtree: true });
