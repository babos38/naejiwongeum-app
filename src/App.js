import { useState, useEffect, useRef, useCallback } from "react";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const GRANTS = [
  { id: 1, name: "청년 월세 특별지원", category: "주거", amount: 2400000, deadline: 7, region: "전국", tags: ["청년", "무주택"], link: "#", desc: "만 19~34세 무주택 청년에게 월 최대 20만원, 최대 12개월 지원" },
  { id: 2, name: "소상공인 경영안정자금", category: "사업", amount: 10000000, deadline: 14, region: "전국", tags: ["소상공인"], link: "#", desc: "경영 위기 소상공인 대상 저금리 융자 및 보증 지원" },
  { id: 3, name: "청년 내일저축계좌", category: "자산형성", amount: 14400000, deadline: 22, region: "전국", tags: ["청년", "근로자"], link: "#", desc: "월 10만원 저축 시 정부가 3배 적립, 3년 만기 최대 1,440만원" },
  { id: 4, name: "서울시 청년 취업장려금", category: "취업", amount: 500000, deadline: 3, region: "서울", tags: ["청년", "취업준비생"], link: "#", desc: "미취업 청년 구직활동 지원금, 월 50만원 최대 3개월" },
  { id: 5, name: "국민취업지원제도", category: "취업", amount: 3000000, deadline: 30, region: "전국", tags: ["취업준비생", "청년"], link: "#", desc: "구직촉진수당 월 50만원 × 최대 6개월 지급" },
  { id: 6, name: "주거급여 (렌트비 지원)", category: "주거", amount: 3300000, deadline: 45, region: "전국", tags: ["저소득", "무주택"], link: "#", desc: "기준 중위소득 48% 이하 가구 임차료 월 최대 27.4만원 지원" },
];

const MISSED = [
  { name: "경기도 청년기본소득", reason: "거주지 조건 불일치 (경기도 거주 필요)", amount: 1000000 },
  { name: "서울시 신혼부부 전세대출 이자 지원", reason: "혼인 상태 조건 불일치", amount: 2400000 },
];

const TOTAL = GRANTS.reduce((s, g) => s + g.amount, 0);

function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

function formatKRW(n) {
  if (n >= 100000000) return `${(n / 100000000).toFixed(1)}억`;
  if (n >= 10000) return `${Math.floor(n / 10000).toLocaleString()}만`;
  return n.toLocaleString();
}

// ─── Confetti Canvas ──────────────────────────────────────────────────────────
function Confetti({ active }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const colors = ["#2563EB","#60A5FA","#FBBF24","#34D399","#F472B6","#A78BFA","#FB923C"];
    const particles = Array.from({ length: 130 }, () => ({
      x: Math.random() * canvas.width,
      y: -10 - Math.random() * 80,
      w: 5 + Math.random() * 9,
      h: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 3.5,
      vy: 1.5 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.18,
      opacity: 1,
    }));

    let frame = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.rot += p.vrot;
        if (frame > 70) p.opacity -= 0.013;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame++;
      if (frame < 150) animRef.current = requestAnimationFrame(draw);
    }
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [active]);

  return (
    <canvas ref={canvasRef} style={{
      position: "absolute", inset: 0, width: "100%", height: "100%",
      pointerEvents: "none", borderRadius: 22,
    }} />
  );
}

// ─── Animated Counter ─────────────────────────────────────────────────────────
function AnimatedCounter({ target, duration = 2400, onComplete }) {
  const [value, setValue] = useState(0);
  const [done, setDone] = useState(false);
  const startRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    startRef.current = performance.now();
    function tick(now) {
      const elapsed = now - startRef.current;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeOutExpo(t);
      setValue(Math.floor(eased * target));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setValue(target);
        setDone(true);
        onComplete && onComplete();
      }
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div style={{ display: "inline-flex", alignItems: "baseline", gap: 4 }}>
      <span style={{
        fontSize: 46, fontWeight: 900, color: "#fff",
        letterSpacing: -2, lineHeight: 1,
        fontVariantNumeric: "tabular-nums",
        transition: done ? "transform 0.5s cubic-bezier(0.34,1.56,0.64,1)" : "none",
        transform: done ? "scale(1.07)" : "scale(1)",
        display: "inline-block",
      }}>
        {Math.floor(value).toLocaleString()}
      </span>
      <span style={{ fontSize: 22, fontWeight: 700, color: "rgba(255,255,255,0.75)" }}>원</span>
    </div>
  );
}

// ─── Grant Card ───────────────────────────────────────────────────────────────
function GrantCard({ grant, delay }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const urgency = grant.deadline <= 7 ? "#DC2626" : grant.deadline <= 14 ? "#D97706" : "#059669";
  const urgencyBg = grant.deadline <= 7 ? "#FEF2F2" : grant.deadline <= 14 ? "#FFFBEB" : "#F0FDF4";

  return (
    <div style={{
      background: "#fff", borderRadius: 16, padding: "20px 22px",
      border: grant.deadline <= 7 ? "1.5px solid #FECACA" : "1.5px solid #E2E8F0",
      boxShadow: grant.deadline <= 7 ? "0 2px 14px rgba(220,38,38,0.08)" : "0 1px 6px rgba(0,0,0,0.04)",
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0) scale(1)" : "translateY(18px) scale(0.97)",
      transition: "opacity 0.45s ease, transform 0.45s cubic-bezier(0.34,1.4,0.64,1)",
      display: "flex", flexDirection: "column", gap: 12,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 5, flex: 1 }}>
          <span style={{
            fontSize: 10, fontWeight: 700, letterSpacing: 1,
            color: "#2563EB", background: "#EFF6FF",
            padding: "2px 8px", borderRadius: 100, width: "fit-content",
          }}>{grant.category}</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>{grant.name}</span>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 12 }}>
          <div style={{ fontSize: 19, fontWeight: 800, color: "#1D4ED8" }}>{formatKRW(grant.amount)}원</div>
          <div style={{
            fontSize: 11, color: urgency, fontWeight: 700, marginTop: 4,
            background: urgencyBg, padding: "2px 8px", borderRadius: 100, display: "inline-block",
          }}>D-{grant.deadline} 마감</div>
        </div>
      </div>
      <p style={{ fontSize: 13, color: "#64748B", lineHeight: 1.65, margin: 0 }}>{grant.desc}</p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {grant.tags.map(t => (
            <span key={t} style={{
              fontSize: 11, padding: "2px 8px", borderRadius: 100,
              background: "#F1F5F9", color: "#64748B", fontWeight: 500,
            }}>#{t}</span>
          ))}
        </div>
        <button style={{
          fontSize: 13, fontWeight: 700, color: "#fff",
          background: "linear-gradient(135deg,#1D4ED8,#2563EB)",
          border: "none", padding: "6px 16px", borderRadius: 100, cursor: "pointer",
          boxShadow: "0 2px 8px rgba(37,99,235,0.3)", flexShrink: 0,
        }}>신청하기 →</button>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ userData, onReset }) {
  const name = userData.name || "사용자";
  const [counterDone, setCounterDone] = useState(false);
  const [heroIn, setHeroIn] = useState(false);
  const [statsIn, setStatsIn] = useState(false);
  const [labelIn, setLabelIn] = useState(false);

  useEffect(() => {
    setTimeout(() => setLabelIn(true), 200);
    setTimeout(() => setHeroIn(true), 450);
  }, []);

  const onCounterDone = useCallback(() => {
    setCounterDone(true);
    setTimeout(() => setStatsIn(true), 250);
  }, []);

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "0 16px 64px" }}>

      {/* ── Hero Hero ── */}
      <div style={{
        background: "linear-gradient(145deg, #0D2559 0%, #1D4ED8 55%, #3B82F6 100%)",
        borderRadius: 22, padding: "34px 28px 30px", marginBottom: 22,
        position: "relative", overflow: "hidden",
        boxShadow: "0 10px 48px rgba(29,78,216,0.38)",
      }}>
        <Confetti active={counterDone} />
        <div style={{ position:"absolute",top:-50,right:-50,width:200,height:200,borderRadius:"50%",background:"rgba(255,255,255,0.04)" }} />
        <div style={{ position:"absolute",bottom:-40,left:-30,width:140,height:140,borderRadius:"50%",background:"rgba(255,255,255,0.04)" }} />

        {/* label fade-in */}
        <p style={{
          color: "rgba(255,255,255,0.65)", fontSize: 13, margin: "0 0 12px", fontWeight: 500, letterSpacing: 0.2,
          opacity: labelIn ? 1 : 0, transform: labelIn ? "translateY(0)" : "translateY(8px)",
          transition: "all 0.55s ease",
        }}>
          🎉 <strong style={{ color: "#93C5FD" }}>{name}</strong> 님이 받을 수 있는 총 혜택
        </p>

        {/* counter slide-up */}
        <div style={{
          opacity: heroIn ? 1 : 0, transform: heroIn ? "translateY(0)" : "translateY(14px)",
          transition: "all 0.65s cubic-bezier(0.34,1.1,0.64,1)",
          marginBottom: 16,
        }}>
          <AnimatedCounter target={TOTAL} duration={2400} onComplete={onCounterDone} />
        </div>

        {/* sub + CTA appear after counter */}
        <div style={{
          opacity: counterDone ? 1 : 0, transform: counterDone ? "translateY(0)" : "translateY(8px)",
          transition: "all 0.5s ease 0.1s",
        }}>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, margin: "0 0 22px", lineHeight: 1.8 }}>
            총 {GRANTS.length}개 지원금 매칭 완료 · 마감 임박순 정렬
          </p>
          <button style={{
            padding: "11px 22px", borderRadius: 100,
            background: "#FBBF24", color: "#000", fontWeight: 800,
            fontSize: 13, border: "none", cursor: "pointer",
            boxShadow: "0 4px 16px rgba(251,191,36,0.45)",
          }}>💬 카카오톡으로 공유하기</button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 26,
      }}>
        {[
          { label: "매칭 지원금", value: `${GRANTS.length}개`, color: "#1D4ED8" },
          { label: "🔥 마감 임박", value: `${GRANTS.filter(g=>g.deadline<=7).length}개`, color: "#DC2626" },
          { label: "총 혜택", value: formatKRW(TOTAL)+"원", color: "#059669" },
        ].map((s, i) => (
          <div key={s.label} style={{
            background: "#fff", borderRadius: 14, padding: "16px 10px",
            border: "1.5px solid #E2E8F0", textAlign: "center",
            opacity: statsIn ? 1 : 0,
            transform: statsIn ? "translateY(0)" : "translateY(10px)",
            transition: `all 0.42s ease ${0.07 * i}s`,
          }}>
            <div style={{ fontSize: 19, fontWeight: 900, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 10, color: "#9CA3AF", marginTop: 3, fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── List ── */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <h2 style={{ margin:0, fontSize:16, fontWeight:800, color:"#111827" }}>📋 내 지원금 목록</h2>
          <span style={{ fontSize:11, color:"#2563EB", background:"#EFF6FF", padding:"3px 10px", borderRadius:100, fontWeight:600 }}>마감 임박순</span>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {[...GRANTS].sort((a,b)=>a.deadline-b.deadline).map((g,i)=>(
            <GrantCard key={g.id} grant={g} delay={700 + i * 110} />
          ))}
        </div>
      </div>

      {/* ── Missed ── */}
      <div style={{ marginTop:32 }}>
        <h2 style={{ margin:"0 0 5px", fontSize:16, fontWeight:800, color:"#111827" }}>😔 아쉽게 놓친 지원금</h2>
        <p style={{ margin:"0 0 14px", fontSize:12, color:"#9CA3AF" }}>이유를 확인하고 조건을 맞춰보세요.</p>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {MISSED.map((m,i)=>(
            <div key={i} style={{
              background:"#FAFAFA", borderRadius:14, padding:"16px 18px",
              border:"1.5px solid #F1F5F9", display:"flex", justifyContent:"space-between", alignItems:"center",
            }}>
              <div>
                <div style={{ fontSize:14, fontWeight:600, color:"#374151" }}>{m.name}</div>
                <div style={{ fontSize:12, color:"#F87171", marginTop:4, fontWeight:500 }}>❌ {m.reason}</div>
              </div>
              <div style={{ fontSize:13, fontWeight:700, color:"#CBD5E1", flexShrink:0, marginLeft:12 }}>
                {formatKRW(m.amount)}원
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Sub CTA ── */}
      <div style={{
        marginTop:36, background:"linear-gradient(135deg,#0F172A,#1E3A8A)",
        borderRadius:22, padding:"28px 24px", position:"relative", overflow:"hidden",
        boxShadow:"0 8px 32px rgba(15,23,42,0.3)",
      }}>
        <div style={{ position:"absolute",top:-20,right:-20,width:110,height:110,borderRadius:"50%",background:"rgba(59,130,246,0.15)" }} />
        <p style={{ color:"#93C5FD", fontSize:11, fontWeight:700, margin:"0 0 7px", letterSpacing:1.5 }}>PREMIUM · 월 500원</p>
        <h3 style={{ color:"#fff", fontSize:18, fontWeight:900, margin:"0 0 8px", lineHeight:1.35 }}>
          신규 지원금 오픈 즉시<br/>카카오톡 알림 받기
        </h3>
        <p style={{ color:"rgba(255,255,255,0.5)", fontSize:13, margin:"0 0 20px", lineHeight:1.75 }}>
          매달 새로 열리는 맞춤 지원금을<br/>가장 먼저 받아보세요.
        </p>
        <button style={{
          padding:"13px 26px", borderRadius:100, background:"#FBBF24",
          color:"#000", fontWeight:800, fontSize:14, border:"none", cursor:"pointer",
          boxShadow:"0 4px 14px rgba(251,191,36,0.4)",
        }}>카카오페이로 구독하기 →</button>
      </div>

      <button onClick={onReset} style={{
        display:"block", margin:"28px auto 0", background:"none",
        border:"1px solid #E2E8F0", color:"#94A3B8", fontSize:12,
        padding:"8px 20px", borderRadius:100, cursor:"pointer",
      }}>↩ 다시 검색하기</button>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function StepDot({ step, current, label }) {
  const done = current > step, active = current === step;
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
      <div style={{
        width:32, height:32, borderRadius:"50%",
        background: done?"#2563EB":active?"#fff":"rgba(255,255,255,0.1)",
        border: active?"2px solid #2563EB":"none",
        display:"flex", alignItems:"center", justifyContent:"center",
        color: done?"#fff":active?"#2563EB":"rgba(255,255,255,0.25)",
        fontWeight:700, fontSize:13, transition:"all 0.3s",
      }}>{done?"✓":step}</div>
      <span style={{ fontSize:10, color:active?"#93C5FD":"rgba(255,255,255,0.3)", fontWeight:active?600:400 }}>{label}</span>
    </div>
  );
}

function Tag({ label, selected, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding:"6px 14px", borderRadius:100,
      border: selected?"1.5px solid #2563EB":"1.5px solid #E2E8F0",
      background: selected?"#EFF6FF":"#fff",
      color: selected?"#1D4ED8":"#64748B",
      fontWeight:selected?600:400, fontSize:13, cursor:"pointer", transition:"all 0.18s",
    }}>{label}</button>
  );
}

function Field({ label, hint, children }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
      <label style={{ fontSize:13, fontWeight:600, color:"#374151" }}>
        {label}{hint&&<span style={{ fontSize:11, fontWeight:400, color:"#9CA3AF", marginLeft:6 }}>{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function FInput({ ...props }) {
  return (
    <input {...props} style={{
      padding:"10px 14px", borderRadius:10, border:"1.5px solid #E2E8F0",
      outline:"none", fontSize:14, color:"#111827", background:"#fff",
      transition:"border-color 0.18s", width:"100%", boxSizing:"border-box",
      ...props.style,
    }}
      onFocus={e=>e.target.style.borderColor="#2563EB"}
      onBlur={e=>e.target.style.borderColor="#E2E8F0"}
    />
  );
}

function FSel({ options, value, onChange, placeholder }) {
  return (
    <select value={value} onChange={e=>onChange(e.target.value)} style={{
      padding:"10px 14px", borderRadius:10, border:"1.5px solid #E2E8F0", outline:"none",
      fontSize:14, color:value?"#111827":"#9CA3AF",
      background:"#fff", cursor:"pointer", width:"100%",
    }}>
      <option value="">{placeholder}</option>
      {options.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
  );
}

// ─── Loading ──────────────────────────────────────────────────────────────────
function Loading() {
  const [progress, setProgress] = useState(0);
  const [msgIdx, setMsgIdx] = useState(0);
  const msgs = ["공공데이터 API 연결 중...","나이 · 지역 조건 대조 중...","건강보험료 소득 분위 계산 중...","지원금 자격 최종 확인 중...","결과 정리 중..."];
  useEffect(() => {
    const iv = setInterval(() => {
      setProgress(p => {
        const n = Math.min(p + 2, 100);
        setMsgIdx(Math.min(Math.floor((n/100)*msgs.length), msgs.length-1));
        return n;
      });
    }, 44);
    return () => clearInterval(iv);
  }, []);
  return (
    <div style={{ minHeight:"100vh", background:"#0F172A", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:28, fontFamily:"'Pretendard','Apple SD Gothic Neo',sans-serif" }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:0.5}50%{opacity:1}}`}</style>
      <div style={{ position:"relative", width:80, height:80 }}>
        <div style={{ width:80, height:80, borderRadius:"50%", border:"3px solid rgba(37,99,235,0.12)", borderTop:"3px solid #2563EB", animation:"spin 0.85s linear infinite", position:"absolute" }} />
        <div style={{ position:"absolute", inset:12, borderRadius:"50%", background:"rgba(37,99,235,0.08)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>💰</div>
      </div>
      <div style={{ textAlign:"center" }}>
        <div style={{ color:"#fff", fontSize:17, fontWeight:700, marginBottom:8 }}>지원금 매칭 중...</div>
        <div style={{ color:"#60A5FA", fontSize:13, animation:"pulse 1.5s ease infinite", minHeight:20 }}>{msgs[msgIdx]}</div>
      </div>
      <div style={{ width:260, height:5, background:"rgba(255,255,255,0.06)", borderRadius:100 }}>
        <div style={{ height:"100%", borderRadius:100, background:"linear-gradient(90deg,#1D4ED8,#60A5FA)", width:`${progress}%`, transition:"width 0.05s linear" }} />
      </div>
      <div style={{ color:"#334155", fontSize:12 }}>{progress}%</div>
    </div>
  );
}

// ─── Birth Select (년/월/일 드롭다운) ─────────────────────────────────────────
function BirthSelect({ value, onChange }) {
  const parts = value ? value.split("-") : ["", "", ""];
  const [y, m, d] = parts;

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 90 }, (_, i) => String(currentYear - i));
  const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));

  const update = (newY, newM, newD) => {
    if (newY && newM && newD) onChange(`${newY}-${newM}-${newD}`);
    else onChange("");
  };

  const selStyle = {
    flex: 1, padding: "10px 8px", borderRadius: 10,
    border: "1.5px solid #E2E8F0", outline: "none",
    fontSize: 14, color: "#111827", background: "#fff",
    cursor: "pointer", textAlign: "center",
  };

  return (
    <div style={{ display: "flex", gap: 6 }}>
      <select value={y} onChange={e => update(e.target.value, m, d)}
        style={{ ...selStyle, flex: 2 }}
        onFocus={e => e.target.style.borderColor = "#2563EB"}
        onBlur={e => e.target.style.borderColor = "#E2E8F0"}>
        <option value="">년도</option>
        {years.map(yr => <option key={yr} value={yr}>{yr}년</option>)}
      </select>
      <select value={m} onChange={e => update(y, e.target.value, d)}
        style={selStyle}
        onFocus={e => e.target.style.borderColor = "#2563EB"}
        onBlur={e => e.target.style.borderColor = "#E2E8F0"}>
        <option value="">월</option>
        {months.map(mo => <option key={mo} value={mo}>{parseInt(mo)}월</option>)}
      </select>
      <select value={d} onChange={e => update(y, m, e.target.value)}
        style={selStyle}
        onFocus={e => e.target.style.borderColor = "#2563EB"}
        onBlur={e => e.target.style.borderColor = "#E2E8F0"}>
        <option value="">일</option>
        {days.map(dy => <option key={dy} value={dy}>{parseInt(dy)}일</option>)}
      </select>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("form");
  const [showDetail, setShowDetail] = useState(false);
  const [U, setU] = useState({ name:"", birth:"", gender:"", region1:"", region2:"", householder:"", insurance:"", separated:"", members:"", housing:"", employment:[] });

  const set = (k,v) => setU(p=>({...p,[k]:v}));
  const toggleEmp = e => setU(p=>({ ...p, employment: p.employment.includes(e)?p.employment.filter(x=>x!==e):[...p.employment,e] }));

  const regions = ["서울","부산","대구","인천","광주","대전","울산","경기","강원","충북","충남","전북","전남","경북","경남","제주"];
  const employments = ["대학생","취업준비생","직장인","소상공인(개인)","소상공인(법인)","프리랜서"];
  const canGo = U.birth && U.gender && U.region1;

  const go = () => { setScreen("loading"); setTimeout(()=>setScreen("result"), 2200); };
  const reset = () => setScreen("form");

  if (screen==="loading") return <Loading />;

  if (screen==="result") return (
    <div style={{ minHeight:"100vh", background:"#F1F5F9", fontFamily:"'Pretendard','Apple SD Gothic Neo',sans-serif" }}>
      <style>{`*{box-sizing:border-box}`}</style>
      <div style={{ background:"#0F172A", padding:"14px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:10 }}>
        <span style={{ color:"#fff", fontWeight:900, fontSize:16, letterSpacing:-0.5 }}>💰 내지원금찾기</span>
        <span style={{ color:"#60A5FA", fontSize:11, background:"rgba(96,165,250,0.1)", padding:"3px 10px", borderRadius:100 }}>매칭 완료 ✓</span>
      </div>
      <div style={{ paddingTop:20 }}>
        <Dashboard userData={U} onReset={reset} />
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#0F172A", fontFamily:"'Pretendard','Apple SD Gothic Neo',sans-serif" }}>
      <style>{`*{box-sizing:border-box} input[type=date]::-webkit-calendar-picker-indicator{opacity:0.4}`}</style>

      <div style={{ padding:"20px 20px 0", maxWidth:480, margin:"0 auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:32 }}>
          <span style={{ color:"#fff", fontWeight:900, fontSize:18, letterSpacing:-0.5 }}>💰 내지원금찾기</span>
          <span style={{ color:"#334155", fontSize:11 }}>무료 서비스</span>
        </div>

        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:0, marginBottom:32 }}>
          <StepDot step={1} current={showDetail?2:1} label="기본정보" />
          <div style={{ width:48, height:1, background:showDetail?"#2563EB":"rgba(255,255,255,0.08)" }} />
          <StepDot step={2} current={showDetail?2:1} label="상세정보" />
          <div style={{ width:48, height:1, background:"rgba(255,255,255,0.08)" }} />
          <StepDot step={3} current={1} label="결과확인" />
        </div>

        <div style={{ textAlign:"center", marginBottom:32 }}>
          <h1 style={{ color:"#fff", fontSize:26, fontWeight:900, margin:"0 0 12px", lineHeight:1.3, letterSpacing:-0.8 }}>
            내가 받을 수 있는<br/><span style={{ color:"#60A5FA" }}>지원금을 찾아드려요</span>
          </h1>
          <p style={{ color:"#475569", fontSize:13, margin:0, lineHeight:1.8 }}>
            몰라서 못 받는 지원금이 없도록<br/>개인 조건 기반으로 정확히 매칭해드려요
          </p>
        </div>
      </div>

      <div style={{ background:"#F8FAFC", borderRadius:"24px 24px 0 0", minHeight:"70vh", padding:"28px 20px 52px", maxWidth:480, margin:"0 auto" }}>
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

          <Field label="이름" hint="(선택)">
            <FInput placeholder="홍길동" value={U.name} onChange={e=>set("name",e.target.value)} />
          </Field>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Field label="생년월일" hint="*">
              <BirthSelect value={U.birth} onChange={v=>set("birth",v)} />
            </Field>
            <Field label="성별" hint="*">
              <div style={{ display:"flex", gap:8 }}>
                {["남성","여성"].map(g=>(
                  <button key={g} onClick={()=>set("gender",g)} style={{
                    flex:1, padding:"10px 0", borderRadius:10, fontSize:13, fontWeight:600,
                    border:U.gender===g?"2px solid #2563EB":"1.5px solid #E2E8F0",
                    background:U.gender===g?"#EFF6FF":"#fff",
                    color:U.gender===g?"#1D4ED8":"#64748B", cursor:"pointer",
                  }}>{g}</button>
                ))}
              </div>
            </Field>
          </div>

          <Field label="주민등록 주소" hint="*">
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FSel options={regions} value={U.region1} onChange={v=>set("region1",v)} placeholder="시/도 선택" />
              <FInput placeholder="구/군 입력" value={U.region2} onChange={e=>set("region2",e.target.value)} />
            </div>
          </Field>

          <Field label="세대주 여부">
            <div style={{ display:"flex", gap:8 }}>
              {["세대주","세대원"].map(h=>(
                <button key={h} onClick={()=>set("householder",h)} style={{
                  flex:1, padding:"10px 0", borderRadius:10, fontSize:13, fontWeight:600,
                  border:U.householder===h?"2px solid #2563EB":"1.5px solid #E2E8F0",
                  background:U.householder===h?"#EFF6FF":"#fff",
                  color:U.householder===h?"#1D4ED8":"#64748B", cursor:"pointer",
                }}>{h}</button>
              ))}
            </div>
          </Field>

          <button onClick={()=>setShowDetail(!showDetail)} style={{
            padding:13, borderRadius:12, border:"1.5px dashed #CBD5E1", background:"#fff",
            color:"#2563EB", fontWeight:700, fontSize:14, cursor:"pointer",
            display:"flex", alignItems:"center", justifyContent:"center", gap:6,
          }}>
            {showDetail?"▲ 상세 정보 접기":"▼ 상세 정보 입력 (더 정확한 매칭)"}
          </button>

          {showDetail && (
            <div style={{ background:"#F1F5F9", borderRadius:16, padding:20, display:"flex", flexDirection:"column", gap:16, border:"1.5px solid #E2E8F0" }}>
              <Field label="월 건강보험료" hint="(소득 파악 핵심)">
                <FInput placeholder="예: 85000" type="number" value={U.insurance} onChange={e=>set("insurance",e.target.value)} style={{ background:"#fff" }} />
              </Field>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <Field label="가구원 수">
                  <FSel options={["1인","2인","3인","4인","5인 이상"]} value={U.members} onChange={v=>set("members",v)} placeholder="선택" />
                </Field>
                <Field label="주택 소유">
                  <div style={{ display:"flex", gap:6 }}>
                    {["무주택","유주택"].map(h=>(
                      <button key={h} onClick={()=>set("housing",h)} style={{
                        flex:1, padding:"10px 0", borderRadius:10, fontSize:12, fontWeight:600,
                        border:U.housing===h?"2px solid #2563EB":"1.5px solid #E2E8F0",
                        background:U.housing===h?"#EFF6FF":"#fff",
                        color:U.housing===h?"#1D4ED8":"#64748B", cursor:"pointer",
                      }}>{h}</button>
                    ))}
                  </div>
                </Field>
              </div>
              <Field label="고용 형태 (복수 선택)">
                <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                  {employments.map(e=>(
                    <Tag key={e} label={e} selected={U.employment.includes(e)} onClick={()=>toggleEmp(e)} />
                  ))}
                </div>
              </Field>
              <Field label="세대 분리">
                <div style={{ display:"flex", gap:8 }}>
                  {["독립 (세대 분리)","가족과 동거"].map(s=>(
                    <button key={s} onClick={()=>set("separated",s)} style={{
                      flex:1, padding:"10px 6px", borderRadius:10, fontSize:12, fontWeight:600,
                      border:U.separated===s?"2px solid #2563EB":"1.5px solid #E2E8F0",
                      background:U.separated===s?"#EFF6FF":"#fff",
                      color:U.separated===s?"#1D4ED8":"#64748B", cursor:"pointer",
                    }}>{s}</button>
                  ))}
                </div>
              </Field>
            </div>
          )}

          <button onClick={go} disabled={!canGo} style={{
            width:"100%", padding:16, borderRadius:14,
            background:canGo?"linear-gradient(135deg,#1D4ED8,#3B82F6)":"#E2E8F0",
            color:canGo?"#fff":"#9CA3AF", fontWeight:900, fontSize:16,
            border:"none", cursor:canGo?"pointer":"not-allowed",
            boxShadow:canGo?"0 6px 22px rgba(37,99,235,0.45)":"none",
            transition:"all 0.2s", letterSpacing:-0.3,
          }}>
            {canGo?"💰 내 지원금 찾기":"생년월일 · 성별 · 주소를 입력하세요"}
          </button>

          <p style={{ textAlign:"center", fontSize:11, color:"#CBD5E1", margin:0, lineHeight:1.8 }}>
            🔒 입력 정보는 지원금 매칭에만 사용되며 저장되지 않습니다
          </p>
        </div>
      </div>
    </div>
  );
}