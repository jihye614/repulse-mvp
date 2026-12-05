import { useRef, useState } from 'react';
import './FabricStudio.css';

// 단순 직사각형 재단 도안 시연. 실제 제품 제작 전 종이/원단 시제품 검증 필요.
const PATTERNS = [
  {
    id: 'rounded-wallet', name: '라운드 플랩 반지갑', level: '중급',
    cutW: 34, cutH: 19, pieces: 1, finished: '약 11 × 9 cm', seam: 1,
    desc: '둥근 덮개 · 반 접는 본체 · 카드 포켓 2장',
    wallet: true,
    steps: [
      '본체 24 × 11 cm 1장, 둥근 플랩 12 × 8 cm 1장, 카드 포켓 11 × 7 cm 2장을 자릅니다.',
      '카드 포켓의 위쪽 가장자리를 접어 마감하고, 본체 안쪽에 위치를 잡아 고정합니다.',
      '둥근 플랩의 곡선 가장자리를 바이어스 테이프 또는 별도 안감으로 마감합니다.',
      '본체에 플랩과 카드 포켓을 연결하고, 접는 선에 맞춰 반으로 접습니다.',
      '가장자리와 잠금 장식을 마감하고 실제 카드 크기로 시험해 봅니다.',
    ],
  },
  {
    id: 'coaster', name: '패브릭 컵받침', level: '초급',
    cutW: 14, cutH: 14, pieces: 2, finished: '약 12 × 12 cm', seam: 1,
    desc: '앞면과 뒷면을 재단하는 기본 사각형 컵받침',
    steps: [
      '14 × 14 cm 조각을 2장 재단합니다.',
      '겉면끼리 마주 보게 겹친 뒤, 가장자리에서 1 cm 안쪽을 봉제합니다. 뒤집을 구멍 약 4 cm를 남깁니다.',
      '모서리의 시접을 조심스럽게 정리하고 뒤집은 뒤, 구멍을 접어 닫습니다.',
      '가장자리를 상침해 마무리합니다.',
    ],
  },
  {
    id: 'bookmark', name: '패브릭 책갈피', level: '초급',
    cutW: 7, cutH: 17, pieces: 2, finished: '약 5 × 15 cm', seam: 1,
    desc: '자투리 원단으로 만드는 얇은 직사각형 책갈피',
    steps: [
      '7 × 17 cm 조각을 2장 재단합니다.',
      '겉면끼리 마주 보게 겹치고, 1 cm 시접으로 가장자리를 봉제하되 뒤집을 구멍을 남깁니다.',
      '모서리를 정리하고 뒤집어 다림질합니다.',
      '뒤집는 구멍을 닫고 가장자리를 상침합니다.',
    ],
  },
  {
    id: 'pouch', name: '미니 수납 주머니', level: '초급',
    cutW: 18, cutH: 16, pieces: 2, finished: '약 16 × 12 cm', seam: 1,
    desc: '지퍼 없이 윗부분이 열린 간단한 수납 주머니',
    steps: [
      '18 × 16 cm 조각을 2장 재단합니다. 각 조각의 윗변에서 3 cm를 시접·접음 부분으로 사용합니다.',
      '두 조각 모두 윗변을 1 cm 접고 다시 2 cm 접어 박음질합니다.',
      '겉면끼리 맞대고 양옆과 밑변을 1 cm 시접으로 봉제합니다.',
      '모서리를 정리한 뒤 겉으로 뒤집어 마무리합니다.',
    ],
  },
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const numeric = (value) => Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0;
const round = (n) => Math.round(n * 10) / 10;

function makePatternSvg(pattern) {
  const x = 15;
  const y = 44;
  const w = pattern.cutW * 10;
  const h = pattern.cutH * 10;
  const sx = pattern.seam * 10;
  const topInset = pattern.id === 'pouch' ? 30 : sx;
  // mm 단위의 A4 SVG. 인쇄 설정에서 반드시 100% / 실제 크기를 선택해야 한다.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">
  <rect width="210" height="297" fill="white"/>
  <text x="15" y="16" font-family="sans-serif" font-size="6" font-weight="bold">Re:Pulse · ${pattern.name}</text>
  <text x="15" y="25" font-family="sans-serif" font-size="4">재단: ${pattern.cutW} × ${pattern.cutH} cm / 같은 조각 ${pattern.pieces}장</text>
  <text x="15" y="32" font-family="sans-serif" font-size="3.5">실선 = 재단선 · 점선 = 봉제선/접음 기준 · 인쇄 100%</text>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8efe6" stroke="#1f4935" stroke-width="0.65"/>
  <rect x="${x + sx}" y="${y + topInset}" width="${w - sx * 2}" height="${h - topInset - sx}" fill="none" stroke="#638b70" stroke-dasharray="3 2" stroke-width="0.5"/>
  <text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" font-family="sans-serif" font-size="4.5">${pattern.name}</text>
  <text x="${x + w / 2}" y="${y + h / 2 + 7}" text-anchor="middle" font-family="sans-serif" font-size="3.5">${pattern.cutW} × ${pattern.cutH} cm</text>
  <rect x="15" y="264" width="10" height="10" stroke="#222" stroke-width="0.5" fill="none"/>
  <text x="29" y="271" font-family="sans-serif" font-size="4">검증 눈금 1 × 1 cm</text>
  <text x="15" y="284" font-family="sans-serif" font-size="3.3">※ 가정용 직사각형 예시 도안입니다. 실제 원단으로 시험 제작 후 사용하세요.</text>
  </svg>`;
}

// 곡선형 덮개와 카드 포켓을 구분해 보여 주는 도안 구성 시안.
// 도형의 치수는 재단 외곽의 경계 상자 기준이며, 시험 제작 전 검증이 필요합니다.
function WalletPatternIllustration() {
  return (
    <div className="rp-wallet-illustration">
      <div className="rp-wallet-title">라운드 플랩 반지갑 · 도안 구성</div>
      <svg viewBox="0 0 370 270" role="img" aria-label="둥근 플랩 반지갑의 완성 모습과 본체, 카드 포켓 두 장, 둥근 플랩 재단 구성">
        <g transform="translate(12 9)">
          <rect x="7" y="27" width="132" height="94" rx="9" fill="#a6bca5" stroke="#294b3a" strokeWidth="2.2" />
          <path d="M8 38 H138 V73 Q135 111 73 113 Q12 111 8 73 Z" fill="#cedecc" stroke="#294b3a" strokeWidth="2.2" />
          <circle cx="73" cy="97" r="5.5" fill="#f8f6ef" stroke="#294b3a" strokeWidth="1.6" />
          <path d="M27 46 H119" stroke="#edf4ea" strokeDasharray="5 4" strokeWidth="2" />
          <text x="73" y="145" fontSize="12" fontWeight="700" textAnchor="middle" fill="#294b3a">완성 모습 예시</text>
        </g>
        <g transform="translate(177 9)" fontSize="11" fill="#294b3a">
          <text x="92" y="11" textAnchor="middle" fontWeight="700">재단할 조각들</text>
          <rect x="8" y="24" width="174" height="80" fill="#a4bba1" stroke="#294b3a" strokeWidth="1.9" />
          <path d="M95 24 V104" stroke="#fff" strokeWidth="1.5" strokeDasharray="5 3" />
          <text x="95" y="64" textAnchor="middle">본체 24 × 11</text>
          <path d="M8 128 H94 V156 Q94 191 51 194 Q8 191 8 156 Z" fill="#c8dbc5" stroke="#294b3a" strokeWidth="2" />
          <text x="51" y="158" textAnchor="middle">둥근 플랩</text>
          <text x="51" y="173" textAnchor="middle" fontSize="9">12 × 8</text>
          <rect x="105" y="128" width="77" height="47" fill="#dbe7d5" stroke="#294b3a" strokeWidth="1.8" />
          <rect x="105" y="185" width="77" height="47" fill="#dbe7d5" stroke="#294b3a" strokeWidth="1.8" />
          <text x="143" y="156" fontSize="10" textAnchor="middle">포켓 ①</text>
          <text x="143" y="213" fontSize="10" textAnchor="middle">포켓 ②</text>
        </g>
        <text x="185" y="264" textAnchor="middle" fontSize="10" fill="#637b66">실선 재단 경계 · 점선 접는 선 · 크기 단위 cm</text>
      </svg>
    </div>
  );
}

function walletSvg(part) {
  const common = (title, body, landscape = false) => `<svg xmlns="http://www.w3.org/2000/svg" width="${landscape ? 297 : 210}mm" height="${landscape ? 210 : 297}mm" viewBox="0 0 ${landscape ? 297 : 210} ${landscape ? 210 : 297}">
  <rect width="100%" height="100%" fill="white" />
  <text x="15" y="15" font-family="sans-serif" font-size="6" font-weight="bold">Re:Pulse · 라운드 플랩 반지갑 · ${title}</text>
  <text x="15" y="24" font-family="sans-serif" font-size="3.6">실선: 재단선 / 점선: 접는 선 또는 시접 안내 · 100% 크기로 인쇄</text>
  ${body}
  <rect x="${landscape ? 266 : 181}" y="${landscape ? 186 : 264}" width="10" height="10" fill="none" stroke="#222" stroke-width="0.6" />
  <text x="15" y="${landscape ? 195 : 285}" font-family="sans-serif" font-size="3.2">시안용 도안입니다. 인쇄된 검증 눈금(10×10mm)을 확인하고 시험 제작하세요.</text>
</svg>`;
  if (part === 'body') {
    return common('본체 1장 / 24×11cm', `
      <rect x="22" y="41" width="240" height="110" fill="#d9e6d7" stroke="#294b3a" stroke-width="0.7" />
      <rect x="32" y="51" width="220" height="90" fill="none" stroke="#527959" stroke-dasharray="3 2" stroke-width="0.45" />
      <line x1="142" x2="142" y1="41" y2="151" stroke="#294b3a" stroke-dasharray="4 3" stroke-width="0.6" />
      <text x="142" y="93" text-anchor="middle" font-family="sans-serif" font-size="5">본체</text>
      <text x="142" y="103" text-anchor="middle" font-family="sans-serif" font-size="4">접는 선</text>
      <text x="142" y="165" text-anchor="middle" font-family="sans-serif" font-size="4">가로 24 cm · 세로 11 cm · 1장</text>`, true);
  }
  return common('플랩·포켓', `
    <path d="M18 40 H138 V75 Q138 120 78 120 Q18 120 18 75 Z" fill="#d5e6d1" stroke="#294b3a" stroke-width="0.7" />
    <text x="78" y="77" text-anchor="middle" font-family="sans-serif" font-size="4.5">둥근 플랩 12 × 8 cm · 1장</text>
    <rect x="18" y="135" width="110" height="70" fill="#e4ece0" stroke="#294b3a" stroke-width="0.7" />
    <text x="73" y="173" text-anchor="middle" font-family="sans-serif" font-size="4.5">카드 포켓 ①</text>
    <rect x="18" y="213" width="110" height="70" fill="#e4ece0" stroke="#294b3a" stroke-width="0.7" />
    <text x="73" y="252" text-anchor="middle" font-family="sans-serif" font-size="4.5">카드 포켓 ②</text>
    <text x="142" y="190" font-family="sans-serif" font-size="3.4">포켓 각 11×7cm</text>`);
}

export default function FabricStudio({ onBack }) {
  const [photo, setPhoto] = useState('');
  const [fabricW, setFabricW] = useState('80');
  const [fabricH, setFabricH] = useState('80');
  const [shape, setShape] = useState('rectangle');
  const [selection, setSelection] = useState(null);
  const [productId, setProductId] = useState('rounded-wallet');
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const dragStart = useRef(null);
  const fileInput = useRef(null);
  const imageUrl = useRef('');

  const product = PATTERNS.find((p) => p.id === productId);
  const selectionRect = selection ?? { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
  const selectionForShape = (() => {
    if (shape !== 'square') return selectionRect;
    const fw = numeric(fabricW);
    const fh = numeric(fabricH);
    if (!fw || !fh) return selectionRect;
    const sideCm = Math.min(selectionRect.w * fw, selectionRect.h * fh);
    return { ...selectionRect, w: sideCm / fw, h: sideCm / fh };
  })();
  const usableW = numeric(fabricW) * selectionForShape.w;
  const usableH = numeric(fabricH) * selectionForShape.h;
  const countA = Math.floor(usableW / product.cutW) * Math.floor(usableH / product.cutH);
  const countB = Math.floor(usableW / product.cutH) * Math.floor(usableH / product.cutW);
  const rotated = countB > countA;
  const pieces = Math.max(0, countA, countB);
  const finishedCount = Math.floor(pieces / product.pieces);
  const usage = usableW * usableH ? Math.min(100, (pieces * product.cutW * product.cutH / (usableW * usableH)) * 100) : 0;
  const overallUsage = numeric(fabricW) * numeric(fabricH) ? (pieces * product.cutW * product.cutH / (numeric(fabricW) * numeric(fabricH))) * 100 : 0;
  const cols = rotated ? Math.floor(usableW / product.cutH) : Math.floor(usableW / product.cutW);
  const rows = rotated ? Math.floor(usableH / product.cutW) : Math.floor(usableH / product.cutH);

  function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일을 선택해 주세요.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('12MB 이하 사진을 선택해 주세요.');
      return;
    }
    if (imageUrl.current) URL.revokeObjectURL(imageUrl.current);
    imageUrl.current = URL.createObjectURL(file);
    setPhoto(imageUrl.current);
    setSelection(null);
    setStep(1);
    setError('');
  }

  function relativePoint(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    };
  }
  function pointerDown(e) {
    if (!photo) return;
    const p = relativePoint(e);
    dragStart.current = p;
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelection({ x: p.x, y: p.y, w: 0, h: 0 });
  }
  function pointerMove(e) {
    if (!dragStart.current) return;
    const p = relativePoint(e);
    const start = dragStart.current;
    setSelection({ x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) });
  }
  function pointerUp() {
    dragStart.current = null;
    setSelection((s) => !s || s.w < 0.03 || s.h < 0.03 ? null : s);
  }
  function proceed() {
    setError('');
    if (!photo) return setError('먼저 원단 사진을 촬영하거나 업로드해 주세요.');
    if (!numeric(fabricW) || !numeric(fabricH) || numeric(fabricW) > 1000 || numeric(fabricH) > 1000) {
      return setError('실제 가로·세로 길이를 0보다 크고 1000cm 이하로 입력해 주세요.');
    }
    if (step < 3) setStep(step + 1);
  }
  function downloadPattern(part) {
    const svg = product.wallet ? walletSvg(part) : makePatternSvg(product);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `RePulse_${product.id}_${product.wallet ? (part === 'body' ? 'body_A4_landscape' : 'flap_pockets_A4_portrait') : 'A4'}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="rp-studio">
      <div className="rp-studio-wrap">
        <header className="rp-head">
          <div>
            <div className="rp-eyebrow">RE:PULSE · FABRIC STUDIO</div>
            <h1>남겨진 원단에<br />새로운 쓰임을.</h1>
            <p>사진에서 활용 영역을 표시하고, 원하는 제품의 재단 도안까지 확인해 보세요.</p>
          </div>
          {onBack && <button className="rp-light-btn" onClick={onBack}>← 돌아가기</button>}
        </header>

        <div className="rp-progress">
          {['원단 사진', '제품 선택', '제작 도안'].map((label, i) => (
            <button key={label} className={step === i + 1 ? 'active' : ''} onClick={() => i + 1 < step && setStep(i + 1)} disabled={i + 1 > step}>{String(i + 1).padStart(2, '0')} {label}</button>
          ))}
        </div>

        {step === 1 && (
          <div className="rp-panel">
            <h2>01. 원단을 촬영해 주세요</h2>
            <p className="rp-muted">카메라 촬영 또는 사진을 올린 다음, 활용 가능한 영역을 손가락이나 마우스로 드래그해 표시해 주세요.</p>
            <input ref={fileInput} className="rp-hidden" type="file" accept="image/*" capture="environment" onChange={handlePhoto} />
            <button className="rp-upload" onClick={() => fileInput.current?.click()}>{photo ? '↻ 다른 원단 사진 선택' : '＋ 원단 사진 촬영 / 업로드'}</button>
            <div className="rp-photo" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}>
              {photo ? <img src={photo} alt="업로드한 원단" draggable="false" /> : <div className="rp-placeholder">FABRIC PHOTO<br /><small>사진을 등록하면 여기에 표시됩니다</small></div>}
              {photo && <div className="rp-selection" style={{ left: `${selectionForShape.x * 100}%`, top: `${selectionForShape.y * 100}%`, width: `${selectionForShape.w * 100}%`, height: `${selectionForShape.h * 100}%` }}><span>사용 가능 영역</span></div>}
            </div>
            <p className="rp-note">현재는 자동 AI 이미지 인식이 아니라 <strong>사용자가 직접 영역을 표시하는 시연 모드</strong>예요. 사진 위 사각형은 실제 원단 윤곽을 자동 판독한 결과가 아닙니다.</p>
            <div className="rp-two">
              <label>원단 전체 가로 (cm)<input type="number" min="0.1" max="1000" step="0.1" value={fabricW} onChange={(e) => setFabricW(e.target.value)} /></label>
              <label>원단 전체 세로 (cm)<input type="number" min="0.1" max="1000" step="0.1" value={fabricH} onChange={(e) => setFabricH(e.target.value)} /></label>
            </div>
            <div className="rp-choice-row">
              <button className={shape === 'rectangle' ? 'selected' : ''} onClick={() => setShape('rectangle')}>▭ 직사각형</button>
              <button className={shape === 'square' ? 'selected' : ''} onClick={() => setShape('square')}>□ 정사각형</button>
            </div>
            <div className="rp-stat">표시한 영역의 환산 크기 <strong>{round(usableW)} × {round(usableH)} cm</strong></div>
          </div>
        )}

        {step === 2 && (
          <div className="rp-panel">
            <h2>02. 무엇을 만들고 싶나요?</h2>
            <p className="rp-muted">선택한 제품의 재단 치수와 조각 수를 기준으로 지금 표시한 영역에서 만들 수 있는 수량을 계산해요.</p>
            <div className="rp-product-list">
              {PATTERNS.map((p) => {
                const a = Math.floor(usableW / p.cutW) * Math.floor(usableH / p.cutH);
                const b = Math.floor(usableW / p.cutH) * Math.floor(usableH / p.cutW);
                const possible = Math.floor(Math.max(a,b) / p.pieces);
                return <button key={p.id} className={productId === p.id ? 'rp-product selected' : 'rp-product'} onClick={() => setProductId(p.id)}><span><strong>{p.name}</strong><small>{p.desc}</small></span><span className="rp-count">{p.wallet ? (possible ? `최대 ${possible}세트 (가정)` : '영역 부족') : `${possible}개 가능`}</span></button>;
              })}
            </div>
            <p className="rp-note">반지갑은 도안 4조각을 34 × 19cm의 가상 1세트 영역에 배치한다고 가정한 시연 계산입니다. 둥근 플랩의 실제 곡선 배치나 원단 결·안감·잠금장식·오염·실제 모양은 반영하지 않습니다.</p>
          </div>
        )}

        {step === 3 && (
          <div className="rp-panel rp-final">
            <div className="rp-eyebrow">FINAL CUTTING PATTERN</div>
            <h2>03. {product.name} 제작 도안</h2>
            <p className="rp-muted">{product.wallet ? '둥근 플랩·본체·카드 포켓으로 구성된 반지갑 도안 시안을 확인해 보세요.' : '기본 도안과 제작 순서를 확인할 수 있어요.'}</p>
            <div className="rp-summary">
              <div><small>{product.wallet ? '예상 제작 세트' : '완성품 예상 수량'}</small><strong>{product.wallet ? `${finishedCount}세트` : `${finishedCount}개`}</strong></div>
              <div><small>{product.wallet ? '1세트 재단 조각' : '재단 조각'}</small><strong>{product.wallet ? '4장' : `${pieces}장`}</strong></div>
              <div><small>{product.wallet ? '세트 배치 면적률' : '활용 영역 내 배치율'}</small><strong>{`${round(usage)}%`}</strong></div>
            </div>
            {product.wallet ? <WalletPatternIllustration /> : <div className="rp-diagram">
              <div className="rp-diagram-top"><strong>원단 배치 시뮬레이션</strong><small>{round(usableW)} × {round(usableH)} cm</small></div>
              <svg viewBox={`0 0 ${Math.max(usableW, 1)} ${Math.max(usableH, 1)}`} preserveAspectRatio="xMidYMid meet" aria-label="원단 안의 직사각형 도안 조각 배치" role="img">
                <rect width={Math.max(usableW, 1)} height={Math.max(usableH, 1)} fill="#d5dfd0" />
                {pieces > 0 && Array.from({length: Math.min(pieces, 400)}, (_, i) => {
                  const cellW = rotated ? product.cutH : product.cutW;
                  const cellH = rotated ? product.cutW : product.cutH;
                  return <rect key={i} x={(i % cols) * cellW} y={Math.floor(i / cols) * cellH} width={cellW} height={cellH} fill={i % 2 ? '#8fae93' : '#aac4aa'} stroke="#fff" strokeWidth={Math.max(usableW, usableH) * 0.0025} />;
                })}
              </svg>
              {pieces > 400 && <small>시각화는 첫 400장만 표시하며 수량 계산에는 전체 조각을 사용합니다.</small>}
            </div>}
            <div className="rp-pattern-info">
              <h3>{product.wallet ? '반지갑 재단 조각' : '재단 치수'}</h3>
              {product.wallet ? <p><strong>본체 24 × 11cm 1장, 둥근 플랩 12 × 8cm 1장, 카드 포켓 11 × 7cm 2장</strong>을 준비합니다. 34 × 19cm는 개별 도안 크기가 아니라 4조각을 넣기 위한 가상 세트 배치 영역입니다.</p> : <p><strong>{product.cutW} × {product.cutH} cm</strong> 크기의 원단을 <strong>완성품 1개당 {product.pieces}장</strong> 재단해 주세요.</p>}
              <p>{product.wallet ? '완성 목표 크기 약 11 × 9cm · 시접 1cm 가정. 덮개와 포켓의 마감 구조는 실제 시험 제작으로 확인해야 합니다.' : `완성 크기: ${product.finished} · 기본 옆면 시접: ${product.seam} cm${product.id === 'pouch' ? ' · 윗단 접음 3 cm' : ''}`}</p>
              {product.wallet ? <p className="rp-note">도안 배치는 각 조각의 경계 상자를 사용해 계산했습니다. 둥근 부분의 실제 사용 면적 및 제작 적합성은 미검증입니다.</p> : <div className="rp-pattern-preview"><svg viewBox={`0 0 ${product.cutW + 8} ${product.cutH + 8}`} role="img" aria-label="재단선과 봉제선 예시"><rect x="4" y="4" width={product.cutW} height={product.cutH} fill="#c9d9c6" stroke="#2d5a41" strokeWidth="0.17"/><rect x={4+product.seam} y={4+(product.id === 'pouch' ? 3 : product.seam)} width={product.cutW-product.seam*2} height={product.cutH-(product.id === 'pouch'?3:product.seam)-product.seam} fill="none" stroke="#527959" strokeDasharray="0.35 0.3" strokeWidth="0.14"/></svg><small>실선: 재단선 / 점선: 봉제·접음 기준</small></div>}
              <h3>제작 순서</h3>
              <ol>{product.steps.map((s,i) => <li key={i}>{s}</li>)}</ol>
              {product.wallet ? <div className="rp-wallet-downloads"><button className="rp-download" onClick={() => downloadPattern('body')}>↓ 본체 A4 가로 SVG 저장</button><button className="rp-download" onClick={() => downloadPattern('small')}>↓ 플랩·포켓 A4 세로 SVG 저장</button></div> : <button className="rp-download" onClick={downloadPattern}>↓ A4 실제 치수 SVG 도안 저장</button>}
              {!product.wallet && <p className="rp-note"><strong>인쇄할 때 100% / 실제 크기</strong>를 선택하고, 출력된 1 × 1 cm 검증 눈금이 맞는지 자로 확인하세요. 동일한 조각은 {product.pieces}장 필요합니다.</p>}
              <p className="rp-note">모든 도안은 시제품 검증 전입니다. 반지갑의 곡선 플랩과 포켓 배치는 시연용으로, 실제 제작 전 접착심·잠금 장식·안감·시접을 점검하고 종이 모형을 만들어 보세요. 출력은 100%로 설정하고 검증 눈금을 확인해야 합니다.</p>
            </div>
          </div>
        )}

        {error && <p className="rp-error" role="alert">{error}</p>}
        <div className="rp-actions">
          {step > 1 && <button className="rp-light-btn" onClick={() => {setStep(step-1);setError('');}}>← 이전</button>}
          {step < 3 && <button className="rp-main-btn" onClick={proceed}>{step === 1 ? '원하는 제품 선택하기' : '최종 제작 도안 확인하기'} →</button>}
          {step === 3 && <button className="rp-main-btn" onClick={() => {setStep(1);setError('');}}>다른 원단 분석하기 ↻</button>}
        </div>
      </div>
    </div>
  );
}
