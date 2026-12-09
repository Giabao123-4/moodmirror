const STORAGE_KEY = 'moodmirror_vi_real_v1';
const FACE_MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';

const EMOTIONS = {
  VuiVe:      { emoji: '😊', label: 'Vui vẻ',      color: '#00D4AA', cal: 'mood-green',  score: 92 },
  NgacNhien:  { emoji: '😲', label: 'Ngạc nhiên',  color: '#38BDF8', cal: 'mood-green',  score: 82 },
  BinhThuong: { emoji: '😐', label: 'Bình thường', color: '#6C63FF', cal: 'mood-yellow', score: 70 },
  LoAu:       { emoji: '😨', label: 'Lo âu',       color: '#F97316', cal: 'mood-orange', score: 46 },
  TucGian:    { emoji: '😡', label: 'Tức giận',    color: '#FB7185', cal: 'mood-orange', score: 40 },
  BuonBa:     { emoji: '😢', label: 'Buồn bã',     color: '#EF4444', cal: 'mood-red',    score: 36 }
};

const GRATITUDE_PROMPTS = [
  '"Hôm nay có khoảnh khắc nhỏ nào khiến bạn mỉm cười không?"',
  '"Một điều ở bản thân mà bạn cảm thấy biết ơn hôm nay là gì?"',
  '"Ai đã mang lại cho bạn sự hỗ trợ hoặc cảm giác ấm áp gần đây?"',
  '"Một bản nhạc, món ăn hay góc nhỏ nào giúp bạn thấy bình yên hôm nay?"'
];

let appState = null, charts = {}, selectedJournalEmotion = 'VuiVe';
let currentCalendarDate = new Date(), selectedCalendarDateStr = formatDateISO(new Date());
let analyticsTrendMode = 'week', reportPeriod = 'week', gratitudeIndex = 0;
let mediaStream = null, faceModelsLoaded = false, activeFaceSource = null;
let mediaRecorder = null, audioChunks = [], latestAudioBlob = null;
let recordInterval = null, recordSeconds = 0, waveAnimId = null;
let breathingInterval = null, breathingActive = false;

function formatDateISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function getDaysAgoISO(n) { const d = new Date(); d.setDate(d.getDate() - n); return formatDateISO(d); }
function escapeHTML(s) { return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])); }

// Khởi tạo dữ liệu rỗng thực tế (không số liệu giả)
function getInitialState() {
  return {
    profile: { name: 'Người dùng', goal: 'Lắng nghe và cân bằng cảm xúc mỗi ngày', theme: 'light', reminder: false, reminderTime: '20:30' },
    journals: [],
    detections: [],
    voiceAnalyses: [],
    challenges: [
      { id: 'c1', title: '7 ngày ghi nhận cảm xúc', desc: 'Viết nhật ký cảm xúc đều đặn trong 7 ngày.', current: 0, target: 7, points: 100, completed: false },
      { id: 'c2', title: 'Viết 5 bài nhật ký sâu sắc', desc: 'Ghi lại suy nghĩ và mức độ cảm xúc chân thật.', current: 0, target: 5, points: 80, completed: false },
      { id: 'c3', title: 'Thực hành hít thở 4-7-8', desc: 'Hoàn thành 5 lượt điều hòa hơi thở giảm căng thẳng.', current: 0, target: 5, points: 60, completed: false },
      { id: 'c4', title: 'Ghi nhận 3 điều biết ơn', desc: 'Lưu lại 3 điều tích cực bạn trân trọng trong cuộc sống.', current: 0, target: 3, points: 60, completed: false }
    ],
    chatHistory: [{ sender: 'ai', text: 'Xin chào! Mình là trợ lý cảm xúc MoodMirror. Hôm nay bạn cảm thấy thế nào? Hãy chia sẻ cùng mình nhé.', time: 'Bây giờ' }]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    appState = raw ? JSON.parse(raw) : getInitialState();
    if (!raw) saveState();
  } catch { appState = getInitialState(); }
}
function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch {} }

function showToast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
function showLoading(txt) { document.getElementById('loading-text').textContent = txt; document.getElementById('loading-overlay').classList.remove('hidden'); }
function hideLoading() { document.getElementById('loading-overlay').classList.add('hidden'); }

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const sw = document.getElementById('settings-dark-mode');
  if (sw) sw.checked = theme === 'dark';
  document.querySelectorAll('.theme-icon').forEach(i => i.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon'));
  if (window.lucide) lucide.createIcons();
}
function toggleTheme() { appState.profile.theme = appState.profile.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(appState.profile.theme); refreshAllViews(); }
function toggleThemeFromSwitch(dark) { appState.profile.theme = dark ? 'dark' : 'light'; saveState(); applyTheme(appState.profile.theme); refreshAllViews(); }

function enterApp(page = 'dashboard') { document.getElementById('landing-view').classList.add('hidden'); document.getElementById('app-view').classList.remove('hidden'); navigateTo(page); }
function showLanding() { stopCamera(); document.getElementById('app-view').classList.add('hidden'); document.getElementById('landing-view').classList.remove('hidden'); refreshLandingPreview(); }
function navigateTo(page) {
  if (page !== 'emotion-detection') stopCamera();
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  closeMobileSidebar();
  refreshAllViews();
}
function toggleSidebarCollapse() { document.getElementById('sidebar').classList.toggle('collapsed'); }
function openMobileSidebar() { document.getElementById('sidebar').classList.add('mobile-open'); document.getElementById('sidebar-backdrop').classList.add('active'); }
function closeMobileSidebar() { document.getElementById('sidebar').classList.remove('mobile-open'); document.getElementById('sidebar-backdrop').classList.remove('active'); }

// Tính toán thống kê 100% từ dữ liệu thực
function computeMoodStats() {
  const counts = { VuiVe: 0, NgacNhien: 0, BinhThuong: 0, LoAu: 0, TucGian: 0, BuonBa: 0 };
  const journals = appState.journals || [];
  if (!journals.length) {
    return { hasData: false, happyPct: 0, neutralPct: 0, sadPct: 0, moodScore: 0, topEmotion: null, counts };
  }
  let totalScore = 0;
  journals.forEach(j => {
    const k = EMOTIONS[j.emotion] ? j.emotion : 'BinhThuong';
    counts[k]++;
    const base = EMOTIONS[k].score;
    const factor = (Number(j.intensity) || 5) / 10;
    const s = (k === 'VuiVe' || k === 'NgacNhien') ? Math.min(100, Math.round(base * (0.85 + factor * 0.15)))
      : k === 'BinhThuong' ? 70 : Math.max(20, Math.round(base * (1.15 - factor * 0.25)));
    totalScore += s;
  });
  const total = journals.length;
  const happyPct = Math.round(((counts.VuiVe + counts.NgacNhien) / total) * 100);
  const neutralPct = Math.round((counts.BinhThuong / total) * 100);
  const sadPct = Math.max(0, 100 - happyPct - neutralPct);
  const moodScore = Math.round(totalScore / total);
  const topEmotion = Object.keys(counts).reduce((a, b) => counts[a] >= counts[b] ? a : b);
  return { hasData: true, happyPct, neutralPct, sadPct, moodScore, topEmotion, counts };
}

function refreshLandingPreview() {
  const s = computeMoodStats();
  document.getElementById('hero-preview-score').textContent = s.moodScore;
  document.getElementById('hero-preview-happy').textContent = `${s.happyPct}%`;
  document.getElementById('hero-preview-neutral').textContent = `${s.neutralPct}%`;
  document.getElementById('hero-preview-sad').textContent = `${s.sadPct}%`;
  document.getElementById('hero-preview-status').textContent = s.hasData
    ? `Tổng hợp từ ${appState.journals.length} nhật ký cảm xúc thực tế của bạn.`
    : 'Chưa có dữ liệu ghi nhận. Hãy bắt đầu nhật ký hoặc quét cảm xúc đầu tiên.';
}

function updateHeaderPersonalization() {
  const name = appState.profile.name || 'Người dùng';
  const dateStr = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  document.getElementById('topbar-greeting').textContent = `Xin chào, ${name} 👋`;
  document.getElementById('topbar-date').textContent = `${dateStr} • ${appState.profile.goal}`;
  document.getElementById('topbar-username').textContent = name;
  document.getElementById('user-avatar-initial').textContent = name.trim().charAt(0).toUpperCase();
  document.getElementById('dash-welcome-title').textContent = `Chào mừng trở lại, ${name}!`;
  document.getElementById('report-title').textContent = `Báo cáo Tổng quan Cảm xúc — ${name}`;
  document.getElementById('settings-name').value = appState.profile.name;
  document.getElementById('settings-goal').value = appState.profile.goal;
  document.getElementById('settings-reminder').checked = appState.profile.reminder;
  document.getElementById('settings-reminder-time').value = appState.profile.reminderTime;
}

// 1. DASHBOARD
function renderDashboard() {
  const stats = computeMoodStats();
  document.getElementById('dash-happy-pct').textContent = `${stats.happyPct}%`;
  document.getElementById('dash-happy-bar').style.width = `${stats.happyPct}%`;
  document.getElementById('dash-neutral-pct').textContent = `${stats.neutralPct}%`;
  document.getElementById('dash-neutral-bar').style.width = `${stats.neutralPct}%`;
  document.getElementById('dash-sad-pct').textContent = `${stats.sadPct}%`;
  document.getElementById('dash-sad-bar').style.width = `${stats.sadPct}%`;

  const scoreEl = document.getElementById('dash-mood-score');
  const scoreBar = document.getElementById('dash-score-bar');
  const scoreBadge = document.getElementById('dash-score-badge');
  const scoreDesc = document.getElementById('dash-score-desc');
  scoreEl.textContent = stats.moodScore;
  scoreBar.style.width = `${stats.moodScore}%`;
  scoreBar.className = 'progress-fill';
  scoreBadge.className = 'badge';

  if (!stats.hasData) {
    scoreBar.classList.add('teal'); scoreBadge.classList.add('badge-neutral');
    scoreBadge.textContent = 'Chưa có dữ liệu';
    scoreDesc.textContent = 'Hãy viết nhật ký đầu tiên để hệ thống tính điểm tâm trạng thực tế.';
  } else if (stats.moodScore >= 75) {
    scoreBar.classList.add('teal'); scoreBadge.classList.add('badge-teal');
    scoreBadge.textContent = 'Tích cực';
    scoreDesc.textContent = 'Tâm trạng của bạn đang ở trạng thái tích cực và cân bằng.';
  } else if (stats.moodScore >= 55) {
    scoreBar.classList.add('warning'); scoreBadge.classList.add('badge-warning');
    scoreBadge.textContent = 'Ổn định';
    scoreDesc.textContent = 'Tâm trạng ở mức trung bình, hãy duy trì thói quen thư giãn.';
  } else {
    scoreBar.classList.add('coral'); scoreBadge.classList.add('badge-danger');
    scoreBadge.textContent = 'Cần quan tâm';
    scoreDesc.textContent = 'Bạn đang có nhiều cảm xúc căng thẳng/buồn bã, hãy nghỉ ngơi nhé.';
  }

  const uniqueDays = new Set(appState.journals.map(j => j.date)).size;
  const totalPoints = appState.challenges.reduce((s, c) => s + (c.completed ? c.points : 0), 0);
  document.getElementById('dash-journal-count').textContent = appState.journals.length;
  document.getElementById('dash-streak-count').textContent = `${uniqueDays} ngày`;
  document.getElementById('dash-points-count').textContent = totalPoints;
  document.getElementById('dash-top-emotion').textContent = stats.topEmotion ? `${EMOTIONS[stats.topEmotion].label} ${EMOTIONS[stats.topEmotion].emoji}` : 'Chưa có';

  const actEl = document.getElementById('dashboard-activities');
  const items = [
    ...appState.journals.slice(0, 3).map(j => ({
      emoji: EMOTIONS[j.emotion].emoji, title: `Nhật ký: ${j.title}`,
      meta: `${j.date} ${j.time || ''} • Mức độ ${j.intensity}/10`, badge: j.sentiment,
      cls: j.sentiment === 'Tích cực' ? 'badge-teal' : j.sentiment === 'Căng thẳng' ? 'badge-warning' : 'badge-purple'
    })),
    ...appState.detections.slice(0, 2).map(d => ({
      emoji: EMOTIONS[d.emotion].emoji, title: `Nhận diện khuôn mặt: ${EMOTIONS[d.emotion].label}`,
      meta: `${d.time} • Độ chính xác ${d.confidence}%`, badge: 'Khuôn mặt AI', cls: 'badge-purple'
    })),
    ...appState.voiceAnalyses.slice(0, 2).map(v => ({
      emoji: '🎙️', title: `Giọng nói: ${v.label}`,
      meta: `${v.time} • Năng lượng ${v.metrics['Năng lượng']}% • Căng thẳng ${v.metrics['Căng thẳng']}%`, badge: 'Âm thanh', cls: 'badge-teal'
    }))
  ];

  actEl.innerHTML = items.length
    ? items.slice(0, 5).map(i => `<div class="activity-item"><div class="activity-left"><div class="activity-emoji">${i.emoji}</div><div><div class="activity-title">${escapeHTML(i.title)}</div><div class="activity-meta">${escapeHTML(i.meta)}</div></div></div><span class="badge ${i.cls}">${escapeHTML(i.badge)}</span></div>`).join('')
    : `<p class="label-muted">Chưa có hoạt động nào. Hãy viết nhật ký, quét khuôn mặt hoặc thu âm giọng nói để bắt đầu.</p>`;

  renderDashboardCharts(stats);
}

function renderDashboardCharts(stats) {
  const txtColor = appState.profile.theme === 'dark' ? '#9D9DB8' : '#7A7A95';
  const gridColor = appState.profile.theme === 'dark' ? 'rgba(255,255,255,.06)' : 'rgba(37,36,58,.06)';

  const pieCtx = document.getElementById('dashboard-pie-chart');
  if (pieCtx) {
    if (charts.dashPie) charts.dashPie.destroy();
    const keys = Object.keys(EMOTIONS);
    charts.dashPie = new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: keys.map(k => EMOTIONS[k].label),
        datasets: [{ data: stats.hasData ? keys.map(k => stats.counts[k]) : [1], backgroundColor: stats.hasData ? keys.map(k => EMOTIONS[k].color) : ['#E2E4F0'], borderWidth: 0 }]
      },
      options: { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { color: txtColor, usePointStyle: true } }, tooltip: { enabled: stats.hasData } } }
    });
  }

  const lineCtx = document.getElementById('dashboard-line-chart');
  if (lineCtx) {
    if (charts.dashLine) charts.dashLine.destroy();
    const labels = [], scores = [];
    for (let i = 6; i >= 0; i--) {
      const iso = getDaysAgoISO(i);
      const d = new Date(); d.setDate(d.getDate() - i);
      labels.push(d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }));
      const dayEntries = appState.journals.filter(j => j.date === iso);
      if (dayEntries.length) {
        const avg = Math.round(dayEntries.reduce((s, j) => s + Math.min(100, Math.round((EMOTIONS[j.emotion].score + j.intensity * 10) / 2)), 0) / dayEntries.length);
        scores.push(avg);
      } else {
        scores.push(null); // Không bịa số liệu cho ngày không có nhật ký
      }
    }
    charts.dashLine = new Chart(lineCtx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'Điểm tâm trạng', data: scores, borderColor: '#6C63FF', backgroundColor: 'rgba(108,99,255,.15)', fill: true, spanGaps: true, tension: .35, pointRadius: 5, pointBackgroundColor: '#00D4AA' }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100, ticks: { color: txtColor }, grid: { color: gridColor } }, x: { ticks: { color: txtColor }, grid: { display: false } } }, plugins: { legend: { display: false } } }
    });
  }
}

// 2. NHẬN DIỆN KHUÔN MẶT THỰC TẾ (FACE-API.JS)
async function ensureFaceModels() {
  if (faceModelsLoaded) return;
  if (!window.faceapi) throw new Error('Chưa tải được thư viện nhận diện khuôn mặt.');
  showLoading('Đang tải mô hình nhận diện khuôn mặt...');
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(FACE_MODEL_URL),
    faceapi.nets.faceExpressionNet.loadFromUri(FACE_MODEL_URL)
  ]);
  faceModelsLoaded = true;
}

function clearOverlayCanvas() {
  const c = document.getElementById('face-overlay-canvas');
  if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
}

async function startCamera() {
  const video = document.getElementById('webcam-video');
  const img = document.getElementById('uploaded-face-img');
  const placeholder = document.getElementById('camera-placeholder');
  const badge = document.getElementById('cam-status-badge');
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    video.srcObject = mediaStream;
    video.classList.remove('hidden');
    img.classList.add('hidden');
    placeholder.classList.add('hidden');
    clearOverlayCanvas();
    activeFaceSource = 'video';
    badge.textContent = 'Camera đang bật';
    badge.className = 'badge badge-teal';
    showToast('Đã bật camera thành công!', 'success');
  } catch {
    badge.textContent = 'Không truy cập được camera';
    badge.className = 'badge badge-danger';
    showToast('Không thể mở camera. Bạn có thể tải ảnh chân dung lên để phân tích.', 'error');
  }
}

function stopCamera() {
  if (mediaStream) { mediaStream.getTracks().forEach(t => t.stop()); mediaStream = null; }
  const video = document.getElementById('webcam-video');
  if (video) { video.srcObject = null; video.classList.add('hidden'); }
  if (activeFaceSource === 'video') {
    activeFaceSource = null;
    document.getElementById('camera-placeholder')?.classList.remove('hidden');
    clearOverlayCanvas();
  }
  const badge = document.getElementById('cam-status-badge');
  if (badge && activeFaceSource !== 'image') { badge.textContent = 'Camera đã tắt'; badge.className = 'badge badge-neutral'; }
}

function handleFaceImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  stopCamera();
  const img = document.getElementById('uploaded-face-img');
  const placeholder = document.getElementById('camera-placeholder');
  const badge = document.getElementById('cam-status-badge');
  document.getElementById('uploaded-face-name').textContent = file.name;
  img.onload = () => {
    img.classList.remove('hidden');
    placeholder.classList.add('hidden');
    clearOverlayCanvas();
    activeFaceSource = 'image';
    badge.textContent = 'Đã tải ảnh lên';
    badge.className = 'badge badge-purple';
    analyzeCurrentFace();
  };
  img.src = URL.createObjectURL(file);
}

function captureWebcamPhoto() {
  const video = document.getElementById('webcam-video');
  if (!mediaStream || !video.videoWidth) return showToast('Vui lòng bật camera trước khi chụp ảnh!', 'error');
  const c = document.createElement('canvas');
  c.width = video.videoWidth; c.height = video.videoHeight;
  const ctx = c.getContext('2d');
  ctx.translate(c.width, 0); ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0);
  document.getElementById('snapshot-preview').src = c.toDataURL('image/png');
  document.getElementById('snapshot-box').classList.remove('hidden');
  showToast('Đã chụp ảnh từ camera!', 'success');
}
function clearSnapshot() { document.getElementById('snapshot-box').classList.add('hidden'); document.getElementById('snapshot-preview').src = ''; }

async function analyzeCurrentFace() {
  const video = document.getElementById('webcam-video');
  const img = document.getElementById('uploaded-face-img');
  const sourceEl = activeFaceSource === 'video' ? video : activeFaceSource === 'image' ? img : null;

  if (!sourceEl || (activeFaceSource === 'video' && !video.videoWidth)) {
    return showToast('Vui lòng bật camera hoặc tải ảnh khuôn mặt lên trước!', 'error');
  }

  try {
    await ensureFaceModels();
    showLoading('Đang phát hiện khuôn mặt và phân tích biểu cảm...');

    const detection = await faceapi
      .detectSingleFace(sourceEl, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.45 }))
      .withFaceExpressions();

    hideLoading();
    const overlay = document.getElementById('face-overlay-canvas');
    const dispW = sourceEl.clientWidth || 400;
    const dispH = sourceEl.clientHeight || 300;
    overlay.width = dispW;
    overlay.height = dispH;
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, dispW, dispH);

    // Không phát hiện khuôn mặt -> báo rõ ràng, tuyệt đối không đưa ra kết quả bừa
    if (!detection) {
      document.getElementById('detected-emoji').textContent = '⚠️';
      document.getElementById('detected-badge').textContent = 'Không tìm thấy khuôn mặt';
      document.getElementById('detected-badge').className = 'badge badge-danger';
      document.getElementById('detected-name').textContent = 'Không phát hiện khuôn mặt hợp lệ';
      document.getElementById('detected-confidence').textContent = 'Ảnh không chứa khuôn mặt người hoặc quá mờ/thiếu sáng. Vui lòng thử lại với ảnh rõ mặt.';
      updateDetectionChart(null);
      return showToast('Không phát hiện khuôn mặt trong hình ảnh!', 'error');
    }

    const raw = detection.expressions;
    const scores = {
      VuiVe: Math.round((raw.happy || 0) * 100),
      BinhThuong: Math.round((raw.neutral || 0) * 100),
      NgacNhien: Math.round((raw.surprised || 0) * 100),
      BuonBa: Math.round((raw.sad || 0) * 100),
      LoAu: Math.round((raw.fearful || 0) * 100),
      TucGian: Math.min(100, Math.round(((raw.angry || 0) + (raw.disgusted || 0)) * 100))
    };

    const topKey = Object.keys(scores).reduce((a, b) => scores[a] >= scores[b] ? a : b);
    const topVal = scores[topKey];
    const meta = EMOTIONS[topKey];

    // Vẽ khung nhận diện khuôn mặt chính xác
    const resized = faceapi.resizeResults(detection, { width: dispW, height: dispH });
    const box = resized.detection.box;
    const drawX = activeFaceSource === 'video' ? dispW - box.x - box.width : box.x;
    ctx.strokeStyle = '#00D4AA';
    ctx.lineWidth = 3;
    ctx.strokeRect(drawX, box.y, box.width, box.height);
    ctx.fillStyle = '#00D4AA';
    ctx.fillRect(drawX, Math.max(0, box.y - 26), Math.max(140, box.width), 26);
    ctx.fillStyle = '#12121D';
    ctx.font = 'bold 13px Be Vietnam Pro, sans-serif';
    ctx.fillText(`${meta.label}: ${topVal}%`, drawX + 6, Math.max(17, box.y - 8));

    document.getElementById('detected-emoji').textContent = meta.emoji;
    document.getElementById('detected-badge').textContent = 'Đã xác thực khuôn mặt';
    document.getElementById('detected-badge').className = 'badge badge-teal';
    document.getElementById('detected-name').textContent = meta.label;
    document.getElementById('detected-confidence').innerHTML = `Độ tin cậy nhận diện: <strong>${topVal}%</strong>`;

    updateDetectionChart(scores);

    const nowTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    appState.detections.unshift({ id: 'd-' + Date.now(), emotion: topKey, confidence: topVal, time: `Hôm nay, ${nowTime}` });
    appState.detections = appState.detections.slice(0, 8);
    saveState();
    renderDetectionHistory();
    renderDashboard();
    showToast(`Nhận diện thành công: ${meta.label} (${topVal}%)`, 'success');
  } catch (err) {
    hideLoading();
    showToast('Lỗi khi phân tích hình ảnh: ' + err.message, 'error');
  }
}

function updateDetectionChart(scores) {
  const ctx = document.getElementById('detection-bar-chart');
  if (!ctx) return;
  if (charts.detectBar) charts.detectBar.destroy();
  const txtColor = appState.profile.theme === 'dark' ? '#9D9DB8' : '#7A7A95';
  const keys = Object.keys(EMOTIONS);
  charts.detectBar = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: keys.map(k => `${EMOTIONS[k].emoji} ${EMOTIONS[k].label}`),
      datasets: [{ label: 'Xác suất (%)', data: scores ? keys.map(k => scores[k] || 0) : keys.map(() => 0), backgroundColor: keys.map(k => EMOTIONS[k].color), borderRadius: 7 }]
    },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { min: 0, max: 100, ticks: { color: txtColor } }, y: { ticks: { color: txtColor } } }, plugins: { legend: { display: false } } }
  });
}

function renderDetectionHistory() {
  const el = document.getElementById('detection-history-list');
  if (!el) return;
  el.innerHTML = appState.detections.length
    ? appState.detections.map(d => `<div class="compact-history-item"><div><strong>${EMOTIONS[d.emotion].emoji} ${EMOTIONS[d.emotion].label}</strong><div class="label-muted">${d.time}</div></div><span class="badge badge-purple">${d.confidence}%</span></div>`).join('')
    : `<p class="label-muted">Chưa có lịch sử nhận diện khuôn mặt.</p>`;
}

// 3. PHÂN TÍCH GIỌNG NÓI THỰC TẾ (WEB AUDIO API)
function drawStaticWaveform(active = false) {
  const c = document.getElementById('voice-waveform-canvas');
  if (!c) return;
  const ctx = c.getContext('2d'), w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  const bars = 44, bw = 5, gap = (w - bars * bw) / (bars + 1);
  for (let i = 0; i < bars; i++) {
    const amp = active ? 14 + Math.abs(Math.sin(Date.now() * 0.008 + i * 0.45)) * (h * 0.65) : 10 + Math.abs(Math.sin(i * 0.4)) * 18;
    ctx.fillStyle = i % 2 === 0 ? '#6C63FF' : '#00D4AA';
    ctx.beginPath();
    ctx.roundRect(gap + i * (bw + gap), (h - amp) / 2, bw, amp, 4);
    ctx.fill();
  }
  if (active) waveAnimId = requestAnimationFrame(() => drawStaticWaveform(true));
}

async function startVoiceRecording() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
    mediaRecorder.onstop = () => {
      latestAudioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const player = document.getElementById('voice-audio-player');
      player.src = URL.createObjectURL(latestAudioBlob);
      document.getElementById('audio-player-wrap').classList.remove('hidden');
      stream.getTracks().forEach(t => t.stop());
    };
    mediaRecorder.start();
    recordSeconds = 0;
    document.getElementById('record-timer').textContent = '00:00';
    document.getElementById('rec-dot').classList.add('recording');
    document.getElementById('voice-status-badge').textContent = 'Đang thu âm...';
    document.getElementById('voice-status-badge').className = 'badge badge-danger';
    document.getElementById('btn-start-record').disabled = true;
    document.getElementById('btn-stop-record').disabled = false;
    recordInterval = setInterval(() => {
      recordSeconds++;
      document.getElementById('record-timer').textContent = `${String(Math.floor(recordSeconds / 60)).padStart(2, '0')}:${String(recordSeconds % 60).padStart(2, '0')}`;
    }, 1000);
    drawStaticWaveform(true);
  } catch {
    showToast('Không truy cập được Micro. Bạn có thể tải tệp âm thanh lên để phân tích.', 'error');
  }
}

function stopVoiceRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
  clearInterval(recordInterval);
  cancelAnimationFrame(waveAnimId);
  drawStaticWaveform(false);
  document.getElementById('rec-dot').classList.remove('recording');
  document.getElementById('voice-status-badge').textContent = 'Đã thu âm xong';
  document.getElementById('voice-status-badge').className = 'badge badge-teal';
  document.getElementById('btn-start-record').disabled = false;
  document.getElementById('btn-stop-record').disabled = true;
}

function handleAudioFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  latestAudioBlob = file;
  document.getElementById('uploaded-audio-name').textContent = file.name;
  document.getElementById('voice-audio-player').src = URL.createObjectURL(file);
  document.getElementById('audio-player-wrap').classList.remove('hidden');
  document.getElementById('voice-status-badge').textContent = 'Đã tải tệp âm thanh';
  document.getElementById('voice-status-badge').className = 'badge badge-purple';
}

async function analyzeVoiceSample() {
  if (!latestAudioBlob) return showToast('Vui lòng thu âm hoặc tải tệp âm thanh lên trước khi phân tích!', 'error');
  showLoading('Đang phân tích tín hiệu sóng âm thực tế...');
  try {
    const arrayBuf = await latestAudioBlob.arrayBuffer();
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuf);
    const data = audioBuffer.getChannelData(0);

    let sumSq = 0, zeroCrossings = 0, activeSamples = 0;
    for (let i = 1; i < data.length; i++) {
      sumSq += data[i] * data[i];
      if (Math.abs(data[i]) > 0.02) activeSamples++;
      if ((data[i - 1] >= 0 && data[i] < 0) || (data[i - 1] < 0 && data[i] >= 0)) zeroCrossings++;
    }
    const rms = Math.sqrt(sumSq / data.length);
    const zcr = zeroCrossings / audioBuffer.duration;
    const voicedRatio = activeSamples / data.length;

    const energy = Math.min(100, Math.max(5, Math.round(rms * 420)));
    const stress = Math.min(100, Math.max(5, Math.round((zcr / 45) * 0.6 + energy * 0.4)));
    const calm = Math.max(5, 100 - stress);
    const confidence = Math.min(100, Math.max(10, Math.round(voicedRatio * 115)));
    const happiness = Math.min(100, Math.max(10, Math.round(energy * 0.55 + calm * 0.45)));

    const metrics = { 'Căng thẳng': stress, 'Vui vẻ': happiness, 'Bình tĩnh': calm, 'Năng lượng': energy, 'Tự tin': confidence };
    hideLoading();
    renderVoiceMetrics(metrics);

    const fileName = document.getElementById('uploaded-audio-name').textContent;
    const label = !fileName.startsWith('Chưa chọn') ? fileName : `Bản ghi (${document.getElementById('record-timer').textContent})`;
    const nowTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    appState.voiceAnalyses.unshift({ id: 'v-' + Date.now(), label, time: `Hôm nay, ${nowTime}`, metrics });
    appState.voiceAnalyses = appState.voiceAnalyses.slice(0, 6);
    saveState();
    renderVoiceHistory();
    renderDashboard();
    showToast('Đã phân tích tín hiệu giọng nói thành công!', 'success');
  } catch {
    hideLoading();
    showToast('Không thể giải mã tệp âm thanh này. Hãy thử định dạng WAV hoặc MP3 chuẩn.', 'error');
  }
}

function renderVoiceMetrics(metrics = { 'Căng thẳng': 0, 'Vui vẻ': 0, 'Bình tĩnh': 0, 'Năng lượng': 0, 'Tự tin': 0 }) {
  const el = document.getElementById('voice-metrics-bars');
  if (!el) return;
  const colors = { 'Căng thẳng': 'coral', 'Vui vẻ': 'teal', 'Bình tĩnh': 'purple', 'Năng lượng': 'teal', 'Tự tin': 'purple' };
  el.innerHTML = Object.keys(metrics).map(k => `<div><div class="mood-bar-label"><span>${k}</span><strong>${metrics[k]}%</strong></div><div class="progress-track"><div class="progress-fill ${colors[k]}" style="width:${metrics[k]}%"></div></div></div>`).join('');

  const rCtx = document.getElementById('voice-radar-chart');
  if (rCtx) {
    if (charts.voiceRadar) charts.voiceRadar.destroy();
    const txtColor = appState.profile.theme === 'dark' ? '#9D9DB8' : '#7A7A95';
    charts.voiceRadar = new Chart(rCtx, {
      type: 'radar',
      data: { labels: Object.keys(metrics), datasets: [{ data: Object.values(metrics), backgroundColor: 'rgba(108,99,255,.2)', borderColor: '#6C63FF', pointBackgroundColor: '#00D4AA' }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { r: { min: 0, max: 100, ticks: { display: false }, pointLabels: { color: txtColor } } }, plugins: { legend: { display: false } } }
    });
  }
}

function renderVoiceHistory() {
  const el = document.getElementById('voice-history-list');
  if (!el) return;
  el.innerHTML = appState.voiceAnalyses.length
    ? appState.voiceAnalyses.map(v => `<div class="compact-history-item"><div><strong>🎙️ ${escapeHTML(v.label)}</strong><div class="label-muted">${v.time}</div></div><span class="badge badge-teal">Vui vẻ ${v.metrics['Vui vẻ']}%</span></div>`).join('')
    : `<p class="label-muted">Chưa có bản ghi giọng nói nào được phân tích.</p>`;
}

// 4. NHẬT KÝ CẢM XÚC
function selectJournalEmotion(emo) {
  selectedJournalEmotion = emo;
  document.querySelectorAll('.emo-select-btn').forEach(b => b.classList.toggle('active', b.dataset.emotion === emo));
}

function analyzeJournalSentiment(text, emotion) {
  const t = text.toLowerCase();
  const stressKw = ['áp lực', 'căng thẳng', 'deadline', 'mệt', 'quá tải', 'họp', 'lo âu', 'stress'];
  const negKw = ['buồn', 'khóc', 'chán', 'thất vọng', 'cô đơn', 'tệ', 'giận', 'bực'];
  const posKw = ['vui', 'hạnh phúc', 'biết ơn', 'tuyệt', 'yêu', 'bình yên', 'tự tin', 'thành công'];

  let sentiment = 'Trung tính';
  if (stressKw.some(w => t.includes(w)) || emotion === 'TucGian' || emotion === 'LoAu') sentiment = 'Căng thẳng';
  else if (negKw.some(w => t.includes(w)) || emotion === 'BuonBa') sentiment = 'Tiêu cực';
  else if (posKw.some(w => t.includes(w)) || emotion === 'VuiVe' || emotion === 'NgacNhien') sentiment = 'Tích cực';

  const map = {
    'Tích cực': { comment: 'Nội dung nhật ký mang sắc thái tích cực và ấm áp. Việc ghi nhận niềm vui giúp củng cố sức khỏe tinh thần.', tip: 'Hãy tiếp tục duy trì thói quen tích cực này mỗi ngày nhé!' },
    'Căng thẳng': { comment: 'Nội dung cho thấy bạn đang chịu áp lực hoặc căng thẳng. Nhận diện sớm điều này giúp bạn chủ động điều chỉnh nhịp nghỉ.', tip: 'Thử bài tập hít thở 4-7-8 trong 1 phút tại mục Trợ lý AI.' },
    'Tiêu cực': { comment: 'Cảm ơn bạn đã thành thật viết ra nỗi lòng của mình. Mọi cảm xúc buồn đều xứng đáng được lắng nghe dịu dàng.', tip: 'Ưu tiên nghỉ ngơi sớm và chia sẻ với người thân tin cậy nếu cần.' },
    'Trung tính': { comment: 'Tâm trạng của bạn đang ở mức ổn định và cân bằng.', tip: 'Bạn có thể ghi thêm 1 điều nhỏ khiến mình hài lòng hôm nay.' }
  };
  return { sentiment, ...map[sentiment] };
}

function saveJournalEntry(e) {
  e.preventDefault();
  const editId = document.getElementById('journal-edit-id').value;
  const title = document.getElementById('journal-title').value.trim();
  const intensity = Number(document.getElementById('journal-intensity').value);
  const content = document.getElementById('journal-content').value.trim();
  if (!title || !content) return;

  const res = analyzeJournalSentiment(content, selectedJournalEmotion);
  const now = new Date();
  if (editId) {
    const idx = appState.journals.findIndex(j => j.id === editId);
    if (idx !== -1) appState.journals[idx] = { ...appState.journals[idx], title, emotion: selectedJournalEmotion, intensity, content, sentiment: res.sentiment, aiComment: res.comment, aiTip: res.tip };
    showToast('Đã cập nhật nhật ký!', 'success');
  } else {
    appState.journals.unshift({
      id: 'j-' + Date.now(), date: formatDateISO(now),
      time: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      title, emotion: selectedJournalEmotion, intensity, content,
      sentiment: res.sentiment, aiComment: res.comment, aiTip: res.tip
    });
    showToast('Đã lưu và phân tích nhật ký!', 'success');
  }

  const badge = document.getElementById('journal-sentiment-badge');
  badge.textContent = `Sắc thái: ${res.sentiment}`;
  badge.className = `badge ${res.sentiment === 'Tích cực' ? 'badge-teal' : res.sentiment === 'Căng thẳng' ? 'badge-warning' : res.sentiment === 'Tiêu cực' ? 'badge-danger' : 'badge-purple'}`;
  document.getElementById('journal-ai-comment').textContent = res.comment;
  document.getElementById('journal-ai-tip').innerHTML = `<strong>Gợi ý:</strong> ${res.tip}`;

  saveState();
  resetJournalForm();
  refreshAllViews();
}

function editJournalEntry(id) {
  const j = appState.journals.find(x => x.id === id);
  if (!j) return;
  document.getElementById('journal-edit-id').value = j.id;
  document.getElementById('journal-title').value = j.title;
  document.getElementById('journal-intensity').value = j.intensity;
  document.getElementById('journal-intensity-val').textContent = `${j.intensity} / 10`;
  document.getElementById('journal-content').value = j.content;
  selectJournalEmotion(j.emotion);
  document.getElementById('journal-form-title').textContent = 'Chỉnh sửa nhật ký';
  document.getElementById('journal-submit-text').textContent = 'Cập nhật';
  document.getElementById('journal-cancel-edit').classList.remove('hidden');
}

function deleteJournalEntry(id) {
  if (!confirm('Xóa nhật ký này?')) return;
  appState.journals = appState.journals.filter(j => j.id !== id);
  saveState();
  refreshAllViews();
}

function resetJournalForm() {
  document.getElementById('journal-edit-id').value = '';
  document.getElementById('journal-form').reset();
  document.getElementById('journal-intensity').value = 7;
  document.getElementById('journal-intensity-val').textContent = '7 / 10';
  selectJournalEmotion('VuiVe');
  document.getElementById('journal-form-title').textContent = 'Viết nhật ký cảm xúc mới';
  document.getElementById('journal-submit-text').textContent = 'Lưu & Phân tích nhật ký';
  document.getElementById('journal-cancel-edit').classList.add('hidden');
}

function renderJournalList() {
  const el = document.getElementById('journal-list');
  if (!el) return;
  const q = (document.getElementById('journal-search')?.value || '').toLowerCase();
  const f = document.getElementById('journal-filter-emotion')?.value || 'ALL';
  const list = appState.journals.filter(j => (j.title.toLowerCase().includes(q) || j.content.toLowerCase().includes(q)) && (f === 'ALL' || j.emotion === f));

  el.innerHTML = list.length ? list.map(j => {
    const m = EMOTIONS[j.emotion];
    const cls = j.sentiment === 'Tích cực' ? 'badge-teal' : j.sentiment === 'Căng thẳng' ? 'badge-warning' : j.sentiment === 'Tiêu cực' ? 'badge-danger' : 'badge-purple';
    return `<div class="journal-item"><div class="journal-item-top"><div><div class="journal-item-title">${m.emoji} ${escapeHTML(j.title)}</div><div class="journal-item-date">${j.date} ${j.time || ''} • Mức độ ${j.intensity}/10</div></div><span class="badge ${cls}">${j.sentiment}</span></div><p class="journal-item-body">${escapeHTML(j.content)}</p><div class="journal-item-footer"><span class="label-muted">Cảm xúc: <strong>${m.label}</strong></span><div class="journal-actions"><button class="btn btn-outline btn-sm" onclick="editJournalEntry('${j.id}')">Sửa</button><button class="btn btn-outline-danger btn-sm" onclick="deleteJournalEntry('${j.id}')">Xóa</button></div></div></div>`;
  }).join('') : `<p class="label-muted">Chưa có nhật ký nào được lưu.</p>`;
}

// 5. LỊCH CẢM XÚC
function changeCalendarMonth(delta) { currentCalendarDate.setMonth(currentCalendarDate.getMonth() + delta); renderMoodCalendar(); }
function resetCalendarToday() { currentCalendarDate = new Date(); selectedCalendarDateStr = formatDateISO(new Date()); renderMoodCalendar(); }

function renderMoodCalendar() {
  const y = currentCalendarDate.getFullYear(), m = currentCalendarDate.getMonth();
  document.getElementById('calendar-month-label').textContent = `Tháng ${m + 1}, ${y}`;
  const firstDay = new Date(y, m, 1).getDay(), daysInMonth = new Date(y, m + 1, 0).getDate();
  let html = Array(firstDay).fill('<div class="cal-day empty"></div>').join('');
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const j = appState.journals.find(x => x.date === ds);
    const meta = j ? EMOTIONS[j.emotion] : null;
    html += `<div class="cal-day ${meta ? meta.cal : ''} ${ds === selectedCalendarDateStr ? 'selected' : ''}" onclick="selectedCalendarDateStr='${ds}';renderMoodCalendar()"><span>${d}</span><span>${meta ? meta.emoji : ''}</span></div>`;
  }
  document.getElementById('calendar-days-grid').innerHTML = html;
  renderCalendarDayDetail(selectedCalendarDateStr);
}

function renderCalendarDayDetail(ds) {
  document.getElementById('cal-selected-date').textContent = `Ngày ${ds}`;
  const box = document.getElementById('calendar-day-detail');
  const entries = appState.journals.filter(j => j.date === ds);
  if (!entries.length) {
    box.innerHTML = `<div class="detail-stat-pill"><p class="label-muted">Chưa có dữ liệu cảm xúc trong ngày này.</p></div><button class="btn btn-soft-purple btn-sm" onclick="navigateTo('mood-journal')">Viết nhật ký ngay</button>`;
    return;
  }
  box.innerHTML = entries.map(j => {
    const m = EMOTIONS[j.emotion];
    const sc = Math.min(100, Math.round((m.score + j.intensity * 10) / 2));
    return `<div class="detail-stat-pill"><span class="label-muted">${j.time || ''} • Điểm: ${sc}/100</span><h4>${m.emoji} ${escapeHTML(j.title)}</h4><p style="font-size:.86rem;margin-top:4px">${escapeHTML(j.content)}</p></div>`;
  }).join('');
}

// 6. THỐNG KÊ PHÂN TÍCH (100% DỮ LIỆU THỰC)
function setAnalyticsTrendMode(mode) {
  analyticsTrendMode = mode;
  document.getElementById('btn-trend-week').classList.toggle('active', mode === 'week');
  document.getElementById('btn-trend-month').classList.toggle('active', mode === 'month');
  renderAnalytics();
}

function renderAnalytics() {
  const stats = computeMoodStats();
  const totalJ = appState.journals.length;
  document.getElementById('ana-top-emotion').textContent = stats.topEmotion ? `${EMOTIONS[stats.topEmotion].label} ${EMOTIONS[stats.topEmotion].emoji}` : 'Chưa có';
  document.getElementById('ana-top-emotion-pct').textContent = stats.topEmotion ? `${stats.counts[stats.topEmotion]} / ${totalJ} nhật ký (${Math.round((stats.counts[stats.topEmotion] / totalJ) * 100)}%)` : '0 bản ghi';
  document.getElementById('ana-avg-score').textContent = `${stats.moodScore} / 100`;
  document.getElementById('ana-total-entries').textContent = totalJ + appState.detections.length + appState.voiceAnalyses.length;

  let bestDay = 'Chưa có', bestScore = 0;
  appState.journals.forEach(j => {
    const sc = Math.min(100, Math.round((EMOTIONS[j.emotion].score + j.intensity * 10) / 2));
    if (sc > bestScore) { bestScore = sc; bestDay = j.date; }
  });
  document.getElementById('ana-best-day').textContent = bestDay;
  document.getElementById('ana-best-day-score').textContent = bestScore ? `Đạt ${bestScore} / 100 điểm` : '—';

  const txtColor = appState.profile.theme === 'dark' ? '#9D9DB8' : '#7A7A95';
  const gridColor = appState.profile.theme === 'dark' ? 'rgba(255,255,255,.06)' : 'rgba(37,36,58,.06)';

  const pieCtx = document.getElementById('analytics-pie-chart');
  if (pieCtx) {
    if (charts.anaPie) charts.anaPie.destroy();
    const keys = Object.keys(EMOTIONS);
    charts.anaPie = new Chart(pieCtx, {
      type: 'pie',
      data: { labels: keys.map(k => EMOTIONS[k].label), datasets: [{ data: stats.hasData ? keys.map(k => stats.counts[k]) : [1], backgroundColor: stats.hasData ? keys.map(k => EMOTIONS[k].color) : ['#E2E4F0'], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: txtColor } }, tooltip: { enabled: stats.hasData } } }
    });
  }

  const lineCtx = document.getElementById('analytics-line-chart');
  if (lineCtx) {
    if (charts.anaLine) charts.anaLine.destroy();
    const days = analyticsTrendMode === 'week' ? 7 : 30;
    const labels = [], vals = [];
    for (let i = days - 1; i >= 0; i--) {
      const iso = getDaysAgoISO(i);
      const d = new Date(); d.setDate(d.getDate() - i);
      labels.push(d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }));
      const list = appState.journals.filter(j => j.date === iso);
      vals.push(list.length ? Math.round(list.reduce((s, j) => s + Math.min(100, Math.round((EMOTIONS[j.emotion].score + j.intensity * 10) / 2)), 0) / list.length) : null);
    }
    charts.anaLine = new Chart(lineCtx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'Điểm tâm trạng', data: vals, borderColor: '#00D4AA', backgroundColor: 'rgba(0,212,170,.16)', fill: true, spanGaps: true, tension: .35 }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100, ticks: { color: txtColor }, grid: { color: gridColor } }, x: { ticks: { color: txtColor }, grid: { display: false } } }, plugins: { legend: { display: false } } }
    });
  }

  const barCtx = document.getElementById('analytics-bar-chart');
  if (barCtx) {
    if (charts.anaBar) charts.anaBar.destroy();
    const sums = [0, 0, 0, 0, 0, 0, 0], cnts = [0, 0, 0, 0, 0, 0, 0];
    appState.journals.forEach(j => {
      const wd = new Date(j.date).getDay();
      const idx = wd === 0 ? 6 : wd - 1;
      sums[idx] += Math.min(100, Math.round((EMOTIONS[j.emotion].score + j.intensity * 10) / 2));
      cnts[idx]++;
    });
    const avgByDay = sums.map((s, i) => cnts[i] ? Math.round(s / cnts[i]) : 0);
    charts.anaBar = new Chart(barCtx, {
      type: 'bar',
      data: { labels: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'], datasets: [{ label: 'Điểm trung bình', data: avgByDay, backgroundColor: '#6C63FF', borderRadius: 8 }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100, ticks: { color: txtColor }, grid: { color: gridColor } }, x: { ticks: { color: txtColor }, grid: { display: false } } }, plugins: { legend: { display: false } } }
    });
  }
}

// 7. TRỢ LÝ AI & HÍT THỞ
function generateAICoachReply(txt) {
  const t = txt.toLowerCase();
  if (t.includes('áp lực') || t.includes('công việc') || t.includes('mệt')) return 'Mình hiểu bạn đang chịu nhiều áp lực. Hãy tạm nghỉ 2 phút, thả lỏng vai và thử bài tập hít thở 4-7-8 ngay bên cạnh để làm dịu nhịp tim nhé.';
  if (t.includes('lo âu') || t.includes('tập trung') || t.includes('sợ')) return 'Khi tâm trí rối bời, bài tập giác quan 5-4-3-2-1 bên phải sẽ giúp bạn neo lại cảm giác an toàn ở hiện tại. Hít thở chậm từng nhịp một nhé.';
  if (t.includes('vui') || t.includes('biết ơn') || t.includes('hạnh phúc')) return 'Thật tuyệt vời! Bạn hãy ghi lại khoảnh khắc tích cực này vào mục "Ghi nhận điều biết ơn" để lưu giữ năng lượng đẹp hôm nay.';
  if (t.includes('thư giãn') || t.includes('hít thở')) return 'Nhịp thở 4-7-8: Hít vào 4 giây, giữ hơi 7 giây, thở ra chậm 8 giây. Lặp lại 3 vòng sẽ giúp hệ thần kinh thư giãn rõ rệt.';
  return 'Cảm ơn bạn đã chia sẻ cùng MoodMirror. Mình luôn lắng nghe bạn — điều gì đang tác động đến cảm xúc của bạn nhiều nhất lúc này?';
}

function renderChatHistory() {
  const el = document.getElementById('chat-messages');
  if (!el) return;
  el.innerHTML = appState.chatHistory.map(m => `<div class="msg-bubble ${m.sender}"><div>${escapeHTML(m.text)}</div><span class="msg-time">${m.time}</span></div>`).join('');
  el.scrollTop = el.scrollHeight;
}
function handleChatSubmit(e) { e.preventDefault(); const i = document.getElementById('chat-input'); if (!i.value.trim()) return; sendQuickPrompt(i.value.trim()); i.value = ''; }
function sendQuickPrompt(txt) {
  const t = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  appState.chatHistory.push({ sender: 'user', text: txt, time: t });
  renderChatHistory();
  setTimeout(() => {
    appState.chatHistory.push({ sender: 'ai', text: generateAICoachReply(txt), time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) });
    saveState(); renderChatHistory();
  }, 350);
}
function clearChatHistory() { appState.chatHistory = [{ sender: 'ai', text: 'Hội thoại đã được làm mới. Hôm nay bạn muốn chia sẻ điều gì?', time: 'Bây giờ' }]; saveState(); renderChatHistory(); }

function toggleBreathingExercise() {
  const btn = document.getElementById('btn-toggle-breathing'), circle = document.getElementById('breathing-circle');
  const phaseEl = document.getElementById('breathing-phase'), secEl = document.getElementById('breathing-seconds'), guideEl = document.getElementById('breathing-guide');
  if (breathingActive) {
    breathingActive = false; clearInterval(breathingInterval);
    circle.className = 'breathing-circle'; phaseEl.textContent = 'Sẵn sàng'; secEl.textContent = '4s';
    guideEl.textContent = 'Nhấn bắt đầu để thực hành nhịp thở thư giãn.';
    btn.innerHTML = `<i data-lucide="play"></i><span>Bắt đầu hít thở</span>`;
    if (window.lucide) lucide.createIcons();
    return;
  }
  breathingActive = true;
  btn.innerHTML = `<i data-lucide="square"></i><span>Dừng bài tập</span>`;
  if (window.lucide) lucide.createIcons();
  const phases = [{ name: 'Hít vào', cls: 'inhale', dur: 4, g: 'Hít vào chậm bằng mũi...' }, { name: 'Giữ hơi', cls: 'hold', dur: 7, g: 'Giữ nhẹ hơi thở...' }, { name: 'Thở ra', cls: 'exhale', dur: 8, g: 'Thở ra từ từ qua miệng...' }];
  let idx = 0, sec = phases[0].dur;
  const upd = () => { circle.className = `breathing-circle ${phases[idx].cls}`; phaseEl.textContent = phases[idx].name; secEl.textContent = `${sec}s`; guideEl.textContent = phases[idx].g; };
  upd();
  breathingInterval = setInterval(() => { if (--sec <= 0) { idx = (idx + 1) % 3; sec = phases[idx].dur; } upd(); }, 1000);
}

function nextGratitudePrompt() { gratitudeIndex = (gratitudeIndex + 1) % GRATITUDE_PROMPTS.length; document.getElementById('gratitude-prompt-text').textContent = GRATITUDE_PROMPTS[gratitudeIndex]; }
function saveGratitudeToJournal() {
  const inp = document.getElementById('gratitude-quick-input'), val = inp.value.trim();
  if (!val) return showToast('Vui lòng nhập điều biết ơn trước khi lưu!', 'error');
  const now = new Date();
  appState.journals.unshift({ id: 'j-' + Date.now(), date: formatDateISO(now), time: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), title: 'Điều biết ơn hôm nay', emotion: 'VuiVe', intensity: 8, content: val, sentiment: 'Tích cực', aiComment: 'Ghi nhận lòng biết ơn giúp nuôi dưỡng năng lượng tích cực.', aiTip: 'Tiếp tục duy trì thói quen tốt đẹp này!' });
  inp.value = ''; saveState(); refreshAllViews(); showToast('Đã lưu vào nhật ký cảm xúc!', 'success');
}

// 8. THỬ THÁCH & HUY HIỆU
function incrementChallenge(id) {
  const c = appState.challenges.find(x => x.id === id);
  if (!c || c.completed) return;
  c.current = Math.min(c.target, c.current + 1);
  if (c.current >= c.target) { c.completed = true; showToast(`Hoàn thành "${c.title}" (+${c.points} điểm)!`, 'success'); }
  saveState(); refreshAllViews();
}

function renderChallenges() {
  let pts = 0, done = 0;
  appState.challenges.forEach(c => { if (c.completed) { pts += c.points; done++; } });
  const pct = Math.round((done / appState.challenges.length) * 100);
  document.getElementById('challenge-total-points').textContent = `${pts} điểm`;
  document.getElementById('challenge-overall-pct').textContent = `${pct}%`;
  document.getElementById('challenge-overall-bar').style.width = `${pct}%`;

  document.getElementById('challenges-list').innerHTML = appState.challenges.map(c => {
    const p = Math.round((c.current / c.target) * 100);
    return `<div class="challenge-item"><div class="challenge-item-top"><strong>${escapeHTML(c.title)}</strong><span class="badge ${c.completed ? 'badge-teal' : 'badge-purple'}">+${c.points} điểm</span></div><p class="challenge-item-desc">${escapeHTML(c.desc)}</p><div class="progress-track"><div class="progress-fill ${c.completed ? 'teal' : 'purple'}" style="width:${p}%"></div></div><div class="challenge-item-bottom"><span class="label-muted">Tiến độ: <strong>${c.current}/${c.target}</strong></span>${c.completed ? `<span class="badge badge-teal">✓ Hoàn thành</span>` : `<button class="btn btn-soft-purple btn-sm" onclick="incrementChallenge('${c.id}')">+ Hoàn thành hôm nay</button>`}</div></div>`;
  }).join('');

  const badges = [
    { icon: '🌱', title: 'Khởi đầu tích cực', desc: 'Viết nhật ký cảm xúc đầu tiên', ok: appState.journals.length >= 1 },
    { icon: '🔥', title: 'Kiên trì 5 ngày', desc: 'Có ít nhất 5 nhật ký cảm xúc', ok: appState.journals.length >= 5 },
    { icon: '💎', title: 'Tâm trí vững vàng', desc: 'Đạt từ 150 điểm thử thách', ok: pts >= 150 },
    { icon: '👑', title: 'Chinh phục toàn bộ', desc: 'Hoàn thành tất cả thử thách', ok: done === appState.challenges.length }
  ];
  document.getElementById('challenge-badge-count').textContent = `${badges.filter(b => b.ok).length} / ${badges.length}`;
  document.getElementById('badges-grid').innerHTML = badges.map(b => `<div class="badge-card ${b.ok ? 'unlocked' : 'locked'}"><div class="badge-card-icon">${b.icon}</div><h4>${b.title}</h4><p>${b.desc}</p></div>`).join('');
}

// 9. BÁO CÁO & XUẤT PDF
function setReportPeriod(p) {
  reportPeriod = p;
  document.getElementById('btn-report-week').classList.toggle('active', p === 'week');
  document.getElementById('btn-report-month').classList.toggle('active', p === 'month');
  renderReports();
}

function renderReports() {
  const isWeek = reportPeriod === 'week', days = isWeek ? 7 : 30;
  const minDate = getDaysAgoISO(days - 1), prevMinDate = getDaysAgoISO(days * 2 - 1);
  const currEntries = appState.journals.filter(j => j.date >= minDate);
  const prevEntries = appState.journals.filter(j => j.date >= prevMinDate && j.date < minDate);

  const calcAvg = list => list.length ? Math.round(list.reduce((s, j) => s + Math.min(100, Math.round((EMOTIONS[j.emotion].score + j.intensity * 10) / 2)), 0) / list.length) : 0;
  const currAvg = calcAvg(currEntries), prevAvg = calcAvg(prevEntries);

  document.getElementById('report-period-tag').textContent = isWeek ? 'BÁO CÁO TUẦN' : 'BÁO CÁO THÁNG';
  document.getElementById('report-date-range').textContent = `Giai đoạn: ${days} ngày gần nhất (${currEntries.length} bản ghi)`;
  document.getElementById('rep-mood-score').textContent = `${currAvg} / 100`;

  if (currEntries.length) {
    const cnt = {};
    currEntries.forEach(j => cnt[j.emotion] = (cnt[j.emotion] || 0) + 1);
    const top = Object.keys(cnt).reduce((a, b) => cnt[a] >= cnt[b] ? a : b);
    document.getElementById('rep-top-emotion').textContent = `${EMOTIONS[top].label} ${EMOTIONS[top].emoji}`;
  } else {
    document.getElementById('rep-top-emotion').textContent = 'Chưa có';
  }

  document.getElementById('rep-comparison').textContent = !currEntries.length ? 'Chưa có dữ liệu kỳ này'
    : !prevEntries.length ? 'Chưa có dữ liệu kỳ trước'
    : `${currAvg - prevAvg >= 0 ? '+' : ''}${currAvg - prevAvg} điểm so với kỳ trước`;

  document.getElementById('rep-overview-text').textContent = currEntries.length
    ? `Trong ${days} ngày qua, bạn đã ghi nhận ${currEntries.length} nhật ký cảm xúc với điểm tâm trạng trung bình đạt ${currAvg}/100.`
    : `Chưa có bản ghi cảm xúc nào trong ${days} ngày gần nhất. Hãy viết nhật ký hằng ngày để hệ thống tổng hợp báo cáo chính xác.`;

  document.getElementById('rep-suggestions-list').innerHTML = [
    'Ghi nhật ký cảm xúc đều đặn 3–5 phút mỗi tối để theo dõi biến thiên tâm trạng.',
    'Sử dụng tính năng nhận diện khuôn mặt hoặc phân tích giọng nói khi cần đánh giá nhanh trạng thái hiện tại.',
    'Thực hành bài tập hít thở 4-7-8 ngay khi nhận thấy điểm căng thẳng tăng cao.'
  ].map(s => `<li>${s}</li>`).join('');

  const ctx = document.getElementById('report-chart');
  if (ctx) {
    if (charts.reportChart) charts.reportChart.destroy();
    const txtColor = appState.profile.theme === 'dark' ? '#9D9DB8' : '#7A7A95';
    const labels = [], data = [];
    for (let i = days - 1; i >= 0; i--) {
      const iso = getDaysAgoISO(i);
      const d = new Date(); d.setDate(d.getDate() - i);
      labels.push(d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }));
      const list = currEntries.filter(j => j.date === iso);
      data.push(list.length ? calcAvg(list) : 0);
    }
    charts.reportChart = new Chart(ctx, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Điểm tâm trạng', data, backgroundColor: '#6C63FF', borderRadius: 6 }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100, ticks: { color: txtColor } }, x: { ticks: { color: txtColor }, grid: { display: false } } }, plugins: { legend: { display: false } } }
    });
  }
}

function exportReportPDF() {
  if (window.html2pdf) {
    html2pdf().set({ margin: 10, filename: `BaoCao_MoodMirror_${formatDateISO(new Date())}.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } })
      .from(document.getElementById('report-printable-area')).save();
  } else window.print();
}

// 10. CÀI ĐẶT
function saveProfileSettings(e) {
  e.preventDefault();
  appState.profile.name = document.getElementById('settings-name').value.trim() || 'Người dùng';
  appState.profile.goal = document.getElementById('settings-goal').value.trim() || 'Cân bằng cảm xúc mỗi ngày';
  saveState(); updateHeaderPersonalization(); showToast('Đã lưu thông tin cá nhân!', 'success');
}
function saveNotificationSettings() {
  appState.profile.reminder = document.getElementById('settings-reminder').checked;
  appState.profile.reminderTime = document.getElementById('settings-reminder-time').value;
  saveState(); showToast('Đã cập nhật nhắc nhở!', 'success');
}
function exportAllDataJSON() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' }));
  a.download = `MoodMirror_${formatDateISO(new Date())}.json`;
  a.click();
}
function clearJournalsOnly() {
  if (!confirm('Xóa toàn bộ nhật ký cảm xúc?')) return;
  appState.journals = []; saveState(); refreshAllViews(); showToast('Đã xóa toàn bộ nhật ký.', 'info');
}
function clearAllAppData() {
  if (!confirm('Xóa toàn bộ dữ liệu và đặt lại về 0?')) return;
  localStorage.removeItem(STORAGE_KEY);
  appState = getInitialState(); saveState(); applyTheme('light'); refreshAllViews();
  showToast('Đã xóa toàn bộ dữ liệu.', 'info');
}

function refreshAllViews() {
  refreshLandingPreview();
  updateHeaderPersonalization();
  renderDashboard();
  updateDetectionChart(null);
  renderDetectionHistory();
  renderVoiceMetrics();
  renderVoiceHistory();
  renderJournalList();
  renderMoodCalendar();
  renderAnalytics();
  renderChatHistory();
  renderChallenges();
  renderReports();
  if (window.lucide) lucide.createIcons();
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  applyTheme(appState.profile.theme);
  drawStaticWaveform(false);
  refreshAllViews();
});