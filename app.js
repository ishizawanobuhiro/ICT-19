// 在庫不足とみなす境界値（設定値以下で警告）
const LOW_STOCK_THRESHOLD = 3;

// localStorage でデータを共有するためのキー
const STORAGE_KEY = 'inventoryData';
const CSV_FILE_PATH = 'stationery_dummy_data.csv';

let inventoryCache = [];

function getInventoryData() {
  return inventoryCache;
}

function saveInventoryData(data) {
  inventoryCache = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// 1行分のCSVを引用符を考慮して分割する関数
function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const next = line[i + 1];

    if (ch === '"' && inQuotes && next === '"') {
      current += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

// CSVテキストを在庫オブジェクト配列に変換する関数
function parseCsvToInventory(csvText) {
  const lines = csvText
    .replace(/^\uFEFF/, '') // BOM除去
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map(h => h.replace(/^"|"$/g, '').trim());

  const findIndex = (candidates, fallbackIndex) => {
    for (const name of candidates) {
      const idx = headers.indexOf(name);
      if (idx !== -1) return idx;
    }
    return fallbackIndex;
  };

  const idxId = findIndex(['管理番号', 'id'], 0);
  const idxMaker = findIndex(['メーカー名', 'メーカー', 'maker'], 1);
  const idxName = findIndex(['製品名', '商品名', 'name', 'product_name'], 2);
  const idxCode = findIndex(['製品番号', '型番', 'code', 'product_number'], 3);
  const idxPrice = findIndex(['単価', 'price'], 4);
  const idxStock = findIndex(['在庫数', '在庫', 'stock'], 5);

  const items = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const id = cols[idxId] ?? '';
    if (!id) continue;

    items.push({
      id: String(id),
      maker: cols[idxMaker] ?? '',
      name: cols[idxName] ?? '',
      code: cols[idxCode] ?? '',
      price: Number(cols[idxPrice]) || 0,
      stock: Number(cols[idxStock]) || 0
    });
  }
  return items;
}

// localStorage または stationery_dummy_data.csv から初期データを読み込む
async function loadInitialInventory() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        inventoryCache = parsed;
        return inventoryCache;
      }
    } catch (e) {
      console.warn('localStorageの読み込みに失敗したためCSVから再取得します:', e);
    }
  }

  const response = await fetch(`${CSV_FILE_PATH}?t=${Date.now()}`);
  if (!response.ok) {
    throw new Error(`CSVの取得に失敗しました (HTTP ${response.status})`);
  }
  const csvText = await response.text();
  const data = parseCsvToInventory(csvText);
  saveInventoryData(data);
  return data;
}

// 一覧表示を画面に描画する関数
function renderTable(data) {
  const tbody = document.getElementById('inventory-list');
  tbody.innerHTML = ''; // 一旦クリア

  if (!data || data.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center;">該当する在庫データがありません</td>
      </tr>
    `;
    return;
  }

  data.forEach(item => {
    const tr = document.createElement('tr');

    // 在庫数が設定値以下なら赤色警告スタイル(warning)を付与
    if (item.stock <= LOW_STOCK_THRESHOLD) {
      tr.classList.add('warning');
    }

    tr.innerHTML = `
      <td>${item.id}</td>
      <td>${item.maker}</td>
      <td>${item.name}</td>
      <td>${item.code}</td>
      <td>${item.price}円</td>
      <td>${item.stock} ${item.stock <= LOW_STOCK_THRESHOLD ? '⚠️(残りわずか)' : ''}</td>
      <td><button class="btn-detail" onclick="goToDetail('${item.id}')">詳細・編集</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// 12000 簡易検索処理
document.getElementById('btn-search').addEventListener('click', () => {
  const keyword = document.getElementById('search-keyword').value.toLowerCase();
  const statusFilter = document.getElementById('filter-status').value;

  const filtered = getInventoryData().filter(item => {
    // キーワード検索（製品名またはメーカー名または管理番号）
    const matchKeyword =
      item.name.toLowerCase().includes(keyword) ||
      item.maker.toLowerCase().includes(keyword) ||
      item.id.toLowerCase().includes(keyword);

    // ステータス絞り込み
    let matchStatus = true;
    if (statusFilter === 'normal') {
      matchStatus = item.stock > LOW_STOCK_THRESHOLD;
    } else if (statusFilter === 'low') {
      matchStatus = item.stock <= LOW_STOCK_THRESHOLD;
    }

    return matchKeyword && matchStatus;
  });

  renderTable(filtered);
});

// 13000 新規登録画面へ遷移
document.getElementById('btn-new').addEventListener('click', () => {
  location.href = 'shinki-touroku.html';
});
});

function goToDetail(id) {
  location.href = `kanekoindex.html?id=${encodeURIComponent(id)}`;
}

// 初期表示
(async function init() {
  try {
    const data = await loadInitialInventory();
    renderTable(data);
  } catch (err) {
    console.error(err);
    const tbody = document.getElementById('inventory-list');
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center;color:#d9534f;">
          stationery_dummy_data.csv の読み込みに失敗しました。配置場所を確認してください。
        </td>
      </tr>
    `;
  }
})();
