// サンプルデータ（本来はデータベース等から取得します）
const sampleData = [
  { id: '1001', maker: 'ゼブラ', name: 'サラサクリップ 0.5 黒', code: 'JJ15-BK', price: 110, stock: 15 },
  { id: '1002', maker: 'コクヨ', name: 'キャンパスノート A4', code: 'ノ-201A', price: 180, stock: 2 }, // 在庫不足
  { id: '1003', maker: '三菱鉛筆', name: 'ジェットストリーム 0.7', code: 'SXN15007', price: 150, stock: 20 },
  { id: '1004', maker: 'トンボ鉛筆', name: 'MONO 消しゴム L', code: 'PE-04A', price: 100, stock: 1 }  // 在庫不足
];

// 在庫不足とみなす境界値（設定値以下で警告）
const LOW_STOCK_THRESHOLD = 3;

// localStorage でデータを共有するためのキーとヘルパー関数
const STORAGE_KEY = 'inventoryData';

function getInventoryData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleData));
  return [...sampleData];
}

function saveInventoryData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// 一覧表示を画面に描画する関数
function renderTable(data) {
  const tbody = document.getElementById('inventory-list');
  tbody.innerHTML = ''; // 一旦クリア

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
    // キーワード検索（製品名またはメーカー名）
    const matchKeyword = item.name.toLowerCase().includes(keyword) ||
                         item.maker.toLowerCase().includes(keyword);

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

// 13000 画面遷移処理（仮動作）
document.getElementById('btn-new').addEventListener('click', () => {
  alert('新規登録画面へ遷移します（後ほど画面・機能を作成）');
});

function goToDetail(id) {
  location.href = `kanekoindex.html?id=${encodeURIComponent(id)}`;
}

// 初期表示
renderTable(getInventoryData());
