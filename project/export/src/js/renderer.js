// =========================================================
// Defense AI Annual Report — main renderer
// Builds: editorial, annual insights, kw cloud/stats,
//         7 cluster sections (with chronological articles),
//         full chronological index, glossary, A-Z index
// =========================================================

(async function main() {
  const root = document.getElementById('rendered');
  if (!root) return;

  // --- load data ---
  let data;
  try {
    const inlineEl = document.getElementById('dar-issues-data');
    if (inlineEl) {
      data = JSON.parse(inlineEl.textContent);
    } else if (window.__resources && window.__resources.issuesData) {
      data = JSON.parse(window.__resources.issuesData);
    } else {
      const r = await fetch('data/issues.json');
      data = await r.json();
    }
  } catch (e) {
    root.innerHTML = '<div class="loading">⚠ data 로드 실패.<br/>' + (e && e.message || e) + '</div>';
    return;
  }

  const CL = window.__DAR_CLUSTERS;
  const tagArticle = window.__DAR_tagArticle;
  const escape = window.__DAR_escape;
  const fmtDate = window.__DAR_fmtDate;
  const GLOSSARY = window.__DAR_GLOSSARY;

  // --- Tag every article ---
  data.forEach(issue => {
    issue.articles.forEach(a => {
      a._cluster = tagArticle(a);
      a._issueNum = issue.num;
      a._issueDate = issue.dateRange;
    });
  });

  // collect by cluster
  const byCluster = {};
  for (const c of CL) byCluster[c.id] = [];
  byCluster.misc = [];
  data.forEach(issue => {
    issue.articles.forEach(a => {
      (byCluster[a._cluster] || byCluster.misc).push(a);
    });
  });

  // --- statistics ---
  const totalArticles = data.reduce((s, i) => s + i.articles.length, 0);
  const totalIssues = data.length;
  const clusterStats = CL.map(c => ({
    ...c,
    count: byCluster[c.id].length,
    pct: Math.round(byCluster[c.id].length / totalArticles * 100)
  }));
  clusterStats.sort((a, b) => b.count - a.count);

  // --- keyword frequency for cloud ---
  const KW_LIST = [
    'CDAO', 'AI', 'LLM', 'DOD', 'CMMC', 'SWFT', 'MOSA', 'XaaS', 'CCA', 'F-47',
    'cUAS', 'Drone', 'Autonomy', 'Cyber', 'Zero Trust', 'Space Force', 'NRO',
    'Ask Sage', 'Wingman', 'Mythos', 'Anduril', 'Palantir', 'Microsoft',
    'Google', 'OpenAI', 'Anthropic', 'China', 'Russia', 'Ukraine', 'NATO',
    'Air Force', 'Navy', 'Army', 'Marines', 'Pentagon', 'CIO', 'CAIO',
    'Acquisition', 'Workforce', 'Tech Debt', 'GEOINT', 'Agentic',
    'Hegseth', 'Replicator', 'NDAA', 'DARPA', 'CISA', 'NIST', 'CAISI',
    'Sentinel', 'Brave1', 'Quantum', 'Lattice', 'SIPRNet', 'NIPRNet'
  ];
  const kwFreq = {};
  for (const k of KW_LIST) kwFreq[k] = 0;
  data.forEach(issue => {
    issue.articles.forEach(a => {
      const text = (a.title + ' ' + (a.summary || '')).toLowerCase();
      for (const k of KW_LIST) if (text.includes(k.toLowerCase())) kwFreq[k]++;
    });
  });
  const kwSorted = Object.entries(kwFreq).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);

  const maxKw = kwSorted[0]?.[1] || 1;
  const kwSize = (v) => {
    const r = v / maxKw;
    if (r > 0.7) return 's5';
    if (r > 0.45) return 's4';
    if (r > 0.25) return 's3';
    if (r > 0.1) return 's2';
    return 's1';
  };

  // ========================================================
  // BUILD HTML
  // ========================================================

  let html = '';

  // ---- Editorial / Foreword ----
  html += `
  <section id="editorial" class="page" data-screen-label="03 Editorial">
    <div class="page-running"><span class="acc">// 00.01</span> &nbsp; EDITORIAL</div>
    <div class="page-section-id">FROM THE EDITOR</div>
    <div style="max-width: 880px; margin: 24px 0 0;">
      <div class="h-eyebrow">// 발간사 — A Letter from the Curator</div>
      <h2 class="h-1" style="margin-bottom: 32px;">52주의 신호를<br/>한 권의 지도로.</h2>
      <p class="lede" style="margin-bottom: 20px;">
        2025년 5월 11일, 첫 호를 발행했다. 그 후 한 주도 거르지 않고 1년이 흘렀다.
        매주 ${Math.round(totalArticles / totalIssues)}개 안팎, 합쳐 <span style="color:var(--acc)">${totalArticles}개</span>의 기사를 큐레이션·요약·해설했다.
      </p>
      <p style="font-size: 16px; color: var(--ink-1); line-height: 1.75; margin-bottom: 16px;">
        이 리포트는 그 1년의 기록을 두 번 정렬한 결과물이다.
        먼저 <strong style="color:var(--ink-0)">7개 주제 클러스터</strong>로 나누어 흐름을 본다 — 획득 개혁, 생성형·Agentic AI, 자율 무기,
        사이버 보안, 우주·정보, 동맹·경쟁국, 그리고 인력과 디지털 부채. 이어서 같은 자료를 <strong style="color:var(--ink-0)">52호 시간순</strong>으로
        다시 한 번 펼쳐, 매주의 호흡을 잃지 않게 했다.
      </p>
      <p style="font-size: 16px; color: var(--ink-1); line-height: 1.75; margin-bottom: 16px;">
        독자는 한국 국방부·각 군의 의사결정자와, 한국 국방의 AI 전환에 관여하는 정책·기획·획득·연구개발 관계자다.
        모든 기사는 영어 원문에서 출발했지만, 우리의 맥락에서 ‘무엇을 결정해야 하는가’의 관점에서 다시 정리했다.
      </p>
      <p style="font-size: 16px; color: var(--ink-1); line-height: 1.75; margin-bottom: 32px;">
        본 리포트가 다음 1년의 의사결정에 작은 좌표축이 되기를 바란다.
      </p>
      <div style="display:flex; gap:32px; align-items:end; padding-top:24px; border-top:1px solid var(--line);">
        <div>
          <div class="tag acc" style="margin-bottom: 8px;">// EDITOR</div>
          <div style="font-family: var(--f-display); font-weight: 700; font-size: 22px;">국방 AX 네트워크</div>
          <div style="font-family: var(--f-mono); font-size: 12px; color: var(--ink-3); margin-top: 4px;">DEFENSE AX NETWORK</div>
        </div>
        <div style="margin-left:auto; text-align:right;">
          <div class="tag" style="margin-bottom: 6px;">// PUBLISHED</div>
          <div style="font-family: var(--f-mono); font-size: 13px; color: var(--ink-1);">2026 · MAY</div>
        </div>
      </div>
    </div>
    <div class="page-num">004</div>
  </section>
  `;

  // ---- Annual Insights ----
  const insights = [
    {
      no: '01', tags: ['Acquisition', 'Reform'],
      h: '획득은 다시 디자인되고 있다.',
      p: 'SWFT, MOSA, XaaS, 포트폴리오 책임자 신설 — 미 국방부의 12개월은 ‘무엇을 사느냐’가 아니라 ‘어떻게 사느냐’의 재설계로 채워졌다. CMMC가 2025-11에 단계적으로 시행되면서, 공급망 자체가 재편된다.',
      stats: [['클러스터 점유', byCluster.acquisition.length, '편'], ['상위 키워드', 'CMMC · MOSA', ''], ['시행', '2025.11.10', 'CMMC L1']]
    },
    {
      no: '02', tags: ['LLM', 'Agentic AI'],
      h: '군에 LLM이 일상이 되었다.',
      p: 'Ask Sage, DON GPT, Wingman, Mythos, Army Enterprise LLM. 1년 전 “파일럿”이었던 것이 1년 뒤 “운영 환경 ATO”가 되었다. 다음 단계는 다중 에이전트와 도구 호출 — Agentic AI다.',
      stats: [['클러스터 점유', byCluster.genai.length, '편'], ['주요 플랫폼', '5+', '운용'], ['핵심 단계', 'ATO → Scale', '']]
    },
    {
      no: '03', tags: ['Autonomy', 'CCA', 'Drones'],
      h: '유·무인 협동이 ‘미래’가 아니라 ‘현재’가 되었다.',
      p: 'CCA 시제기 비행, F-47 경쟁, Replicator 가속. 우크라이나의 Brave1 마켓플레이스는 “싸고, 빠르고, 일선에서 산다”는 새로운 조달 문법을 증명했다. 동시에 cUAS는 위협이 아닌 일상 운용 항목으로 자리 잡았다.',
      stats: [['클러스터 점유', byCluster.autonomy.length, '편'], ['CCA 목표 도입', '1,000+', '대'], ['우크라 시장', 'Brave1', '직구매']]
    },
    {
      no: '04', tags: ['Cyber', 'Zero Trust'],
      h: '사이버는 컴플라이언스에서 성숙도 모델로.',
      p: 'RMF의 정적 체크리스트가 지나가고, CSRMC 같은 동적 리스크 관리가 그 자리를 메우는 중이다. AI TTX, NIST CAISI, CMMC가 같은 방향으로 정렬된다 — 끊임없이 평가받는 보안.',
      stats: [['클러스터 점유', byCluster.cyber.length, '편'], ['신표준', 'CSRMC', '도입'], ['시험 거버넌스', 'CAISI', '신설']]
    },
    {
      no: '05', tags: ['Space', 'GEOINT', 'XAI'],
      h: '우주·정보는 “설명가능성”의 시대로.',
      p: 'Space Force Objective Force 2040 발표, NRO의 AI 설명가능성 논의, NATO GEOINT 표준화. 정보 우위는 이제 “더 많은 픽셀”이 아니라 “더 추적 가능한 추론”에서 나온다.',
      stats: [['클러스터 점유', byCluster.space.length, '편'], ['목표 연도', '2040', 'Objective Force'], ['핵심 표준', 'NATO GEOINT', '']]
    },
    {
      no: '06', tags: ['Allies', 'Rivals'],
      h: '동맹은 표준으로, 경쟁국은 인프라로 싸운다.',
      p: '중국은 태평양의 디지털 백본 자체를 장악했다. NATO는 상호운용성으로 응한다. EU는 BASE·Brave1로 군용 드론 마켓을 통합한다. 게임의 규칙은 “기술”에서 “인프라+표준+정책”의 패키지로 옮겨갔다.',
      stats: [['클러스터 점유', byCluster.allies.length, '편'], ['주요 진영', '3', 'US · EU · CN'], ['핵심 마켓', 'Brave1 · BASE', '드론']]
    },
    {
      no: '07', tags: ['Talent', 'Tech Debt'],
      h: '가장 큰 병목은 사람과 레거시다.',
      p: 'USAF AI Hiring Blitz, Army AI Talent Initiative — 인재는 모이는 만큼 빨리 빠진다. 그 아래에는 ‘디지털 준비태세 부채(Digital Readiness Debt)’가 있다. AI가 올라타기 전에, 데이터 거버넌스·신원·API·레거시 종료가 먼저 풀려야 한다.',
      stats: [['클러스터 점유', byCluster.people.length, '편'], ['핵심 개념', 'Tech Debt', '신조어'], ['우선 순위', '데이터·권한', '']]
    },
    {
      no: '08', tags: ['Synthesis'],
      h: '다음 1년, 우리에게 의미하는 것.',
      p: '한국 국방의 디지털 전환은 위 7개 흐름의 동시적 교차점에서 의사결정해야 한다. 획득제도·생성형 AI·자율체계·사이버·우주·동맹표준·인재까지, 단일 부처의 의제가 아니다. 본 리포트의 클러스터 구조 자체가 향후 12개월의 작업 분장(分掌) 지도로 사용되기를 권한다.',
      stats: [['선택의 수', '7+1', '클러스터'], ['시간 지평', '12 months', '다음 단계'], ['단일 책임', 'Cross-Cut', '']]
    }
  ];

  html += `
  <section id="insights" class="page dark" data-screen-label="04 Annual Insights">
    <div class="page-running"><span class="acc">// 00.02</span> &nbsp; ANNUAL INSIGHTS</div>
    <div class="page-section-id">8 SIGNALS · 1 YEAR</div>
    <div style="max-width: 1100px;">
      <div class="h-eyebrow">// 연간 인사이트 — 8가지 흐름</div>
      <h2 class="h-1">52주의 신호 위에서<br/>건진 8가지 흐름.</h2>
      <p class="lede" style="margin-top: 20px;">
        같은 자료를 두 번 보고, 세 번 다시 봤다. 그 결과 남은 8개의 흐름.
        각 흐름은 본 리포트의 한 클러스터(또는 그들의 교차점)에 해당하며, 다음 1년의 의사결정 좌표가 될 것이다.
      </p>
    </div>

    <div class="insights-grid">
      ${insights.map((ins, i) => {
        const sizeCls = ['size-2','size-2','size-3','size-3','size-3','size-4','size-2','size-full'][i] || 'size-3';
        return `
        <div class="insight-card ${sizeCls} crosshair">
          <span class="ch-bl"></span><span class="ch-br"></span>
          <div class="num">${ins.no}</div>
          <div class="tag-row">${ins.tags.map(t => `<span class="kw acc">${escape(t)}</span>`).join('')}</div>
          <h3>${escape(ins.h)}</h3>
          <p>${escape(ins.p)}</p>
          <div class="data">
            ${ins.stats.map(([k, v, u]) => `
              <div>
                <div class="v">${escape(v)}${u ? `<small>${escape(u)}</small>` : ''}</div>
                <div class="k">${escape(k)}</div>
              </div>
            `).join('')}
          </div>
        </div>`;
      }).join('')}
    </div>
    <div class="page-num">012</div>
  </section>
  `;

  // ---- Keyword cloud + cluster bars ----
  html += `
  <section id="snapshot" class="page" data-screen-label="05 Data Snapshot">
    <div class="page-running"><span class="acc">// 00.03</span> &nbsp; DATA SNAPSHOT</div>
    <div class="page-section-id">${totalArticles} STORIES · ${totalIssues} ISSUES</div>
    <div style="max-width: 880px;">
      <div class="h-eyebrow">// 데이터 스냅샷 — 키워드 &amp; 통계</div>
      <h2 class="h-1">${totalArticles}개 기사가<br/>이렇게 분포한다.</h2>
    </div>

    <div style="display:grid; grid-template-columns: 1fr; gap: 48px; margin-top: 48px;">

      <div>
        <div class="tag acc" style="margin-bottom: 14px;">// 01 — 클러스터 점유율</div>
        <div class="bar-list">
          ${clusterStats.map(c => `
            <div class="row">
              <div class="lab">${c.num} · ${escape(c.title)}</div>
              <div class="bar"><span style="width: ${(c.count / clusterStats[0].count * 100).toFixed(1)}%"></span></div>
              <div class="v">${c.count}</div>
            </div>
          `).join('')}
          ${byCluster.misc.length > 0 ? `
            <div class="row">
              <div class="lab" style="color: var(--ink-3);">— · 기타·교차</div>
              <div class="bar"><span style="width: ${(byCluster.misc.length / clusterStats[0].count * 100).toFixed(1)}%; background: var(--ink-3);"></span></div>
              <div class="v" style="color: var(--ink-2);">${byCluster.misc.length}</div>
            </div>` : ''}
        </div>
      </div>

      <div>
        <div class="tag acc" style="margin-bottom: 14px;">// 02 — 키워드 클라우드 (등장 횟수 기준)</div>
        <div class="kw-cloud">
          ${kwSorted.slice(0, 48).map(([k, v]) => `<span class="${kwSize(v)}" title="${v}회">${escape(k)}</span>`).join('')}
        </div>
        <div style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); margin-top: 12px; letter-spacing: 0.06em;">
          상위 ${Math.min(48, kwSorted.length)}개 · 가장 큰 키워드(<span class="acc" style="color:var(--acc)">${escape(kwSorted[0][0])}</span>): ${kwSorted[0][1]}회 등장
        </div>
      </div>

      <div>
        <div class="tag acc" style="margin-bottom: 14px;">// 03 — 호별 분포</div>
        <div style="display:grid; grid-template-columns: repeat(13, 1fr); gap: 6px;">
          ${data.map(issue => {
            const n = issue.articles.length;
            const max = Math.max(...data.map(i => i.articles.length));
            const h = Math.max(8, (n / max) * 80);
            return `<div title="No.${issue.num} — ${n}편" style="background: var(--bg-2); border: 1px solid var(--line); height: 80px; display:flex; align-items:flex-end; flex-direction: column; justify-content: flex-end; gap:2px; padding: 4px;">
              <div style="width: 100%; height: ${h}%; background: linear-gradient(180deg, var(--acc-soft), var(--acc));"></div>
              <div style="font-family: var(--f-mono); font-size: 9px; color: var(--ink-3); letter-spacing: 0.04em; align-self: center;">${issue.num}</div>
            </div>`;
          }).join('')}
        </div>
        <div style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); margin-top: 8px; letter-spacing: 0.06em;">
          1호(2025.05) → 52호(2026.05). 막대 높이는 해당 호의 기사 수.
        </div>
      </div>

    </div>
    <div class="page-num">018</div>
  </section>
  `;

  // ---- 7 Cluster sections ----
  // For each cluster: section opener + a "month-by-month" or chronological article list.
  CL.forEach((cluster, ci) => {
    const arts = byCluster[cluster.id].slice().sort((a, b) => a._issueNum - b._issueNum);
    const issueNums = [...new Set(arts.map(a => a._issueNum))];
    html += `
    <section class="section-opener" data-screen-label="${String(ci+6).padStart(2,'0')} Cluster ${cluster.num} Opener">
      <div class="top">
        <div class="page-running"><span class="acc">// PART I · CLUSTER ${cluster.num}</span></div>
      </div>
      <div class="mid" style="display:flex; flex-direction:column; justify-content:center;">
        <div class="num">${cluster.num}</div>
        <div style="margin-top: 24px; max-width: 900px;">
          <div class="h-eyebrow">// ${escape(cluster.en)}</div>
          <h2 class="ti">${escape(cluster.title)}</h2>
          <p class="desc">${escape(cluster.desc)}</p>
        </div>
      </div>
      <div class="bot" style="display:flex; justify-content:space-between; align-items:end;">
        <div class="chip"><div class="dot"></div>${arts.length} STORIES · ${issueNums.length} ISSUES</div>
        <div style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em;">
          ${issueNums.length ? `ISSUE No.${issueNums[0]} → No.${issueNums[issueNums.length-1]}` : ''}
        </div>
      </div>
    </section>
    `;

    // chunk articles into chronological "weeks" — render compact card grid
    html += `
    <section class="page" data-screen-label="${String(ci+6).padStart(2,'0')} Cluster ${cluster.num} Body">
      <div class="page-running"><span class="acc">// CLUSTER ${cluster.num}</span> &nbsp; ${escape(cluster.title)}</div>
      <div class="page-section-id">${arts.length} ARTICLES</div>

      <header style="margin-bottom: 40px; max-width: 900px;">
        <div class="h-eyebrow">// 시간순 정렬 · 1호 → 52호</div>
        <h2 class="h-1" style="font-size: clamp(28px, 3.4vw, 44px);">이 흐름은 이렇게 흘러왔다.</h2>
      </header>

      <div class="articles">
        ${arts.map((a, idx) => {
          const big = idx === 0 || (a.summary && a.summary.length > 700 && idx % 9 === 0);
          const med = !big && a.summary && a.summary.length > 250;
          const sz = big ? 'size-lg' : (med ? 'size-md' : 'size-sm');
          const summary = a.summary ? truncate(a.summary, big ? 1200 : (med ? 480 : 220)) : '';
          return `
          <article class="article ${sz}">
            <div class="idx">// ${String(idx+1).padStart(3,'0')}</div>
            <div class="body">
              <div class="kw-row">
                <span class="kw acc">No.${a._issueNum}</span>
                <span class="kw">${escape(fmtDate(a._issueDate))}</span>
                ${a.source ? `<span class="kw">${escape(a.source)}</span>` : ''}
              </div>
              <h4>${escape(a.title)}</h4>
              ${summary ? `<p>${escape(summary)}</p>` : ''}
            </div>
          </article>`;
        }).join('')}
      </div>
    </section>
    `;
  });

  // misc cluster (if any)
  if (byCluster.misc.length > 0) {
    const arts = byCluster.misc.slice().sort((a, b) => a._issueNum - b._issueNum);
    html += `
    <section class="page" data-screen-label="13 Misc Cluster">
      <div class="page-running"><span class="acc">// PART I · MISC</span> &nbsp; 기타 · 교차</div>
      <header style="margin-bottom: 40px; max-width: 900px;">
        <div class="h-eyebrow">// CROSS-CUTTING & MISC</div>
        <h2 class="h-1" style="font-size: clamp(28px, 3.4vw, 44px);">${arts.length}개의 교차·잡항</h2>
        <p class="lede" style="margin-top: 16px;">7개 클러스터 어디에도 명확히 속하지 않거나, 동시에 여러 곳에 걸친 기사들.</p>
      </header>
      <div class="articles">
        ${arts.map((a, idx) => `
          <article class="article size-sm">
            <div class="idx">// ${String(idx+1).padStart(3,'0')}</div>
            <div class="body">
              <div class="kw-row">
                <span class="kw acc">No.${a._issueNum}</span>
                ${a.source ? `<span class="kw">${escape(a.source)}</span>` : ''}
              </div>
              <h4>${escape(a.title)}</h4>
              ${a.summary ? `<p>${escape(truncate(a.summary, 200))}</p>` : ''}
            </div>
          </article>
        `).join('')}
      </div>
    </section>`;
  }

  // ---- PART II · Chronological issue index ----
  html += `
  <section class="section-opener" data-screen-label="14 Part II Opener">
    <div class="top">
      <div class="page-running"><span class="acc">// PART II</span> &nbsp; CHRONOLOGY</div>
    </div>
    <div class="mid" style="display:flex; flex-direction:column; justify-content:center;">
      <div class="num">II</div>
      <div style="margin-top: 24px; max-width: 900px;">
        <div class="h-eyebrow">// CHRONOLOGY · ISSUE No.1 → No.52</div>
        <h2 class="ti">52호의 시간순 색인.</h2>
        <p class="desc">매주 발행된 호의 기사 목록을 그대로 펼친다. 한 호당 한 카드.</p>
      </div>
    </div>
    <div class="bot" style="display:flex; justify-content:space-between; align-items:end;">
      <div class="chip"><div class="dot"></div>52 ISSUES · ${totalArticles} STORIES</div>
      <div style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em;">2025.05.11 → 2026.05.09</div>
    </div>
  </section>
  `;

  // chronological issue cards
  html += `<section class="page" data-screen-label="15 Chronology List">
    <div class="page-running"><span class="acc">// PART II</span> &nbsp; CHRONOLOGY</div>
    <header style="margin-bottom: 40px;">
      <div class="h-eyebrow">// 호별 펼침 · ISSUE BY ISSUE</div>
      <h2 class="h-1" style="font-size: clamp(28px, 3.4vw, 44px);">52호 한 권의 색인.</h2>
    </header>
    <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap: 40px;">`;

  data.forEach(issue => {
    const isBroken = issue.brokenSummaries;
    html += `
      <div style="border: 1px solid var(--line); background: var(--bg-2); padding: 24px;" class="crosshair">
        <span class="ch-bl"></span><span class="ch-br"></span>
        <div style="display:flex; justify-content:space-between; align-items:end; gap:12px; margin-bottom:14px;">
          <div>
            <div style="font-family: var(--f-mono); font-size: 11px; color: var(--acc); letter-spacing: 0.16em;">// NO. ${String(issue.num).padStart(3, '0')}</div>
            <div style="font-family: var(--f-mono); font-size: 12px; color: var(--ink-2); margin-top: 2px;">${escape(fmtDate(issue.dateRange))}</div>
          </div>
          <div style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3);">${issue.articles.length} stories${issue.pages ? ` · ${issue.pages}p` : ''}</div>
        </div>
        <ol style="list-style:none; padding:0; margin:0; display:grid; gap:6px;">
          ${issue.articles.slice(0, isBroken ? 99 : 99).map((a, i) => `
            <li style="display:grid; grid-template-columns: 26px 1fr; gap:10px; align-items:baseline; padding: 4px 0; border-bottom: 1px solid var(--line-soft); font-size: 13px; color: var(--ink-1); line-height: 1.45;">
              <span style="font-family: var(--f-mono); font-size: 10px; color: var(--ink-3); letter-spacing: 0.06em;">${String(i+1).padStart(2, '0')}</span>
              <span>${escape(a.title)}${a.source ? ` <span style="font-family: var(--f-mono); font-size: 10px; color: var(--ink-3); margin-left: 4px;">· ${escape(a.source)}</span>` : ''}</span>
            </li>
          `).join('')}
        </ol>
        ${isBroken ? `<div style="font-family: var(--f-mono); font-size: 10px; color: var(--ink-3); margin-top: 8px; letter-spacing: 0.06em;">⚠ 본 호는 원본 PDF의 텍스트 추출 한계로 제목 색인만 제공합니다.</div>` : ''}
      </div>
    `;
  });

  html += `</div></section>`;

  // ---- BACK MATTER ----
  // Glossary
  html += `
  <section class="section-opener" data-screen-label="16 Back Matter Opener">
    <div class="top"><div class="page-running"><span class="acc">// BACK MATTER</span></div></div>
    <div class="mid" style="display:flex; flex-direction:column; justify-content:center;">
      <div class="num">A</div>
      <div style="margin-top: 24px; max-width: 900px;">
        <div class="h-eyebrow">// APPENDIX · GLOSSARY · INDEX</div>
        <h2 class="ti">참조의 끝.</h2>
        <p class="desc">용어집과 주제별 색인. 본문을 위 또는 아래로 읽다가 막힐 때 돌아오는 곳.</p>
      </div>
    </div>
    <div class="bot"></div>
  </section>

  <section id="glossary" class="page" data-screen-label="17 Glossary">
    <div class="page-running"><span class="acc">// APPENDIX A</span> &nbsp; GLOSSARY</div>
    <div class="page-section-id">${GLOSSARY.length} TERMS</div>
    <header style="margin-bottom: 32px;">
      <div class="h-eyebrow">// 용어집 — A → Z</div>
      <h2 class="h-1">${GLOSSARY.length}개의 약어와 개념.</h2>
    </header>
    <div class="glossary">
      <dl>
      ${GLOSSARY.map(([abbr, full, def]) => `
        <dt>${escape(abbr)}${full ? `<small>${escape(full)}</small>` : ''}</dt>
        <dd>${escape(def)}</dd>
      `).join('')}
      </dl>
    </div>
  </section>
  `;

  // Index — alphabetic by keyword → list of (issue#, title)
  // build keyword → articles map for top keywords (limit to 30)
  const indexKeywords = kwSorted.slice(0, 28).map(([k]) => k);
  const idxMap = {};
  for (const k of indexKeywords) {
    idxMap[k] = [];
    data.forEach(issue => {
      issue.articles.forEach(a => {
        const text = (a.title + ' ' + (a.summary || '')).toLowerCase();
        if (text.includes(k.toLowerCase())) {
          idxMap[k].push({ issueNum: issue.num, title: a.title });
        }
      });
    });
  }
  // sort alphabetically
  indexKeywords.sort((a, b) => a.localeCompare(b));

  html += `
  <section id="topical-index" class="page" data-screen-label="18 Index">
    <div class="page-running"><span class="acc">// APPENDIX B</span> &nbsp; TOPICAL INDEX</div>
    <header style="margin-bottom: 32px;">
      <div class="h-eyebrow">// 주제별 색인 — Topical Index</div>
      <h2 class="h-1">키워드로 다시 찾기.</h2>
      <p class="lede" style="margin-top: 16px;">상위 ${indexKeywords.length}개 키워드와, 각 키워드가 등장하는 호 + 기사 제목.</p>
    </header>
    <div class="idx-grid">
      <dl>
      ${indexKeywords.map(k => `
        <dt>${escape(k)} <small style="color:var(--ink-3); font-weight:400; letter-spacing:0.04em;">${idxMap[k].length}건</small></dt>
        ${idxMap[k].slice(0, 14).map(e => `
          <dd>${escape(truncate(e.title, 60))} <span class="ref">No.${e.issueNum}</span></dd>
        `).join('')}
        ${idxMap[k].length > 14 ? `<dd style="color: var(--ink-3); font-style: italic;">… 외 ${idxMap[k].length - 14}건</dd>` : ''}
      `).join('')}
      </dl>
    </div>
  </section>
  `;

  // Colophon
  html += `
  <section class="page" data-screen-label="19 Colophon">
    <div class="page-running"><span class="acc">// COLOPHON</span></div>
    <div style="max-width: 720px; margin: 64px auto;">
      <div class="h-eyebrow">// 콜로폰 · COLOPHON</div>
      <h2 class="h-1" style="margin-bottom: 32px;">이 책에 대하여.</h2>
      <dl style="display:grid; grid-template-columns: 160px 1fr; gap: 14px 24px; font-size: 14px; color: var(--ink-1);">
        <dt style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em; text-transform: uppercase;">제호</dt>
        <dd style="margin: 0;">Defense AI Newsletter Annual Report 2025–2026</dd>
        <dt style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em; text-transform: uppercase;">발행</dt>
        <dd style="margin: 0;">국방 AX 네트워크 · Defense AX Network</dd>
        <dt style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em; text-transform: uppercase;">큐레이션</dt>
        <dd style="margin: 0;">52주의 매주 발행 뉴스레터를 본 리포트로 재구성.</dd>
        <dt style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em; text-transform: uppercase;">기간</dt>
        <dd style="margin: 0;">2025.05.11 → 2026.05.09 · 52 issues · ${totalArticles} stories</dd>
        <dt style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em; text-transform: uppercase;">서체</dt>
        <dd style="margin: 0;">Pretendard · Noto Serif KR · JetBrains Mono</dd>
        <dt style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em; text-transform: uppercase;">디자인</dt>
        <dd style="margin: 0;">Modern tech magazine, dark phosphor system. Sharp grid + monospace ticks. <span style="color: var(--acc);">#6ef58a</span> phosphor accent on <span style="color: var(--ink-2);">#0d1114</span> ground.</dd>
        <dt style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em; text-transform: uppercase;">독자</dt>
        <dd style="margin: 0;">국방부·각 군 의사결정자, 한국 국방의 AI 전환에 관여하는 정책·기획·획득·연구개발 관계자.</dd>
        <dt style="font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.16em; text-transform: uppercase;">버전</dt>
        <dd style="margin: 0;">v1.0 — Annual Report Volume 01</dd>
      </dl>
      <div style="margin-top: 64px; padding-top: 24px; border-top: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; font-family: var(--f-mono); font-size: 11px; color: var(--ink-3); letter-spacing: 0.14em;">
        <span>// END · ANNUAL REPORT VOL. 01</span>
        <span class="acc" style="color: var(--acc);">— 다음 1년에서 만나요.</span>
      </div>
    </div>
  </section>
  `;

  root.innerHTML = html;

  // === update TOC chronology mini-grid (52 weeks, accent on big issues) ===
  // (replace the static one — we already have one but it's static. Skip.)

  // === Notify any sticky nav etc. ===
  document.dispatchEvent(new CustomEvent('darRendered'));

  function truncate(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (s.length <= n) return s;
    return s.slice(0, n - 1) + '…';
  }
})();
