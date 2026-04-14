// ── Floating shapes ───────────────────────────────────────────────────
function initCanvas() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize();
  window.addEventListener("resize", resize);
  const shapes = Array.from({ length: 20 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    size: 8 + Math.random() * 36, sx: (Math.random() - 0.5) * 0.35, sy: (Math.random() - 0.5) * 0.35,
    rot: Math.random() * Math.PI * 2, rs: (Math.random() - 0.5) * 0.007,
    type: Math.floor(Math.random() * 3), color: Math.random() > 0.5 ? "#00FF8C" : "#B400FF",
    alpha: 0.04 + Math.random() * 0.09,
  }));
  function draw(s) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
    ctx.strokeStyle = s.color; ctx.globalAlpha = s.alpha; ctx.lineWidth = 1;
    ctx.shadowColor = s.color; ctx.shadowBlur = 6; ctx.beginPath();
    if (s.type === 0) { ctx.moveTo(0,-s.size); ctx.lineTo(s.size*0.866,s.size*0.5); ctx.lineTo(-s.size*0.866,s.size*0.5); ctx.closePath(); }
    else if (s.type === 1) { ctx.rect(-s.size/2,-s.size/2,s.size,s.size); }
    else { for(let i=0;i<6;i++){const a=(Math.PI/3)*i; i===0?ctx.moveTo(Math.cos(a)*s.size,Math.sin(a)*s.size):ctx.lineTo(Math.cos(a)*s.size,Math.sin(a)*s.size);} ctx.closePath(); }
    ctx.stroke(); ctx.restore();
  }
  (function loop() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    shapes.forEach((s) => {
      s.x+=s.sx; s.y+=s.sy; s.rot+=s.rs;
      if(s.x<-60)s.x=canvas.width+60; if(s.x>canvas.width+60)s.x=-60;
      if(s.y<-60)s.y=canvas.height+60; if(s.y>canvas.height+60)s.y=-60;
      draw(s);
    });
    requestAnimationFrame(loop);
  })();
}
initCanvas();

// ── Counter animation ─────────────────────────────────────────────────
document.querySelectorAll(".stat-num").forEach((el) => {
  const target = parseInt(el.dataset.target, 10);
  let current = 0;
  const step = Math.ceil(target / 60);
  const iv = setInterval(() => { current = Math.min(current+step,target); el.textContent=current.toLocaleString(); if(current>=target)clearInterval(iv); }, 24);
});

// ── Checkbox counter ──────────────────────────────────────────────────
document.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
  cb.addEventListener("change", () => {
    const n = document.querySelectorAll('input[type="checkbox"]:checked').length;
    const el = document.getElementById("selectedCount");
    if (el) el.textContent = `${n} / 6 vectors selected`;
  });
});

// ── Start analysis ────────────────────────────────────────────────────
function startAIAnalysis() {
  const selected = [];
  document.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => selected.push(cb.value));
  if (!selected.length) { alert("Select at least one activity vector."); return; }

  const userName = (document.getElementById("userName")?.value || "UNKNOWN").trim().toUpperCase() || "UNKNOWN";
  const screen = document.getElementById("loadingScreen");
  if (screen) screen.style.display = "flex";

  const msgs = ["collecting activity signals","cross-referencing data broker patterns","running behavioral inference engine","estimating demographic profile","calculating privacy dimensions","building subject identity file"];
  const logEl = document.getElementById("loaderLog");
  let i = 0;
  const textEl = document.getElementById("loadingText");
  const iv = setInterval(() => {
    if (textEl && msgs[i]) textEl.textContent = msgs[i];
    if (logEl && msgs[i]) { const d=document.createElement("div"); d.textContent=msgs[i]; logEl.appendChild(d); logEl.scrollTop=logEl.scrollHeight; }
    i++; if (i >= msgs.length) clearInterval(iv);
  }, 600);

  fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activities: selected, userName }),
  })
    .then((r) => r.json())
    .then((data) => { localStorage.setItem("analysisData", JSON.stringify(data)); window.location.href = "results.html"; })
    .catch(() => { alert("Cannot reach server."); if (screen) screen.style.display = "none"; });
}

function resetData() { localStorage.removeItem("analysisData"); window.location.href = "index.html"; }

// ════════════════════════════════════════════════════════════════════════
// FINGERPRINT PAGE
// ════════════════════════════════════════════════════════════════════════
if (window.location.pathname.includes("fingerprint.html")) {

  // Simple hash function
  function hashStr(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) { hash = ((hash << 5) - hash) + str.charCodeAt(i); hash |= 0; }
    return Math.abs(hash).toString(16).toUpperCase().padStart(8,"0");
  }

  // Canvas fingerprint
  const demoCanvas = document.getElementById("canvasDemo");
  const dCtx = demoCanvas.getContext("2d");
  dCtx.fillStyle = "#070010";
  dCtx.fillRect(0, 0, 400, 60);
  dCtx.font = "18px 'Share Tech Mono'";
  dCtx.fillStyle = "#00FF8C";
  dCtx.fillText("Browser fingerprint: \u2588\u2588\u2588\u2588\u2588\u2588", 10, 28);
  dCtx.font = "11px Arial";
  dCtx.fillStyle = "#B400FF";
  dCtx.fillText("GPU renders this slightly differently on every device", 10, 50);
  const canvasData = demoCanvas.toDataURL();
  const canvasHashVal = hashStr(canvasData);
  document.getElementById("canvasHash").textContent = canvasHashVal;

  // Gather all fingerprint data
  async function getFingerprint() {
    const data = [];

    data.push({ key: "USER_AGENT",       val: navigator.userAgent.substring(0, 80) + "...", risk: "high" });
    data.push({ key: "PLATFORM",         val: navigator.platform,                            risk: "medium" });
    data.push({ key: "LANGUAGE",         val: navigator.language + " / " + navigator.languages?.slice(0,3).join(", "), risk: "medium" });
    data.push({ key: "TIMEZONE",         val: Intl.DateTimeFormat().resolvedOptions().timeZone, risk: "high" });
    data.push({ key: "SCREEN_RES",       val: `${screen.width} × ${screen.height} @ ${window.devicePixelRatio}x`, risk: "medium" });
    data.push({ key: "COLOR_DEPTH",      val: screen.colorDepth + " bit",                   risk: "low" });
    data.push({ key: "VIEWPORT",         val: `${window.innerWidth} × ${window.innerHeight}`, risk: "low" });
    data.push({ key: "CPU_CORES",        val: navigator.hardwareConcurrency + " logical cores", risk: "medium" });
    data.push({ key: "DEVICE_MEMORY",    val: (navigator.deviceMemory || "unknown") + " GB", risk: "medium" });
    data.push({ key: "DO_NOT_TRACK",     val: navigator.doNotTrack === "1" ? "ENABLED (often ignored)" : "DISABLED", risk: navigator.doNotTrack === "1" ? "low" : "high" });
    data.push({ key: "COOKIES_ENABLED",  val: navigator.cookieEnabled ? "YES" : "NO",        risk: "high" });
    data.push({ key: "TOUCH_POINTS",     val: navigator.maxTouchPoints + " max touch points", risk: "low" });
    data.push({ key: "CANVAS_HASH",      val: canvasHashVal,                                 risk: "high" });

    // WebGL renderer
    try {
      const gl = document.createElement("canvas").getContext("webgl");
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      if (ext) {
        data.push({ key: "WEBGL_VENDOR",   val: gl.getParameter(ext.UNMASKED_VENDOR_WEBGL),   risk: "high" });
        data.push({ key: "WEBGL_RENDERER", val: gl.getParameter(ext.UNMASKED_RENDERER_WEBGL).substring(0,60), risk: "high" });
      }
    } catch(e) { data.push({ key: "WEBGL", val: "Blocked / unavailable", risk: "low" }); }

    // Connection info
    if (navigator.connection) {
      data.push({ key: "CONNECTION_TYPE", val: navigator.connection.effectiveType || "unknown", risk: "medium" });
    }

    return data;
  }

  const riskColors = { high: "#FF3860", medium: "#FFD700", low: "#00FF8C" };

  getFingerprint().then((data) => {
    const grid = document.getElementById("fpGrid");
    grid.innerHTML = "";
    grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;margin-bottom:8px;";

    data.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "fp-data-card";
      card.style.cssText = `
        padding:14px 16px;border-radius:4px;background:rgba(13,0,32,0.8);
        border:1px solid rgba(255,255,255,0.06);border-left:2px solid ${riskColors[item.risk]};
        opacity:0;transform:translateY(6px);transition:opacity 0.3s,transform 0.3s;
      `;
      card.innerHTML = `
        <div style="font-family:'Share Tech Mono',monospace;font-size:9px;letter-spacing:2px;color:#5A7A62;margin-bottom:6px;">${item.key}</div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:12px;color:#9DFFB8;word-break:break-all;line-height:1.5;">${item.val}</div>
        <div style="margin-top:6px;font-family:'Share Tech Mono',monospace;font-size:9px;padding:1px 6px;border-radius:2px;display:inline-block;
          background:${item.risk==='high'?'rgba(255,56,96,0.12)':item.risk==='medium'?'rgba(255,215,0,0.1)':'rgba(0,255,140,0.08)'};
          color:${riskColors[item.risk]};border:1px solid ${riskColors[item.risk]}44;">
          ${item.risk.toUpperCase()} SENSITIVITY
        </div>
      `;
      grid.appendChild(card);
      setTimeout(() => { card.style.opacity="1"; card.style.transform="translateY(0)"; }, idx * 60);
    });

    // Build fingerprint hash from all values
    const fullString = data.map(d => d.val).join("|");
    const mainHash = hashStr(fullString) + "-" + hashStr(fullString.split("").reverse().join("")) + "-" + hashStr(navigator.userAgent + screen.width);
    document.getElementById("fpHash").textContent = mainHash;

    // Trackability score — count high-sensitivity signals
    const highCount = data.filter(d => d.risk === "high").length;
    const score = Math.min(100, Math.round((highCount / data.length) * 100) + 30);
    setTimeout(() => {
      const fill = document.getElementById("fpFill");
      const valEl = document.getElementById("fpScore");
      const stEl  = document.getElementById("fpStatus");
      if (fill) fill.style.width = score + "%";
      if (valEl) { let c=0; const iv=setInterval(()=>{c=Math.min(c+1,score);valEl.textContent=c+"%";if(c>=score)clearInterval(iv);},20); }
      const statuses = ["LOW TRACKABILITY","MODERATE TRACKABILITY","HIGH TRACKABILITY","VERY HIGH TRACKABILITY","NEAR-UNIQUE FINGERPRINT"];
      if (stEl) stEl.textContent = statuses[Math.min(Math.floor(score/20),4)];
    }, 400);
  });
}

// ════════════════════════════════════════════════════════════════════════
// TIMELINE PAGE
// ════════════════════════════════════════════════════════════════════════
if (window.location.pathname.includes("timeline.html")) {
  const data = JSON.parse(localStorage.getItem("analysisData")) || {};
  const spreadData = data.spreadData || [];

  if (!spreadData.length) {
    document.getElementById("noData").style.display = "block";
    document.getElementById("timelineContent").style.display = "none";
  } else {
    const actorColors = { you: "#00FF8C", platform: "#B400FF", broker: "#FF8C00", third: "#FF3860" };
    const actorLabels = { you: "YOU", platform: "PLATFORM", broker: "DATA BROKER", third: "3RD PARTIES" };

    const container = document.getElementById("tlActivities");

    spreadData.forEach((item, ai) => {
      const section = document.createElement("div");
      section.style.cssText = "margin-bottom:32px;";
      section.innerHTML = `
        <div style="font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;color:#00FF8C;
          letter-spacing:2px;margin-bottom:16px;padding:8px 14px;background:rgba(0,255,140,0.06);
          border:1px solid rgba(0,255,140,0.2);border-radius:2px;display:inline-block;">
          ${item.activity.toUpperCase()}
        </div>
        <div class="tl-track" id="track-${ai}" style="position:relative;padding-left:24px;"></div>
      `;
      container.appendChild(section);

      const track = section.querySelector(`#track-${ai}`);

      // Vertical line
      const line = document.createElement("div");
      line.style.cssText = "position:absolute;left:7px;top:0;bottom:0;width:1px;background:linear-gradient(to bottom,#00FF8C,#FF3860);opacity:0.2;";
      track.appendChild(line);

      item.events.forEach((ev, ei) => {
        const node = document.createElement("div");
        node.style.cssText = `
          display:flex;align-items:flex-start;gap:14px;margin-bottom:16px;
          opacity:0;transform:translateX(-8px);transition:opacity 0.4s,transform 0.4s;
        `;
        node.innerHTML = `
          <div style="width:14px;height:14px;border-radius:50%;background:${actorColors[ev.actor]};
            flex-shrink:0;margin-top:2px;box-shadow:0 0 8px ${actorColors[ev.actor]}66;
            border:2px solid ${actorColors[ev.actor]}44;position:relative;z-index:1;"></div>
          <div>
            <div style="font-family:'Share Tech Mono',monospace;font-size:9px;letter-spacing:2px;
              color:${actorColors[ev.actor]};margin-bottom:3px;">
              DAY ${ev.day} — ${actorLabels[ev.actor]}
            </div>
            <div style="font-family:'Share Tech Mono',monospace;font-size:12px;color:#9DFFB8;line-height:1.5;">${ev.event}</div>
          </div>
        `;
        track.appendChild(node);
        setTimeout(() => { node.style.opacity="1"; node.style.transform="translateX(0)"; }, ai * 200 + ei * 150);
      });
    });

    // Data broker grid
    const brokerGrid = document.getElementById("tlBrokerGrid");
    const allBrokers = [...new Set(spreadData.flatMap(s => s.brokers))];
    brokerGrid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:8px;";
    allBrokers.forEach((broker, i) => {
      const card = document.createElement("div");
      card.style.cssText = `
        padding:12px;border-radius:2px;background:rgba(0,0,0,0.4);
        border:1px solid rgba(255,56,96,0.2);text-align:center;
        opacity:0;transition:opacity 0.3s;
      `;
      card.innerHTML = `
        <div style="font-size:18px;margin-bottom:6px;">🏢</div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:10px;color:#FF8C00;letter-spacing:1px;">${broker}</div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:9px;color:#5A7A62;margin-top:4px;">HOLDS YOUR DATA</div>
      `;
      brokerGrid.appendChild(card);
      setTimeout(() => { card.style.opacity="1"; }, 500 + i * 80);
    });
  }
}

// ════════════════════════════════════════════════════════════════════════
// RESULTS PAGE
// ════════════════════════════════════════════════════════════════════════
if (window.location.pathname.includes("results.html")) {
  const data       = JSON.parse(localStorage.getItem("analysisData")) || {};
  const activities = data.activities   || [];
  const inferences = data.aiInferences || [];
  const score      = data.score        || 0;
  const userName   = data.userName     || "UNKNOWN";

  const set = (id, val) => { const el=document.getElementById(id); if(el) el.textContent=val; };

  // Identity card
  const initials = userName.slice(0, 2).toUpperCase();
  const avatarEl = document.getElementById("idAvatar");
  if (avatarEl) avatarEl.textContent = initials;
  const nameEl = document.getElementById("idName");
  if (nameEl) nameEl.textContent = userName;
  const riskBadge = document.getElementById("idRiskBadge");
  if (riskBadge) { riskBadge.textContent = data.riskLabel||"--"; if(data.riskColor) riskBadge.style.color=data.riskColor; }

  set("statAge",     data.ageRange        || "--");
  set("statIncome",  data.income?.label   || "--");
  set("statPoints",  (data.dataPoints||0).toLocaleString());
  set("statBrokers", data.brokerCount     || "--");
  set("scoreValue",  score + "%");
  const riskEl = document.getElementById("riskLevel");
  if (riskEl) { riskEl.textContent=data.riskLabel||"UNKNOWN"; if(data.riskColor) riskEl.style.color=data.riskColor; }

  const tagRow = document.getElementById("tagRow");
  if (tagRow) (data.personalityTags||[]).forEach((t)=>{ const s=document.createElement("span"); s.className="tag"; s.textContent=t; tagRow.appendChild(s); });

  set("profileAge",    data.ageRange        || "--");
  set("profileIncome", data.income?.label   || "--");
  set("profileConf",   (data.income?.confidence||"--") + "%");
  const igrid = document.getElementById("interestsGrid");
  if (igrid) (data.interests||[]).forEach((interest)=>{ const s=document.createElement("span"); s.className="interest-tag"; s.textContent=interest; igrid.appendChild(s); });

  // Typing inferences
  const aiList = document.getElementById("aiInferences");
  if (aiList) inferences.forEach((inf, idx)=>{
    const li=document.createElement("li"); li.textContent=""; aiList.appendChild(li);
    let ci=0;
    setTimeout(()=>{
      li.style.opacity="1"; li.style.transform="translateX(0)";
      const iv2=setInterval(()=>{ li.textContent+=inf[ci]; ci++; if(ci>=inf.length){clearInterval(iv2);li.classList.add("visible");} },22);
    }, idx*500);
  });

  // Threat meter
  setTimeout(()=>{
    const fill=document.getElementById("threatFill"), valEl=document.getElementById("threatValue"), stEl=document.getElementById("threatStatus");
    if(fill) fill.style.width=score+"%";
    if(valEl){let c=0;const iv3=setInterval(()=>{c=Math.min(c+1,score);valEl.textContent=c+"%";if(c>=score)clearInterval(iv3);},22);}
    const statuses=["MINIMAL EXPOSURE","LOW RISK PROFILE","MODERATE TRACKING DETECTED","HIGH DATA EXPOSURE","CRITICAL — FULL PROFILE INFERRED"];
    if(stEl) stEl.textContent=statuses[Math.min(Math.floor(score/20),4)];
  }, 400);

  // Privacy dimensions
  const privGrid = document.getElementById("privGrid");
  if (privGrid && data.privacyDimensions) {
    privGrid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;";
    const dimLabels = { volume:"DATA_VOLUME", sensitivity:"SENSITIVITY", persistence:"PERSISTENCE", shareability:"SHAREABILITY" };
    const dimDesc   = { volume:"How much data is generated", sensitivity:"How personal the data is", persistence:"How long it's stored", shareability:"How widely it's distributed" };
    data.privacyDimensions.forEach((d, i) => {
      const card = document.createElement("div");
      card.style.cssText = "padding:18px;border-radius:4px;background:rgba(13,0,32,0.8);border:1px solid rgba(255,255,255,0.06);position:relative;overflow:hidden;";
      const color = d.score > 75 ? "#FF3860" : d.score > 50 ? "#FFD700" : "#00FF8C";
      card.innerHTML = `
        <div style="font-family:'Share Tech Mono',monospace;font-size:9px;letter-spacing:2px;color:#5A7A62;margin-bottom:8px;">${dimLabels[d.dim]||d.dim.toUpperCase()}</div>
        <div style="font-family:'Orbitron',monospace;font-size:24px;font-weight:900;color:${color};text-shadow:0 0 12px ${color}88;margin-bottom:4px;">${d.score}%</div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:10px;color:#5A7A62;margin-bottom:12px;">${dimDesc[d.dim]||""}</div>
        <div style="width:100%;height:3px;background:rgba(0,0,0,0.4);border-radius:0;overflow:hidden;">
          <div style="height:100%;width:0%;background:${color};transition:width 1.2s ease;border-radius:0;" data-target="${d.score}"></div>
        </div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:10px;color:#5A7A62;margin-top:10px;line-height:1.7;border-left:1px solid ${color}44;padding-left:8px;">${d.tip}</div>
      `;
      privGrid.appendChild(card);
      setTimeout(()=>{ const bar=card.querySelector("[data-target]"); if(bar) bar.style.width=d.score+"%"; }, 300 + i*150);
    });
  }
  // Archetype comparison
const archGrid = document.getElementById("archGrid");
if (archGrid && data.archetypeComparison) {
  archGrid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;";
  data.archetypeComparison.forEach((arch, i) => {
    const isYouHigher = score > arch.score;
    const card = document.createElement("div");
    card.style.cssText = `padding:20px;border-radius:4px;background:rgba(13,0,32,0.8);border:1px solid rgba(255,255,255,0.06);opacity:0;transition:opacity 0.4s;transition-delay:${i*120}ms;`;
    card.innerHTML = `
      <div style="font-family:'Orbitron',sans-serif;font-size:11px;font-weight:700;color:#9DFFB8;letter-spacing:2px;margin-bottom:12px;">${arch.label}</div>
      <div style="display:flex;align-items:flex-end;gap:12px;margin-bottom:12px;">
        <div style="text-align:center;">
          <div style="font-family:'Orbitron',monospace;font-size:22px;font-weight:900;color:#B400FF;">${arch.score}%</div>
          <div style="font-family:'Share Tech Mono',monospace;font-size:9px;color:#5A7A62;letter-spacing:1px;">ARCHETYPE AVG</div>
        </div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:18px;color:${isYouHigher?'#FF3860':'#00FF8C'};">${isYouHigher ? '▲' : '▼'}</div>
        <div style="text-align:center;">
          <div style="font-family:'Orbitron',monospace;font-size:22px;font-weight:900;color:${isYouHigher?'#FF3860':'#00FF8C'};">${score}%</div>
          <div style="font-family:'Share Tech Mono',monospace;font-size:9px;color:#5A7A62;letter-spacing:1px;">YOU</div>
        </div>
      </div>
      <div style="margin-bottom:10px;">
        <div style="width:100%;height:4px;background:rgba(0,0,0,0.4);border-radius:0;overflow:hidden;margin-bottom:4px;">
          <div style="height:100%;width:${arch.score}%;background:#B400FF;transition:width 1s ease;"></div>
        </div>
        <div style="width:100%;height:4px;background:rgba(0,0,0,0.4);border-radius:0;overflow:hidden;">
          <div style="height:100%;width:${score}%;background:${isYouHigher?'#FF3860':'#00FF8C'};transition:width 1s ease;"></div>
        </div>
      </div>
      <div style="font-family:'Share Tech Mono',monospace;font-size:9px;color:#5A7A62;letter-spacing:1px;margin-bottom:6px;">TOP VULNERABILITIES</div>
      ${arch.vulnerabilities.slice(0,2).map(v => `<div style="font-family:'Share Tech Mono',monospace;font-size:10px;color:#9DFFB8;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.04);">• ${v}</div>`).join("")}
    `;
    archGrid.appendChild(card);
    setTimeout(() => card.style.opacity = "1", 600 + i * 120);
  });
}

  // Action plan
  const actionList = document.getElementById("actionPlan");
  if (actionList && data.actionPlan) {
    actionList.style.cssText = "display:flex;flex-direction:column;gap:10px;margin-top:12px;";
    data.actionPlan.forEach((tip, i) => {
      const item = document.createElement("div");
      item.style.cssText = `
        display:flex;gap:12px;align-items:flex-start;padding:12px 14px;
        background:rgba(0,0,0,0.3);border-radius:2px;border-left:2px solid #00FF8C;
        opacity:0;transform:translateX(-6px);transition:opacity 0.3s,transform 0.3s;
        font-family:'Share Tech Mono',monospace;font-size:12px;color:#9DFFB8;line-height:1.7;
      `;
      item.innerHTML = `<span style="color:#00FF8C;flex-shrink:0;">${String(i+1).padStart(2,"0")}.</span>${tip}`;
      actionList.appendChild(item);
      setTimeout(()=>{ item.style.opacity="1"; item.style.transform="translateX(0)"; }, 800 + i*100);
    });
  }

  // Timeline
  let step=0;
  const tlIv=setInterval(()=>{ step++; const el=document.getElementById("step-"+step); if(el)el.classList.add("active"); if(step>=4)clearInterval(tlIv); },500);

  // Charts
  setTimeout(()=>{
    const mono="#'Share Tech Mono',monospace", muted="#5A7A62", grid="rgba(255,255,255,0.04)";
    const C=["#00FF8C","#B400FF","#FF00AA","#FF3860","#FFD700","#00CFFF"];
    const lf = { family:"'Share Tech Mono', monospace", size:10 };

    const pie=document.getElementById("pieChart");
    if(pie&&activities.length) new Chart(pie,{type:"doughnut",data:{labels:activities,datasets:[{data:activities.map(()=>1),backgroundColor:C,borderWidth:0}]},options:{cutout:"65%",plugins:{legend:{labels:{color:muted,font:lf}}}}});

    const rCtx=document.getElementById("radarChart");
    const rMap={"Social Media":0,"Search Behavior":1,"Online Shopping":2,"Content Consumption":3,"Browsing":4,"Location Services":5};
    const rData=[0,0,0,0,0,0];
    activities.forEach((a)=>{ if(rMap[a]!==undefined) rData[rMap[a]]=65+Math.random()*30; });
    if(rCtx) new Chart(rCtx,{type:"radar",data:{labels:["SOCIAL","SEARCH","SHOP","CONTENT","BROWSE","LOCATION"],datasets:[{label:"Exposure",data:rData,backgroundColor:"rgba(180,0,255,0.1)",borderColor:"#B400FF",pointBackgroundColor:"#B400FF",borderWidth:1.5}]},options:{scales:{r:{ticks:{display:false},grid:{color:"rgba(180,0,255,0.1)"},pointLabels:{color:muted,font:lf},angleLines:{color:grid}}},plugins:{legend:{labels:{color:muted,font:lf}}}}});

    const compCtx=document.getElementById("comparisonChart");
    if(compCtx&&data.comparisonData?.length) new Chart(compCtx,{type:"bar",data:{labels:data.comparisonData.map(d=>d.activity),datasets:[{label:"YOU",data:data.comparisonData.map(d=>d.you),backgroundColor:"rgba(0,255,140,0.2)",borderColor:"#00FF8C",borderWidth:1,borderRadius:0},{label:"AVG USER",data:data.comparisonData.map(d=>d.avg),backgroundColor:"rgba(180,0,255,0.2)",borderColor:"#B400FF",borderWidth:1,borderRadius:0}]},options:{scales:{x:{ticks:{color:muted,font:lf},grid:{color:grid}},y:{ticks:{color:muted,font:lf},grid:{color:grid},beginAtZero:true,max:100}},plugins:{legend:{labels:{color:muted,font:lf}}}}});
  }, 300);
}
// ════════════════════════════════════════════════════════════════════════
// DAY IN YOUR LIFE PAGE
// ════════════════════════════════════════════════════════════════════════
if (window.location.pathname.includes("dayinlife.html")) {

  const hourActivities = [
    { time: "06:00", label: "Wake up — check phone",   icon: "📱", activity: "Social Media",    dataPoints: 12, collectors: ["Meta","Google"],          logs: ["Notification open event logged","Location on wake logged","Battery level recorded"] },
    { time: "06:30", label: "Morning news scroll",      icon: "🌐", activity: "Browsing",        dataPoints: 18, collectors: ["Google","DoubleClick"],    logs: ["Reading duration tracked","Article topics profiled","Ad impression logged x4"] },
    { time: "07:00", label: "Fitness tracker sync",     icon: "❤️", activity: "Health Apps",     dataPoints: 34, collectors: ["Fitbit","Google Health"], logs: ["Heart rate baseline logged","Sleep quality scored","Step count uploaded","Stress level inferred"] },
    { time: "07:30", label: "Search for breakfast recipe",icon:"🔍", activity: "Search Behavior", dataPoints: 8,  collectors: ["Google","Bing"],           logs: ["Query intent: food/health","Dietary preference inferred","Location search noted"] },
    { time: "08:00", label: "Commute — maps app",       icon: "📍", activity: "Location Services",dataPoints: 28, collectors: ["Google Maps","Apple"],    logs: ["Route logged","Commute time recorded","Home address confirmed","Work address confirmed"] },
    { time: "09:00", label: "Work — browser research",  icon: "🌐", activity: "Browsing",        dataPoints: 22, collectors: ["Google","Trade Desk"],     logs: ["Professional interest profile updated","40+ cookies set","Cross-site tracking active"] },
    { time: "12:00", label: "Online lunch order",       icon: "🛒", activity: "Online Shopping",  dataPoints: 16, collectors: ["Uber Eats","Mastercard"],  logs: ["Spending pattern updated","Location confirmed","Payment method profiled"] },
    { time: "13:00", label: "Bank app check",           icon: "🏦", activity: "Banking",          dataPoints: 20, collectors: ["Experian","Equifax"],      logs: ["Balance behaviour logged","Transaction velocity tracked","Financial stress index updated"] },
    { time: "17:30", label: "Gaming session",           icon: "🎮", activity: "Gaming",           dataPoints: 30, collectors: ["Unity Ads","Steam"],       logs: ["Session length: 45 min","In-game decisions profiled","Friend interactions logged","Spending trigger detected"] },
    { time: "19:00", label: "Smart TV streaming",       icon: "📺", activity: "Smart TV",         dataPoints: 24, collectors: ["Samba TV","Samsung Ads"],  logs: ["ACR: 3 shows fingerprinted","Viewing mood inferred","Household size estimated"] },
    { time: "20:00", label: "Social media scroll",      icon: "📱", activity: "Social Media",     dataPoints: 26, collectors: ["Meta","TikTok"],           logs: ["Scroll depth tracked","Dwell time per post logged","Emotional response inferred","Ad click-through recorded"] },
    { time: "21:00", label: "Voice assistant command",  icon: "🎙️", activity: "Voice Assistants",  dataPoints: 14, collectors: ["Amazon","Google"],        logs: ["Voice clip uploaded","Routine pattern updated","Home occupancy confirmed"] },
    { time: "22:00", label: "Night — phone on charge",  icon: "😴", activity: "Browsing",         dataPoints: 6,  collectors: ["Google","Apple"],          logs: ["Background app refresh active","Location ping every 15 min","Sleep time inferred"] },
  ];

  let selectedHours = [];

  function renderHoursGrid() {
    const grid = document.getElementById("hoursGrid");
    grid.innerHTML = "";
    hourActivities.forEach((h, i) => {
      const card = document.createElement("div");
      card.className = "dil-hour-card";
      card.id = "hcard-" + i;
      card.innerHTML = `
        <div class="dil-hour-time">${h.time}</div>
        <div class="dil-hour-icon">${h.icon}</div>
        <div class="dil-hour-label">${h.label}</div>
        <div class="dil-hour-activity">${h.activity}</div>
        <div class="dil-hour-dp">+${h.dataPoints} data pts</div>
      `;
      card.onclick = () => toggleHour(i, card);
      grid.appendChild(card);
    });
  }

  function toggleHour(i, card) {
    const idx = selectedHours.indexOf(i);
    if (idx === -1) {
      selectedHours.push(i);
      card.classList.add("selected");
    } else {
      selectedHours.splice(idx, 1);
      card.classList.remove("selected");
    }
    renderChips();
  }

  function renderChips() {
    const chips = document.getElementById("selectedChips");
    chips.innerHTML = "";
    selectedHours.forEach((i) => {
      const h = hourActivities[i];
      const chip = document.createElement("span");
      chip.className = "dil-chip";
      chip.textContent = h.time + " " + h.icon;
      chips.appendChild(chip);
    });
  }

  function clearDaySelection() {
    selectedHours = [];
    document.querySelectorAll(".dil-hour-card").forEach(c => c.classList.remove("selected"));
    renderChips();
  }

  function startDaySimulation() {
    if (!selectedHours.length) { alert("Select at least one activity!"); return; }
    document.getElementById("phase1").style.display = "none";
    document.getElementById("phase2").style.display = "block";

    const sorted = [...selectedHours].sort((a, b) => a - b);
    const log    = document.getElementById("dataLog");
    let totalDP  = 0;
    let totalComp = new Set();
    let step = 0;

    function processStep() {
      if (step >= sorted.length) {
        showSummary(sorted.map(i => hourActivities[i]), totalDP, [...totalComp]);
        return;
      }
      const h = hourActivities[sorted[step]];
      document.getElementById("currentActivity").textContent = h.icon + " " + h.label;
      document.getElementById("progressLabel").textContent = `Processing ${step + 1} of ${sorted.length}: ${h.time}`;
      document.getElementById("progressFill").style.width = ((step + 1) / sorted.length * 100) + "%";

      // Animate data point counter
      const startDP = totalDP;
      const endDP   = totalDP + h.dataPoints;
      let c = startDP;
      const dpIv = setInterval(() => {
        c = Math.min(c + 1, endDP);
        document.getElementById("dpCounter").textContent = c.toLocaleString();
        if (c >= endDP) clearInterval(dpIv);
      }, 40);
      totalDP = endDP;

      h.collectors.forEach(col => totalComp.add(col));
      document.getElementById("compCounter").textContent = totalComp.size;

      // Add log entries
      h.logs.forEach((entry, li) => {
        setTimeout(() => {
          const line = document.createElement("div");
          line.className = "dil-log-line";
          line.innerHTML = `<span class="dil-log-time">${h.time}</span><span class="dil-log-act">${h.icon}</span><span class="dil-log-text">${entry}</span>`;
          log.appendChild(line);
          log.scrollTop = log.scrollHeight;
        }, li * 180);
      });

      step++;
      setTimeout(processStep, h.logs.length * 180 + 400);
    }

    processStep();
  }

  function showSummary(hours, totalDP, companies) {
    setTimeout(() => {
      document.getElementById("phase2").style.display = "none";
      document.getElementById("phase3").style.display = "block";

      // Stats
      const stats = document.getElementById("summaryStats");
      const statItems = [
        { label: "DATA POINTS COLLECTED", val: totalDP.toLocaleString() },
        { label: "COMPANIES WATCHING",    val: companies.length },
        { label: "HOURS SIMULATED",       val: hours.length },
        { label: "AVG PER ACTIVITY",      val: Math.round(totalDP / hours.length) },
      ];
      stats.innerHTML = statItems.map(s => `
        <div class="dil-stat-card">
          <div class="dil-stat-val">${s.val}</div>
          <div class="dil-stat-label">${s.label}</div>
        </div>
      `).join("");

      // Collector grid
      const grid = document.getElementById("collectorGrid");
      companies.slice(0, 12).forEach((c, i) => {
        const card = document.createElement("div");
        card.className = "dil-collector-card";
        card.style.cssText = `opacity:0;transition:opacity 0.3s;transition-delay:${i*60}ms;`;
        card.innerHTML = `<div class="dil-col-name">${c}</div><div class="dil-col-label">COLLECTED YOUR DATA</div>`;
        grid.appendChild(card);
        setTimeout(() => card.style.opacity = "1", 100 + i * 60);
      });

      // Charts
      const activityCounts = {};
      hours.forEach(h => { activityCounts[h.activity] = (activityCounts[h.activity] || 0) + h.dataPoints; });
      const C = ["#00FF8C","#B400FF","#FF00AA","#FF3860","#FFD700","#00CFFF","#FF8C00"];
      const lf = { family:"'Share Tech Mono',monospace", size:10 };
      const muted = "#5A7A62";

      new Chart(document.getElementById("dilBarChart"), {
        type: "bar",
        data: {
          labels: Object.keys(activityCounts),
          datasets: [{ label: "Data Points", data: Object.values(activityCounts), backgroundColor: "rgba(0,255,140,0.2)", borderColor: "#00FF8C", borderWidth: 1, borderRadius: 0 }],
        },
        options: { scales: { x: { ticks: { color: muted, font: lf }, grid: { color: "rgba(255,255,255,0.04)" } }, y: { ticks: { color: muted, font: lf }, grid: { color: "rgba(255,255,255,0.04)" }, beginAtZero: true } }, plugins: { legend: { labels: { color: muted, font: lf } } } },
      });

      const companyData = {};
      hours.forEach(h => h.collectors.forEach(c => companyData[c] = (companyData[c] || 0) + 1));
      new Chart(document.getElementById("dilPieChart"), {
        type: "doughnut",
        data: { labels: Object.keys(companyData), datasets: [{ data: Object.values(companyData), backgroundColor: C, borderWidth: 0 }] },
        options: { cutout: "60%", plugins: { legend: { labels: { color: muted, font: lf } } } },
      });
    }, 600);
  }

  function resetSimulation() {
    selectedHours = [];
    document.getElementById("phase1").style.display = "block";
    document.getElementById("phase2").style.display = "none";
    document.getElementById("phase3").style.display = "none";
    document.getElementById("dataLog").innerHTML = "";
    document.getElementById("collectorGrid").innerHTML = "";
    document.querySelectorAll(".dil-hour-card").forEach(c => c.classList.remove("selected"));
    renderChips();
  }

  renderHoursGrid();
}

// ════════════════════════════════════════════════════════════════════════
// DATA FLOW MAP PAGE
// ════════════════════════════════════════════════════════════════════════
if (window.location.pathname.includes("map.html")) {
  const data     = JSON.parse(localStorage.getItem("analysisData")) || {};
  const mapData  = data.mapData || [];

  if (!mapData.length) {
    document.getElementById("noScanData").style.display = "block";
    document.getElementById("mapContent").style.display = "none";
  } else {
    const canvas = document.getElementById("worldMap");
    const ctx    = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;

    // Draw background
    ctx.fillStyle = "#0D0020";
    ctx.fillRect(0, 0, W, H);

    // Draw simple world map grid lines (latitude/longitude)
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += W / 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += H / 6)  { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Draw continent outlines (simplified polygons — not geographic, just visual)
    const continents = [
      // North America
      { pts: [[80,80],[240,80],[260,100],[250,180],[220,220],[180,230],[140,200],[80,180],[60,140],[70,100]], color: "rgba(255,255,255,0.06)" },
      // South America
      { pts: [[190,220],[260,220],[280,240],[270,310],[240,340],[210,330],[190,290],[180,260]], color: "rgba(255,255,255,0.06)" },
      // Europe
      { pts: [[400,80],[500,80],[520,100],[510,150],[480,160],[440,155],[410,140],[395,110]], color: "rgba(255,255,255,0.06)" },
      // Africa
      { pts: [[410,155],[510,155],[530,180],[520,280],[490,320],[450,320],[420,290],[400,240],[395,190]], color: "rgba(255,255,255,0.06)" },
      // Asia
      { pts: [[510,80],[800,80],[820,100],[800,220],[750,250],[700,240],[650,200],[600,210],[560,190],[520,160],[510,120]], color: "rgba(255,255,255,0.06)" },
      // Australia
      { pts: [[700,260],[790,260],[810,280],[800,330],[760,350],[710,340],[690,310],[690,280]], color: "rgba(255,255,255,0.06)" },
    ];
    continents.forEach(({ pts, color }) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      pts.forEach(p => ctx.lineTo(p[0], p[1]));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    });

    // Origin point — India (user is in Faridabad)
    const origin = { x: 630, y: 195, name: "India (YOU)" };

    // Draw data flow lines with animation
    let animFrame = 0;
    const flowLines = mapData.map(country => ({
      ...country,
      progress: 0,
      speed: 0.008 + Math.random() * 0.006,
      active: false,
    }));

    function drawPulsingDot(x, y, color, radius, pulse) {
      ctx.beginPath();
      ctx.arc(x, y, radius + pulse * 3, 0, Math.PI * 2);
      ctx.fillStyle = color + "22";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    function drawAnimatedLine(x1, y1, x2, y2, progress, color) {
      const cx = (x1 + x2) / 2;
      const cy = Math.min(y1, y2) - 60;
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = color + "33";
      ctx.lineWidth = 1;
      // Full path (dim)
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated front
      if (progress > 0) {
        const steps = 60;
        const pts = [];
        for (let t = 0; t <= 1; t += 1/steps) {
          const bx = (1-t)*(1-t)*x1 + 2*(1-t)*t*cx + t*t*x2;
          const by = (1-t)*(1-t)*y1 + 2*(1-t)*t*cy + t*t*y2;
          pts.push([bx, by]);
        }
        const endIdx = Math.floor(progress * steps);
        if (endIdx > 0) {
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.shadowColor = color;
          ctx.shadowBlur = 4;
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i <= Math.min(endIdx, pts.length-1); i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.stroke();
          ctx.shadowBlur = 0;

          // Bright dot at front
          if (endIdx < pts.length) {
            const front = pts[Math.min(endIdx, pts.length-1)];
            ctx.beginPath();
            ctx.arc(front[0], front[1], 3, 0, Math.PI*2);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }
    }

    let pulse = 0;
    function animate() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#0D0020";
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth = 0.5;
      for (let x=0;x<W;x+=W/12){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
      for (let y=0;y<H;y+=H/6){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}

      // Continents
      continents.forEach(({ pts, color }) => {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        pts.forEach(p => ctx.lineTo(p[0], p[1]));
        ctx.closePath(); ctx.fillStyle = color; ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.lineWidth = 0.5; ctx.stroke();
      });

      pulse = (pulse + 0.05) % 1;

      // Flow lines
      flowLines.forEach((fl, i) => {
        if (fl.progress < 1) fl.progress = Math.min(fl.progress + fl.speed, 1);
        const lawColor = fl.law === "strong" ? "#00FF8C" : fl.law === "partial" ? "#FFD700" : "#FF3860";
        drawAnimatedLine(origin.x, origin.y, fl.x, fl.y, fl.progress, lawColor);
        if (fl.progress >= 1) {
          drawPulsingDot(fl.x, fl.y, lawColor, 5, pulse);
          ctx.fillStyle = "#9DFFB8";
          ctx.font = "9px 'Share Tech Mono'";
          ctx.fillText(fl.name, fl.x + 8, fl.y - 4);
        }
      });

      // Origin dot
      drawPulsingDot(origin.x, origin.y, "#B400FF", 7, pulse);
      ctx.fillStyle = "#B400FF";
      ctx.font = "10px 'Share Tech Mono'";
      ctx.fillText("YOU", origin.x + 10, origin.y - 6);

      animFrame++;
      requestAnimationFrame(animate);
    }
    animate();

    // Canvas click — detect country
    canvas.addEventListener("click", (e) => {
      const rect  = canvas.getBoundingClientRect();
      const scaleX = W / rect.width;
      const scaleY = H / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top)  * scaleY;

      flowLines.forEach((fl) => {
        const dist = Math.sqrt((mx - fl.x) ** 2 + (my - fl.y) ** 2);
        if (dist < 20) showCountryPanel(fl);
      });
    });

    function showCountryPanel(country) {
      const lawColor = country.law === "strong" ? "#00FF8C" : country.law === "partial" ? "#FFD700" : "#FF3860";
      const panel = document.getElementById("countryPanel");
      panel.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;flex-wrap:wrap;">
          <div>
            <div style="font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:${lawColor};margin-bottom:4px;">${country.name}</div>
            <div style="font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:2px;color:#5A7A62;margin-bottom:8px;">PRIVACY LAW</div>
            <div style="font-family:'Share Tech Mono',monospace;font-size:12px;color:${lawColor};padding:6px 10px;border:1px solid ${lawColor}44;border-radius:2px;display:inline-block;">${country.lawName}</div>
          </div>
          <div>
            <div style="font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:2px;color:#5A7A62;margin-bottom:8px;">YOUR DATA SENT HERE BY</div>
            ${(country.brokers||[]).map(b => `<div style="font-family:'Share Tech Mono',monospace;font-size:11px;color:#9DFFB8;padding:3px 0;border-bottom:1px solid rgba(255,255,255,0.05);">> ${b}</div>`).join("")}
          </div>
        </div>
        <div style="margin-top:12px;font-family:'Share Tech Mono',monospace;font-size:10px;color:#5A7A62;line-height:1.8;">
          Activities routing data here: ${(country.activities||[]).join(", ")}
        </div>
      `;
    }

    // Broker flow list
    const flowList = document.getElementById("brokerFlowList");
    mapData.forEach((country, i) => {
      const lawColor = country.law === "strong" ? "#00FF8C" : country.law === "partial" ? "#FFD700" : "#FF3860";
      const row = document.createElement("div");
      row.style.cssText = `display:flex;align-items:center;gap:14px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);opacity:0;transition:opacity 0.4s;transition-delay:${i*80}ms;flex-wrap:wrap;`;
      row.innerHTML = `
        <div style="width:8px;height:8px;border-radius:50%;background:${lawColor};flex-shrink:0;box-shadow:0 0 6px ${lawColor};"></div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:11px;color:#9DFFB8;min-width:100px;">${country.name}</div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:9px;color:${lawColor};padding:1px 7px;border:1px solid ${lawColor}44;border-radius:2px;">${country.lawName}</div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:10px;color:#5A7A62;margin-left:auto;">${(country.brokers||[]).slice(0,2).join(", ")}</div>
      `;
      flowList.appendChild(row);
      setTimeout(() => row.style.opacity = "1", 200 + i * 80);
    });
  }
}
