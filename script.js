const STORAGE_KEY = 'moodmirror_vi_real_v2';

const EMOTIONS = {
  VuiVe:      { emoji: '😊', label: 'Vui vẻ',      color: '#00D4AA', cal: 'mood-green',  score: 92, group: 'positive' },
  NgacNhien:  { emoji: '😲', label: 'Ngạc nhiên',  color: '#38BDF8', cal: 'mood-green',  score: 82, group: 'positive' },
  BinhThuong: { emoji: '😐', label: 'Bình thường', color: '#6C63FF', cal: 'mood-yellow', score: 70, group: 'neutral'  },
  LoAu:       { emoji: '😨', label: 'Lo âu',       color: '#F97316', cal: 'mood-orange', score: 46, group: 'negative' },
  TucGian:    { emoji: '😡', label: 'Tức giận',    color: '#FB7185', cal: 'mood-orange', score: 40, group: 'negative' },
  BuonBa:     { emoji: '😢', label: 'Buồn bã',     color: '#EF4444', cal: 'mood-red',    score: 36, group: 'negative' }
};

const EMOTION_GUIDANCE = {
  VuiVe: {
    summary: 'Bạn đang mang nguồn năng lượng tích cực, cởi mở và đầy hứng khởi. Đây là trạng thái tuyệt vời để sáng tạo, kết nối và lan tỏa niềm vui đến mọi người xung quanh.',
    advices: [
      'Ghi lại điều khiến bạn mỉm cười hôm nay để làm "kho dự trữ năng lượng" cho những ngày bận rộn.',
      'Chia sẻ lời hỏi thăm hoặc lời cảm ơn chân thành tới một người bạn hoặc người thân.',
      'Tận dụng tinh thần tích cực này để hoàn thành một mục tiêu nhỏ mà bạn yêu thích.'
    ]
  },
  NgacNhien: {
    summary: 'Tâm trí bạn đang đón nhận một điều mới mẻ hoặc bất ngờ. Sự ngạc nhiên giúp đánh thức sự tò mò và mở rộng góc nhìn của bạn trước cuộc sống.',
    advices: [
      'Dành vài giây quan sát xem điều bất ngờ này mang lại cơ hội hoặc bài học gì cho bạn.',
      'Hít thở chậm để sắp xếp lại suy nghĩ trước khi đưa ra quyết định quan trọng.',
      'Ghi chú lại cảm nhận mới mẻ này vào nhật ký để lưu giữ trải nghiệm đáng nhớ.'
    ]
  },
  BinhThuong: {
    summary: 'Tâm trạng của bạn đang ở trạng thái cân bằng, điềm tĩnh và ổn định. Sự bình yên nhẹ nhàng này chính là nền tảng vững chắc cho sức khỏe tinh thần.',
    advices: [
      'Uống một ly nước ấm, vươn vai nhẹ nhàng để cơ thể duy trì sự thư thái.',
      'Dành 5 phút nghe một bản nhạc dịu êm hoặc đọc vài trang sách yêu thích.',
      'Tự thưởng cho mình một lời khen vì đã giữ được nhịp sống ổn định hôm nay.'
    ]
  },
  BuonBa: {
    summary: 'Không sao cả nếu hôm nay lòng bạn có chút chùng xuống. Nỗi buồn là một phần tự nhiên của con người — bạn không cần phải gồng mình tỏ ra ổn ngay lập tức, hãy dịu dàng với chính mình nhé.',
    advices: [
      'Hãy cho phép bản thân nghỉ ngơi một chút: nhắm mắt lại, hít sâu 4 giây và thở ra chậm rãi để thả lỏng lồng ngực.',
      'Nhớ rằng cảm xúc buồn giống như một đám mây ngang qua — nó có mặt lúc này nhưng sẽ không ở lại mãi mãi.',
      'Làm một việc nhỏ thật ấm áp cho bản thân: uống trà ấm, đi dạo hít thở khí trời hoặc nhắn tin cho người bạn tin cậy.',
      'Bạn đã rất cố gắng rồi. Chỉ cần bước từng bước thật nhỏ hôm nay cũng đã là một điều đáng trân trọng.'
    ]
  },
  LoAu: {
    summary: 'Tâm trí bạn đang phải gánh nhiều suy nghĩ và lo lắng cho những điều phía trước. Hãy kéo sự chú ý trở về hiện tại — ngay lúc này bạn đang an toàn và có thể giải quyết từng việc một.',
    advices: [
      'Thực hành ngay nhịp thở 4-7-8 (hít vào 4s – giữ 7s – thở ra 8s) để làm dịu hệ thần kinh trong 1 phút.',
      'Viết 3 điều đang khiến bạn lo ra giấy và chọn ra duy nhất 1 việc nhỏ nhất có thể làm ngay bây giờ.',
      'Thả lỏng hai vai, đặt bàn chân vững trên mặt sàn và thử bài tập giác quan 5-4-3-2-1 ở mục Trợ lý AI.'
    ]
  },
  TucGian: {
    summary: 'Cơn giận thường là tín hiệu cho thấy một giới hạn hoặc kỳ vọng của bạn đang bị chạm tới. Tạm dừng một nhịp trước khi phản ứng sẽ giúp bạn bảo vệ sự bình an của chính mình.',
    advices: [
      'Tạm rời khỏi tình huống gây căng thẳng trong 3–5 phút và uống một ngụm nước mát.',
      'Thở ra thật chậm và dài hơn nhịp hít vào để hạ nhiệt nhịp tim và giải tỏa áp lực.',
      'Viết thẳng những điều khiến bạn bực bội ra nhật ký để trút bỏ gánh nặng cảm xúc một cách an toàn.'
    ]
  }
};

const GRATITUDE_PROMPTS = [
  '"Hôm nay có khoảnh khắc nhỏ nào khiến bạn mỉm cười không?"',
  '"Một điều ở bản thân mà bạn cảm thấy biết ơn hôm nay là gì?"',
  '"Ai đã mang lại cho bạn sự hỗ trợ hoặc cảm giác ấm áp gần đây?"',
  '"Một bản nhạc, món ăn hay góc nhỏ nào giúp bạn thấy bình yên hôm nay?"'
];

let appState = null, charts = {}, selectedJournalEmotion = 'VuiVe', selectedCheckinEmotion = 'VuiVe';
let currentCalendarDate = new Date(), selectedCalendarDateStr = formatDateISO(new Date());
let analyticsTrendMode = 'week', reportPeriod = 'week', gratitudeIndex = 0;
let mediaRecorder = null, audioChunks = [], latestAudioBlob = null;
let recordInterval = null, recordSeconds = 0, waveAnimId = null;
let breathingInterval = null, breathingActive = false;

function formatDateISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function getDaysAgoISO(n) { const d = new Date(); d.setDate(d.getDate() - n); return formatDateISO(d); }
function escapeHTML(s) { return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])); }

function getInitialState() {
  return {
    profile: { name: 'Người dùng', goal: 'Lắng nghe và cân bằng cảm xúc mỗi ngày', theme: 'light', reminder: false, reminderTime: '20:30' },
    journals: [],
    checkins: [],
    voiceAnalyses: [],
    challenges: [
      { id: 'c1', title: '7 ngày ghi nhận cảm xúc', desc: 'Check-in hoặc viết nhật ký cảm xúc đều đặn trong 7 ngày.', current: 0, target: 7, points: 100, completed: false },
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
    appState = raw ? { ...getInitialState(), ...JSON.parse(raw) } : getInitialState();
    if (!Array.isArray(appState.checkins)) appState.checkins = [];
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
function showLanding() { document.getElementById('app-view').classList.add('hidden'); document.getElementById('landing-view').classList.remove('hidden'); refreshLandingPreview(); }
function navigateTo(page) {
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  closeMobileSidebar();
  refreshAllViews();
}
function toggleSidebarCollapse() { document.getElementById('sidebar').classList.toggle('collapsed'); }
function openMobileSidebar() { document.getElementById('sidebar').classList.add('mobile-open'); document.getElementById('sidebar-backdrop').classList.add('active'); }
function closeMobileSidebar() { document.getElementById('sidebar').classList.remove('mobile-open'); document.getElementById('sidebar-backdrop').classList.remove('active'); }

// Tính điểm 1 bản ghi cảm xúc
function calcEntryScore(emotionKey, intensity) {
  const k = EMOTIONS[emotionKey] ? emotionKey : 'BinhThuong';
  const base = EMOTIONS[k].score;
  const factor = (Number(intensity) || 5) / 10;
  if (k === 'VuiVe' || k === 'NgacNhien') return Math.min(100, Math.round(base * (0.85 + factor * 0.15)));
  if (k === 'BinhThuong') return 70;
  return Math.max(20, Math.round(base * (1.15 - factor * 0.25)));
}

// Tính toán thống kê 100% từ dữ liệu thực (nhật ký + check-in icon)
function computeMoodStats() {
  const counts = { VuiVe: 0, NgacNhien: 0, BinhThuong: 0, LoAu: 0, TucGian: 0, BuonBa: 0 };
  const combined = [
    ...(appState.journals || []).map(j => ({ emotion: j.emotion, intensity: j.intensity })),
    ...(appState.checkins || []).map(c => ({ emotion: c.emotion, intensity: c.intensity }))
  ];
  if (!combined.length) {
    return { hasData: false, happyPct: 0, neutralPct: 0, sadPct: 0, moodScore: 0, topEmotion: null, counts, totalRecords: 0 };
  }
  let totalScore = 0;
  combined.forEach(item => {
    const k = EMOTIONS[item.emotion] ? item.emotion : 'BinhThuong';
    counts[k]++;
    totalScore += calcEntryScore(k, item.intensity);
  });
  const total = combined.length;
  const happyPct = Math.round(((counts.VuiVe + counts.NgacNhien) / total) * 100);
  const neutralPct = Math.round((counts.BinhThuong / total) * 100);
  const sadPct = Math.max(0, 100 - happyPct - neutralPct);
  const moodScore = Math.round(totalScore / total);
  const topEmotion = Object.keys(counts).reduce((a, b) => counts[a] >= counts[b] ? a : b);
  return { hasData: true, happyPct, neutralPct, sadPct, moodScore, topEmotion, counts, totalRecords: total };
}

function refreshLandingPreview() {
  const s = computeMoodStats();
  document.getElementById('hero-preview-score').textContent = s.moodScore;
  document.getElementById('hero-preview-happy').textContent = `${s.happyPct}%`;
  document.getElementById('hero-preview-neutral').textContent = `${s.neutralPct}%`;
  document.getElementById('hero-preview-sad').textContent = `${s.sadPct}%`;
  document.getElementById('hero-preview-status').textContent = s.hasData
    ? `Tổng hợp từ ${s.totalRecords} lượt check-in và nhật ký cảm xúc thực tế của bạn.`
    : 'Chưa có dữ liệu ghi nhận. Hãy chọn biểu tượng cảm xúc hoặc viết nhật ký đầu tiên.';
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
    scoreDesc.textContent = 'Hãy check-in cảm xúc hoặc viết nhật ký để tính điểm tâm trạng thực tế.';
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
    scoreDesc.textContent = 'Bạn đang có nhiều cảm xúc buồn bã/lo âu, hãy nghỉ ngơi và chăm sóc bản thân nhé.';
  }

  const allDates = new Set([
    ...appState.journals.map(j => j.date),
    ...appState.checkins.map(c => c.date)
  ]);
  const totalPoints = appState.challenges.reduce((s, c) => s + (c.completed ? c.points : 0), 0);
  document.getElementById('dash-journal-count').textContent = appState.journals.length;
  document.getElementById('dash-streak-count').textContent = `${allDates.size} ngày`;
  document.getElementById('dash-points-count').textContent = totalPoints;
  document.getElementById('dash-top-emotion').textContent = stats.topEmotion ? `${EMOTIONS[stats.topEmotion].label} ${EMOTIONS[stats.topEmotion].emoji}` : 'Chưa có';

  const actEl = document.getElementById('dashboard-activities');
  const items = [
    ...appState.checkins.slice(0, 3).map(c => ({
      emoji: EMOTIONS[c.emotion].emoji,
      title: `Check-in cảm xúc: ${EMOTIONS[c.emotion].label}`,
      meta: `${c.date} ${c.time || ''} • Mức độ ${c.intensity}/10${c.note ? ' • ' + c.note : ''}`,
      badge: EMOTIONS[c.emotion].group === 'negative' ? 'Cần vỗ về' : EMOTIONS[c.emotion].group === 'positive' ? 'Tích cực' : 'Ổn định',
      cls: EMOTIONS[c.emotion].group === 'negative' ? 'badge-warning' : EMOTIONS[c.emotion].group === 'positive' ? 'badge-teal' : 'badge-purple'
    })),
    ...appState.journals.slice(0, 3).map(j => ({
      emoji: EMOTIONS[j.emotion].emoji, title: `Nhật ký: ${j.title}`,
      meta: `${j.date} ${j.time || ''} • Mức độ ${j.intensity}/10`, badge: j.sentiment,
      cls: j.sentiment === 'Tích cực' ? 'badge-teal' : j.sentiment === 'Căng thẳng' ? 'badge-warning' : 'badge-purple'
    })),
    ...appState.voiceAnalyses.slice(0, 2).map(v => ({
      emoji: '🎙️', title: `Giọng nói: ${v.label}`,
      meta: `${v.time} • Năng lượng ${v.metrics['Năng lượng']}% • Căng thẳng ${v.metrics['Căng thẳng']}%`, badge: 'Âm thanh', cls: 'badge-teal'
    }))
  ];

  actEl.innerHTML = items.length
    ? items.slice(0, 5).map(i => `<div class="activity-item"><div class="activity-left"><div class="activity-emoji">${i.emoji}</div><div><div class="activity-title">${escapeHTML(i.title)}</div><div class="activity-meta">${escapeHTML(i.meta)}</div></div></div><span class="badge ${i.cls}">${escapeHTML(i.badge)}</span></div>`).join('')
    : `<p class="label-muted">Chưa có hoạt động nào. Hãy chọn biểu tượng cảm xúc, viết nhật ký hoặc thu âm giọng nói để bắt đầu.</p>`;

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
      const dayItems = [
        ...appState.journals.filter(j => j.date === iso),
        ...appState.checkins.filter(c => c.date === iso)
      ];
      if (dayItems.length) {
        const avg = Math.round(dayItems.reduce((s, item) => s + calcEntryScore(item.emotion, item.intensity), 0) / dayItems.length);
        scores.push(avg);
      } else {
        scores.push(null);
      }
    }
    charts.dashLine = new Chart(lineCtx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'Điểm tâm trạng', data: scores, borderColor: '#6C63FF', backgroundColor: 'rgba(108,99,255,.15)', fill: true, spanGaps: true, tension: .35, pointRadius: 5, pointBackgroundColor: '#00D4AA' }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100, ticks: { color: txtColor }, grid: { color: gridColor } }, x: { ticks: { color: txtColor }, grid: { display: false } } }, plugins: { legend: { display: false } } }
    });
  }
}

// 2. CHECK-IN & PHÂN TÍCH BIỂU TƯỢNG CẢM XÚC
function selectCheckinEmotion(emoKey) {
  if (!EMOTIONS[emoKey]) return;
  selectedCheckinEmotion = emoKey;
  document.querySelectorAll('.emo-checkin-card').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.emotion === emoKey);
  });
  const meta = EMOTIONS[emoKey];
  document.getElementById('checkin-result-emoji').textContent = meta.emoji;
  document.getElementById('checkin-result-name').textContent = meta.label;
}

function analyzeSelectedEmotion() {
  const emoKey = selectedCheckinEmotion;
  const meta = EMOTIONS[emoKey];
  const intensity = Number(document.getElementById('checkin-intensity').value) || 7;
  const note = document.getElementById('checkin-note').value.trim();
  const guide = EMOTION_GUIDANCE[emoKey];
  const score = calcEntryScore(emoKey, intensity);
  const isNegative = meta.group === 'negative';

  document.getElementById('checkin-result-emoji').textContent = meta.emoji;
  document.getElementById('checkin-result-name').textContent = `${meta.label} (${intensity}/10)`;

  const badge = document.getElementById('checkin-result-badge');
  const statusBadge = document.getElementById('checkin-status-badge');
  if (isNegative) {
    badge.textContent = 'Lời khuyên tích cực dành cho bạn';
    badge.className = 'badge badge-warning';
    statusBadge.textContent = 'Cần được vỗ về';
    statusBadge.className = 'badge badge-warning';
  } else if (meta.group === 'positive') {
    badge.textContent = 'Năng lượng tích cực';
    badge.className = 'badge badge-teal';
    statusBadge.textContent = 'Tâm trạng tích cực';
    statusBadge.className = 'badge badge-teal';
  } else {
    badge.textContent = 'Trạng thái cân bằng';
    badge.className = 'badge badge-purple';
    statusBadge.textContent = 'Tâm trạng ổn định';
    statusBadge.className = 'badge badge-purple';
  }

  document.getElementById('checkin-result-score').innerHTML = `Chỉ số cân bằng hiện tại: <strong>${score} / 100</strong>${note ? ` • Ghi chú: <em>"${escapeHTML(note)}"</em>` : ''}`;

  const box = document.getElementById('checkin-analysis-box');
  box.classList.toggle('supportive', isNegative);

  let summaryText = guide.summary;
  if (note) {
    const lowNote = note.toLowerCase();
    if (isNegative && (lowNote.includes('thi') || lowNote.includes('bài') || lowNote.includes('học') || lowNote.includes('việc') || lowNote.includes('deadline'))) {
      summaryText += ' Áp lực học tập và công việc đôi khi khiến bạn kiệt sức, nhưng kết quả một ngày không định nghĩa giá trị con người bạn.';
    } else if (isNegative && (lowNote.includes('một mình') || lowNote.includes('cô đơn') || lowNote.includes('cãi') || lowNote.includes('nhớ'))) {
      summaryText += ' Khi cảm thấy lạc lõng hay tổn thương trong các mối quan hệ, sự dịu dàng với bản thân lại càng quan trọng hơn bao giờ hết.';
    }
  }
  document.getElementById('checkin-analysis-text').textContent = summaryText;

  document.getElementById('checkin-advice-list').innerHTML = guide.advices
    .map(tip => `<div class="advice-pill-item">✨ ${escapeHTML(tip)}</div>`)
    .join('');

  document.getElementById('checkin-support-actions').classList.toggle('hidden', !isNegative);

  const now = new Date();
  appState.checkins.unshift({
    id: 'c-' + Date.now(),
    date: formatDateISO(now),
    time: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    emotion: emoKey,
    intensity,
    note,
    score
  });
  appState.checkins = appState.checkins.slice(0, 12);
  saveState();
  renderCheckinHistory();
  renderDashboard();
  renderAnalytics();
  refreshLandingPreview();
  if (window.lucide) lucide.createIcons();

  showToast(isNegative
    ? `Đã phân tích cảm xúc ${meta.label}. Hãy đọc lời khuyên tích cực bên cạnh nhé!`
    : `Đã ghi nhận cảm xúc: ${meta.label} (${score}/100)`, 'success');
}

function saveCheckinToJournal() {
  const meta = EMOTIONS[selectedCheckinEmotion];
  const intensity = Number(document.getElementById('checkin-intensity').value) || 7;
  const note = document.getElementById('checkin-note').value.trim();
  const content = note || `Check-in cảm xúc ${meta.label.toLowerCase()} với mức độ ${intensity}/10.`;
  const res = analyzeJournalSentiment(content, selectedCheckinEmotion);
  const now = new Date();

  appState.journals.unshift({
    id: 'j-' + Date.now(),
    date: formatDateISO(now),
    time: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    title: `Cảm xúc lúc này: ${meta.label}`,
    emotion: selectedCheckinEmotion,
    intensity,
    content,
    sentiment: res.sentiment,
    aiComment: res.comment,
    aiTip: res.tip
  });
  saveState();
  refreshAllViews();
  showToast('Đã lưu cảm xúc vào Nhật ký!', 'success');
}

function renderCheckinHistory() {
  const el = document.getElementById('checkin-history-list');
  if (!el) return;
  el.innerHTML = appState.checkins.length
    ? appState.checkins.slice(0, 6).map(c => {
        const m = EMOTIONS[c.emotion];
        return `<div class="compact-history-item"><div><strong>${m.emoji} ${m.label}</strong> <span class="label-muted">(${c.intensity}/10)</span><div class="label-muted">${c.date} ${c.time}${c.note ? ' • ' + escapeHTML(c.note) : ''}</div></div><span class="badge ${m.group === 'negative' ? 'badge-warning' : 'badge-teal'}">${c.score}/100</span></div>`;
      }).join('')
    : `<p class="label-muted">Chưa có lịch sử check-in cảm xúc. Hãy chọn một biểu tượng phía trên!</p>`;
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
    const entry = appState.journals.find(x => x.date === ds) || appState.checkins.find(x => x.date === ds);
    const meta = entry ? EMOTIONS[entry.emotion] : null;
    html += `<div class="cal-day ${meta ? meta.cal : ''} ${ds === selectedCalendarDateStr ? 'selected' : ''}" onclick="selectedCalendarDateStr='${ds}';renderMoodCalendar()"><span>${d}</span><span>${meta ? meta.emoji : ''}</span></div>`;
  }
  document.getElementById('calendar-days-grid').innerHTML = html;
  renderCalendarDayDetail(selectedCalendarDateStr);
}

function renderCalendarDayDetail(ds) {
  document.getElementById('cal-selected-date').textContent = `Ngày ${ds}`;
  const box = document.getElementById('calendar-day-detail');
  const entries = appState.journals.filter(j => j.date === ds);
  const checkins = appState.checkins.filter(c => c.date === ds);
  if (!entries.length && !checkins.length) {
    box.innerHTML = `<div class="detail-stat-pill"><p class="label-muted">Chưa có dữ liệu cảm xúc trong ngày này.</p></div><button class="btn btn-soft-purple btn-sm" onclick="navigateTo('emotion-checkin')">Check-in cảm xúc ngay</button>`;
    return;
  }
  const journalHtml = entries.map(j => {
    const m = EMOTIONS[j.emotion];
    const sc = calcEntryScore(j.emotion, j.intensity);
    return `<div class="detail-stat-pill"><span class="label-muted">Nhật ký • ${j.time || ''} • Điểm: ${sc}/100</span><h4>${m.emoji} ${escapeHTML(j.title)}</h4><p style="font-size:.86rem;margin-top:4px">${escapeHTML(j.content)}</p></div>`;
  }).join('');
  const checkinHtml = checkins.map(c => {
    const m = EMOTIONS[c.emotion];
    return `<div class="detail-stat-pill"><span class="label-muted">Check-in • ${c.time || ''} • Điểm: ${c.score}/100</span><h4>${m.emoji} ${m.label} (${c.intensity}/10)</h4>${c.note ? `<p style="font-size:.86rem;margin-top:4px">${escapeHTML(c.note)}</p>` : ''}</div>`;
  }).join('');
  box.innerHTML = journalHtml + checkinHtml;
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
  const totalC = appState.checkins.length;
  document.getElementById('ana-top-emotion').textContent = stats.topEmotion ? `${EMOTIONS[stats.topEmotion].label} ${EMOTIONS[stats.topEmotion].emoji}` : 'Chưa có';
  document.getElementById('ana-top-emotion-pct').textContent = stats.topEmotion ? `${stats.counts[stats.topEmotion]} / ${stats.totalRecords} bản ghi (${Math.round((stats.counts[stats.topEmotion] / stats.totalRecords) * 100)}%)` : '0 bản ghi';
  document.getElementById('ana-avg-score').textContent = `${stats.moodScore} / 100`;
  document.getElementById('ana-total-entries').textContent = totalJ + totalC + appState.voiceAnalyses.length;

  let bestDay = 'Chưa có', bestScore = 0;
  [...appState.journals, ...appState.checkins].forEach(item => {
    const sc = calcEntryScore(item.emotion, item.intensity);
    if (sc > bestScore) { bestScore = sc; bestDay = item.date; }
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
      const list = [...appState.journals.filter(j => j.date === iso), ...appState.checkins.filter(c => c.date === iso)];
      vals.push(list.length ? Math.round(list.reduce((s, item) => s + calcEntryScore(item.emotion, item.intensity), 0) / list.length) : null);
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
    [...appState.journals, ...appState.checkins].forEach(item => {
      const wd = new Date(item.date).getDay();
      const idx = wd === 0 ? 6 : wd - 1;
      sums[idx] += calcEntryScore(item.emotion, item.intensity);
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
  if (t.includes('buồn') || t.includes('hụt hẫng') || t.includes('khóc') || t.includes('tệ')) return 'Mình thương cảm với nỗi buồn của bạn lúc này. Bạn không cần phải vội vàng mạnh mẽ đâu — hãy cho phép mình nghỉ ngơi một chút, uống một cốc nước ấm và nhớ rằng ngày mai luôn mang theo những điều nhẹ nhàng hơn.';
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
    { icon: '🌱', title: 'Khởi đầu tích cực', desc: 'Check-in hoặc viết nhật ký cảm xúc đầu tiên', ok: (appState.journals.length + appState.checkins.length) >= 1 },
    { icon: '🔥', title: 'Kiên trì 5 lượt', desc: 'Có ít nhất 5 lượt ghi nhận cảm xúc', ok: (appState.journals.length + appState.checkins.length) >= 5 },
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
  const allItems = [...appState.journals, ...appState.checkins];
  const currEntries = allItems.filter(j => j.date >= minDate);
  const prevEntries = allItems.filter(j => j.date >= prevMinDate && j.date < minDate);

  const calcAvg = list => list.length ? Math.round(list.reduce((s, item) => s + calcEntryScore(item.emotion, item.intensity), 0) / list.length) : 0;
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
    ? `Trong ${days} ngày qua, bạn đã ghi nhận ${currEntries.length} lượt cảm xúc với điểm tâm trạng trung bình đạt ${currAvg}/100.`
    : `Chưa có bản ghi cảm xúc nào trong ${days} ngày gần nhất. Hãy check-in biểu tượng cảm xúc hoặc viết nhật ký hằng ngày để hệ thống tổng hợp báo cáo chính xác.`;

  document.getElementById('rep-suggestions-list').innerHTML = [
    'Check-in biểu tượng cảm xúc 1–2 lần mỗi ngày để kịp thời nhận diện và điều chỉnh tâm trạng.',
    'Khi chọn cảm xúc buồn hoặc lo âu, hãy áp dụng ngay lời khuyên tích cực và bài tập hít thở 4-7-8.',
    'Viết nhật ký cảm xúc ngắn mỗi tối để lưu giữ những khoảnh khắc biết ơn.'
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
  renderCheckinHistory();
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
