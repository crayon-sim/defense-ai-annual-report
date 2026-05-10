// =========================================================
// Defense AI Annual Report — taxonomy and renderer
// =========================================================

// 7 thematic clusters with keyword matchers (case-insensitive substring)
const CLUSTERS = [
  {
    id: 'acquisition',
    num: '01',
    title: '획득 개혁 & 거버넌스',
    en: 'Acquisition Reform & Governance',
    desc: 'SWFT·MOSA·CMMC·XaaS — 획득 체계와 정책 프레임워크의 12개월.',
    keywords: ['SWFT', 'MOSA', 'CMMC', 'XaaS', 'acquisition', 'reform', 'procurement', 'budget', '획득', 'OneGov', 'TMF', 'Modernization', 'NDAA', 'Authority to Operate', 'ATO', 'compliance', 'regulation']
  },
  {
    id: 'genai',
    num: '02',
    title: '생성형 · Agentic AI',
    en: 'Generative & Agentic AI',
    desc: 'LLM 워크스페이스, Ask Sage, DON GPT, Wingman, Mythos, Copilot — 군 조직의 AI 도입.',
    keywords: ['LLM', 'GPT', 'Ask Sage', 'Wingman', 'Mythos', 'Agentic', 'Copilot', 'generative', 'foundation model', 'CDAO', 'JAIC', 'Anthropic', 'OpenAI', 'Gemini', 'Claude', 'NotebookLM', 'RAG', 'Workspace', 'Enterprise LLM']
  },
  {
    id: 'autonomy',
    num: '03',
    title: '자율 무기 & 무인체계',
    en: 'Autonomous Weapons & Unmanned Systems',
    desc: 'CCA, F-47, drone swarms, cUAS — 유·무인 협동 전투의 흐름.',
    keywords: ['CCA', 'F-47', 'drone', 'unmanned', 'autonomous', 'autonomy', 'swarm', 'cUAS', 'C-sUAS', 'UAS', 'Replicator', 'Anduril', 'General Atomics', 'Kratos', 'loitering', 'munition', 'robotic', 'collaborative combat']
  },
  {
    id: 'cyber',
    num: '04',
    title: '사이버 & AI 보안',
    en: 'Cyber & AI Security',
    desc: 'Zero Trust, CMMC, AI TTX, CAISI — 새로운 위협 표면과 방어 체계.',
    keywords: ['cyber', 'Zero Trust', 'CMMC', 'CAISI', 'NIST', 'CISA', 'TTX', 'security', 'vulnerability', 'CVE', 'RMF', 'CSRMC', 'red team', 'malware', 'ransomware', 'phishing', 'breach']
  },
  {
    id: 'space',
    num: '05',
    title: '우주 · 정보 · 전자기',
    en: 'Space, Intelligence & Electromagnetic',
    desc: 'Space Force, NRO, GEOINT, XAI — 새로운 우위 지표.',
    keywords: ['Space Force', 'USSF', 'NRO', 'GEOINT', 'satellite', 'orbit', 'Atlas', 'Objective Force', 'NGA', 'reconnaissance', 'intelligence', 'electromagnetic', 'spectrum', 'electronic warfare', 'EW']
  },
  {
    id: 'allies',
    num: '06',
    title: '동맹 · 경쟁국 동향',
    en: 'Allies & Competitors',
    desc: '중국, NATO, 우크라이나, EU — 국제 신호 정리.',
    keywords: ['China', 'Chinese', 'PLA', 'Beijing', 'Russia', 'Ukraine', 'NATO', 'Europe', 'European', 'EU', 'Indo-Pacific', 'Pacific', 'Taiwan', 'Korea', 'Japan', 'allies', 'partner', 'Brave1', 'Intelic', 'Iran', 'North Korea']
  },
  {
    id: 'people',
    num: '07',
    title: '인력 · 문화 · 디지털 부채',
    en: 'Talent, Culture & Tech Debt',
    desc: 'Hiring Blitz, Tech Debt, Digital Readiness — 사람과 레거시.',
    keywords: ['talent', 'hiring', 'workforce', 'workers', 'training', 'education', 'culture', 'leadership', 'CEO', 'CIO', 'CAIO', 'tech debt', 'digital readiness', 'modernization', 'legacy', 'recruitment', 'AI workforce']
  }
];

// glossary terms
const GLOSSARY = [
  ['CDAO', 'Chief Digital and AI Office', '미 국방부 최고디지털·AI사무국. JAIC·DDS·OAOSPD가 통합되어 2022년 출범. AI·데이터·디지털 전환 총괄.'],
  ['CMMC', 'Cybersecurity Maturity Model Certification', '방산공급망에 대한 사이버보안 성숙도 인증 제도. L1~L3 단계로 구성. 2025년 11월 단계적 시행.'],
  ['SWFT', 'Software Fast Track', '국방부의 소프트웨어 신속획득 이니셔티브. 보안성과 배포 속도를 동시에 강화하는 90일 프레임워크.'],
  ['MOSA', 'Modular Open Systems Approach', '모듈식 개방형 시스템 접근. 표준 인터페이스 기반의 다중 벤더 경쟁 구조.'],
  ['XaaS', 'Anything-as-a-Service', '국방부의 다양한 기술 역량을 서비스 형태로 유연하게 조달하는 모델.'],
  ['CCA', 'Collaborative Combat Aircraft', '유인 전투기와 함께 운용되는 무인 협업 전투기. F-47·F-35와 편대 운영.'],
  ['cUAS', 'Counter-Unmanned Aircraft Systems', '드론 대응 체계. 레이저·재머·하드킬 등 다층 방어.'],
  ['LLM', 'Large Language Model', '거대언어모델. GPT, Claude, Gemini 등.'],
  ['Agentic AI', '', '도구·작업·다단계 추론을 자율적으로 수행하는 AI 에이전트 패러다임.'],
  ['RAG', 'Retrieval-Augmented Generation', '검색 결과를 컨텍스트로 주입해 LLM의 답변 정확도를 높이는 패턴.'],
  ['Ask Sage', '', '미 국방부에서 운용되는 다중 모델 생성형 AI 플랫폼. CUI 인증 보유.'],
  ['DON GPT', 'Department of the Navy GPT', '미 해군성의 자체 GPT. Flank Speed 환경에 통합 배포.'],
  ['Wingman', 'CDAO Wingman', 'CDAO의 자동화 플랫폼. RPA·LLM·생성형 AI 통합. 2026년 ATO 확보.'],
  ['Mythos', '', '미 국방부가 개발 중인 AI 기반 사이버 방어 시스템.'],
  ['NRO', 'National Reconnaissance Office', '미 국가정찰국. 위성정찰 및 정보 수집 담당.'],
  ['NGA', 'National Geospatial-Intelligence Agency', '미 국가지리정보국. GEOINT 분석 담당.'],
  ['GEOINT', 'Geospatial Intelligence', '지리공간 정보. 위성 영상·지도·환경 데이터 통합 분석.'],
  ['CAISI', 'Center for AI Standards and Innovation', '미 NIST 산하 AI 표준·혁신 센터. 보안 시험 협정 주도.'],
  ['CISA', 'Cybersecurity and Infrastructure Security Agency', '미 사이버보안 및 인프라보안국.'],
  ['NIST', 'National Institute of Standards and Technology', '미 국립표준기술연구소. AI·사이버보안 표준 제정.'],
  ['ATO', 'Authority to Operate', '시스템 운영승인. 보안 인증 통과 후 부여.'],
  ['CUI', 'Controlled Unclassified Information', '통제된 비밀정보. 비밀급은 아니나 보호가 필요한 정보.'],
  ['SIPRNet', 'Secret IP Router Network', '미 국방부의 비밀급 IP 통신망.'],
  ['CAC', 'Common Access Card', '미 국방부 공통접근카드. 신원확인·로그인 통합.'],
  ['DARPA', 'Defense Advanced Research Projects Agency', '미 국방고등연구계획국. 첨단 R&D 주도.'],
  ['ARPA-H', 'Advanced Research Projects Agency for Health', '미 보건 분야 ARPA. 의료 AI·바이오 연구.'],
  ['DISA', 'Defense Information Systems Agency', '미 국방정보시스템국. 국방 IT 인프라 운영.'],
  ['JIATF 401', 'Joint Interagency Task Force 401', '미 국방부 합동 드론대응 태스크포스.'],
  ['ACE', 'Agile Combat Employment', '미 공군의 분산·기동 작전 개념.'],
  ['AOC WS', 'Air Operations Center Weapon System', '미 공군 항공작전센터 무기체계.'],
  ['Objective Force 2040', '', '미 우주군의 2040년 목표 전력 구성.'],
  ['F-47', '', '미 공군의 6세대 차세대 공중우세 전투기. F-22 대체. 보잉 개발.'],
  ['Sentinel ICBM', '', '미 공군의 차세대 대륙간탄도미사일. 예산 초과로 Nunn-McCurdy 경고선 돌파.'],
  ['Nunn-McCurdy Act', '', '주요 방산 프로그램의 비용 초과 시 의회 통보·재인증을 강제하는 법.'],
  ['Zero Trust', '', '신뢰 영역 자체를 부정하는 보안 모델. 매 요청 검증.'],
  ['RMF', 'Risk Management Framework', '미 NIST 리스크 관리 프레임워크. 정적 체크리스트 기반.'],
  ['CSRMC', 'Cybersecurity Risk Management Construct', '미 국방부의 새로운 동적 사이버 리스크 관리 체계. RMF 대체.'],
  ['TMF', 'Technology Modernization Fund', '미 연방정부의 IT 현대화 기금.'],
  ['OneGov', '', '미 GSA의 통합 소프트웨어 라이선스 협상 프레임워크. Microsoft·SAP 등과 체결.'],
  ['Brave1', '', '우크라이나의 일선부대 직접구매 가능 드론 마켓플레이스.'],
  ['BASE', '', 'Intelic이 출범시킨 유럽 군용 드론 통합 마켓플레이스.'],
  ['Replicator', '', '미 국방부의 신속 무인체계 도입 이니셔티브.'],
  ['Sentinel', '', '미 공군 대륙간탄도미사일 프로그램.'],
  ['Anduril Lattice', '', 'Anduril이 개발한 통합 지휘통제 소프트웨어 플랫폼.'],
  ['Test Drive', '', 'Google Cloud의 공공 AI 도입 가속화 모델. 짧은 평가 기간 + 표준 워크로드.'],
  ['Tech Debt', 'Digital Readiness Debt', 'AI 도입의 토대에 쌓이는 데이터·권한·레거시 통합 부채.'],
  ['JIATF', 'Joint Interagency Task Force', '합동 다부처 태스크포스. 작전 수행 단위.'],
  ['XAI', 'Explainable AI', '설명가능한 AI. 의사결정 근거 추적 가능성.'],
  ['ATI', 'AI Talent Initiative', '미 육군의 AI 인재 양성 프로그램.'],
  ['DAF', 'Department of the Air Force', '미 공군성. 공군 + 우주군 포함.'],
];

window.__DAR_CLUSTERS = CLUSTERS;
window.__DAR_GLOSSARY = GLOSSARY;

// Topic-tag a single article based on title + summary
function tagArticle(art) {
  const text = (art.title + ' ' + (art.summary || '')).toLowerCase();
  const hits = [];
  for (const c of CLUSTERS) {
    let score = 0;
    for (const k of c.keywords) {
      if (text.includes(k.toLowerCase())) score += 1;
    }
    if (score > 0) hits.push({ id: c.id, score });
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.length ? hits[0].id : 'misc';
}

// Render functions
function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v);
  }
  for (const c of [].concat(children)) {
    if (c == null) continue;
    e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return e;
}

function escape(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}

function fmtDate(s) {
  // "2025. 5. 11. ~ 17."  →  "2025.05.11 — 05.17"
  if (!s) return '';
  return s.replace(/\s+/g, '').replace(/\.~/, ' ~ ').replace(/~/, ' — ');
}

window.__DAR_tagArticle = tagArticle;
window.__DAR_el = el;
window.__DAR_escape = escape;
window.__DAR_fmtDate = fmtDate;
