const STORAGE_KEY = "stationery_inventory_items_v1";
const CSV_FILE_PATH = "./stationery_dummy_data.csv";

function parseCsvText(csvText) {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length <= 1) return [];

  const result = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    if (cols.length < 6) continue;

    result.push({
      "管理番号": cols[0].trim(),
      "メーカー名": cols[1].trim(),
      "製品名": cols[2].trim(),
      "製品番号": cols[3].trim(),
      "単価": Number(cols[4].trim()),
      "在庫数": Number(cols[5].trim())
    });
  }
  return result;
}

async function fetchCsvItems() {
  const response = await fetch(CSV_FILE_PATH, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`CSVファイルの読み込みに失敗しました（HTTP ${response.status}）`);
  }
  const text = await response.text();
  return parseCsvText(text);
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

async function loadItems(forceResetFromCsv = false) {
  if (!forceResetFromCsv) {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch (_) {
        // 破損時はCSVから再読み込み
      }
    }
  }

  const csvItems = await fetchCsvItems();
  saveItems(csvItems);
  return csvItems;
}

function validateItemData(data) {
  const errors = [];
  const invalidFields = {};

  if (!data["管理番号"]) {
    errors.push("管理番号を入力してください。");
    invalidFields["管理番号"] = true;
  }
  if (!data["メーカー名"]) {
    errors.push("メーカーを入力してください。");
    invalidFields["メーカー名"] = true;
  }
  if (!data["製品名"]) {
    errors.push("製品名を入力してください。");
    invalidFields["製品名"] = true;
  }
  if (!data["製品番号"]) {
    errors.push("製品番号を入力してください。");
    invalidFields["製品番号"] = true;
  }

  const price = Number(data["単価"]);
  if (String(data["単価"]).trim() === "" || Number.isNaN(price) || price < 0) {
    errors.push("単価は0以上で入力してください。");
    invalidFields["単価"] = true;
  }

  const stock = Number(data["在庫数"]);
  if (String(data["在庫数"]).trim() === "" || Number.isNaN(stock) || stock < 0) {
    errors.push("在庫数は0以上で入力してください。");
    invalidFields["在庫数"] = true;
  }

  return { errors, invalidFields, price, stock };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
