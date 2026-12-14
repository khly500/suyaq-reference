// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌​‌‌​​‌​‌​‌‌​​​​‌​​‌​‌‌‌​​‌‌​​​‌‌​‌‌​‌‌‌‌​‌‌​‌‌​‌وجوه الحراس (رسم خاص باللعبة): لون وقبعة لكل مرحلة، وتعبير حسب الحالة
window.guardFace = function (level, mood) {
  var skin = ['#ffd9a0', '#ffc6d9', '#bde8ff', '#ff9d8a', '#cdbdff', '#a9e6c3', '#ffe27a'][level - 1];
  var ink = '#2a0a4a';
  var hats = [
    '<path d="M30 34q30-30 60 0z" fill="#35e6a0"/>',
    '<circle cx="60" cy="18" r="9" fill="#ff4d8d"/><rect x="57" y="22" width="6" height="12" fill="#ff4d8d"/>',
    '<path d="M28 36q32-40 64 0l-6 3q-26-14-52 0z" fill="#3a7bff"/>',
    '<path d="M34 30l8-16 8 14 10-18 10 18 8-14 8 16z" fill="#c1121f"/>',
    '<path d="M28 36q18-36 62-12l14-8-4 20q-36-18-72 0z" fill="#6c4ad0"/><circle cx="104" cy="16" r="6" fill="#fff"/>',
    '<path d="M28 34q32-30 64 0v6H28z" fill="#1d3557"/><circle cx="60" cy="27" r="6" fill="#ffd60a"/>',
    '<path d="M32 36l-4-28 18 14 14-20 14 20 18-14-4 28z" fill="#ffb300" stroke="#8a5a00" stroke-width="2"/>'
  ];
  var eyes = '<circle cx="46" cy="62" r="5"/><circle cx="74" cy="62" r="5"/>';
  if (level === 5 && mood === 'idle') eyes = '<path d="M39 62h14M67 62h14" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>';
  var mouth = '<path d="M46 82q14 10 28 0" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>';
  var extra = '';
  if (mood === 'think') { eyes = '<circle cx="50" cy="58" r="5"/><circle cx="78" cy="58" r="5"/>'; mouth = '<path d="M50 84h20" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>'; }
  if (mood === 'laugh') { eyes = '<path d="M39 63q7-9 14 0M67 63q7-9 14 0" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>'; mouth = '<path d="M42 77q18 26 36 0z"/>'; }
  if (mood === 'nervous') { mouth = '<path d="M44 84q5-6 10 0t10 0t10 0" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>'; extra = '<path d="M92 48q8 12 0 16q-8-4 0-16z" fill="#3ac7ff"/>'; }
  if (mood === 'shock') { eyes = '<circle cx="46" cy="60" r="8"/><circle cx="74" cy="60" r="8"/><circle cx="48" cy="58" r="3" fill="#fff"/><circle cx="76" cy="58" r="3" fill="#fff"/>'; mouth = '<ellipse cx="60" cy="86" rx="8" ry="10"/>'; }
  if (mood === 'lose') { eyes = '<path d="M40 56l12 12M52 56l-12 12M68 56l12 12M80 56l-12 12" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>'; mouth = '<path d="M46 88q14-10 28 0" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>'; }
  return '<svg viewBox="0 0 120 120" fill="' + ink + '"><circle cx="60" cy="68" r="42" fill="' + skin + '"/>' + hats[level - 1] + eyes + mouth + extra + '</svg>';
};
