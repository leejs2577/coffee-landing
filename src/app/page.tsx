"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// ─── Data ─────────────────────────────────────────────────────────────────────

/** 브랜드 공식 웹사이트 URL */
const BRAND_URLS: Record<string, string> = {
  "스타벅스":     "https://www.starbucks.co.kr",
  "투썸플레이스": "https://www.twosome.co.kr",
  "메가MGC커피":  "https://www.mega-mgccoffee.com",
  "이디야":       "https://www.ediya.com",
  "폴바셋":       "https://www.paulbassett.co.kr",
  "빽다방":       "https://www.baekdabang.com",
  "커피빈":       "https://www.coffeebean.co.kr",
  "할리스":       "https://www.hollys.co.kr",
  "컴포즈커피":   "https://www.composecoffee.com",
  "더벤티":       "https://www.theventi.co.kr",
  "파스쿠찌":     "https://www.pascucci.co.kr",
  "엔제리너스":   "https://www.angelinus.com",
  "탐앤탐스":     "https://www.tomntoms.com",
  "블루보틀":     "https://bluebottlecoffee.com/kr",
  "펠트":         "https://feltcoffee.kr",
};

const brands = [
  { rank: 1, name: "스타벅스",   revenue: 31001, stores: 2009, opProfit: 1908, opMargin: 6.2,  tier: "premium",    growth: "+5.8%",  source: "https://www.segye.com/newsView/20250211515770" },
  { rank: 2, name: "투썸플레이스", revenue: 5201,  stores: 1700, opProfit: 327,  opMargin: 6.3,  tier: "mid",        growth: "+8.3%",  source: "https://www.dailypop.kr/news/articleView.html?idxno=86365" },
  { rank: 3, name: "메가MGC커피", revenue: 4959,  stores: 3500, opProfit: 1076, opMargin: 21.7, tier: "budget",     growth: "+34.6%", source: "https://www.newsis.com/view/NISX20250502_0003162668" },
  { rank: 4, name: "이디야",      revenue: 2420,  stores: 2581, opProfit: 97,   opMargin: 4.0,  tier: "mid-budget", growth: "−12.2%", source: "https://www.moneys.co.kr/article/2025041417153330439" },
  { rank: 5, name: "폴바셋",      revenue: 2060,  stores: 212,  opProfit: null, opMargin: null, tier: "premium",    growth: "+7.5%",  source: "https://www.insightkorea.co.kr/news/articleView.html?idxno=240595" },
  { rank: 6, name: "빽다방",      revenue: 1600,  stores: 1712, opProfit: null, opMargin: null, tier: "budget",     growth: "+18%",   source: "https://www.esocialtimes.com/news/articleView.html?idxno=37354" },
  { rank: 7, name: "커피빈",      revenue: 1580,  stores: 230,  opProfit: 15,   opMargin: 0.9,  tier: "premium",    growth: "+2.9%",  source: "https://www.newsspace.kr/news/article.html?no=2572" },
  { rank: 8, name: "할리스",      revenue: 1437,  stores: 570,  opProfit: 90,   opMargin: 6.3,  tier: "mid",        growth: "−",      source: "https://www.newsspace.kr/news/article.html?no=2572" },
  { rank: 9, name: "컴포즈커피",  revenue: 897,   stores: 2649, opProfit: 399,  opMargin: 41.0, tier: "budget",     growth: "+0.9%",  source: "https://www.thescoop.co.kr/news/articleView.html?idxno=302254" },
];

const budgetShare = [
  { name: "메가MGC커피", share: 43.7, color: "bg-amber-500" },
  { name: "컴포즈커피",  share: 26.0, color: "bg-amber-700" },
  { name: "빽다방",      share: 17.0, color: "bg-orange-800" },
  { name: "기타",        share: 13.3, color: "bg-stone-600" },
];

const priceSegments = [
  { tier: "초저가", range: "1,500~2,500원", brands: ["메가MGC커피", "컴포즈커피", "빽다방", "더벤티"],      status: "급성장", statusColor: "bg-green-900 text-green-300",  description: "점포수 급성장, 가맹 수수료 기반의 높은 수익성 모델" },
  { tier: "중저가", range: "3,000~4,000원", brands: ["이디야", "엔제리너스", "탐앤탐스"],                   status: "위기",   statusColor: "bg-red-900 text-red-300",    description: "포지셔닝 불명확. 저가·프리미엄 양쪽에 압박" },
  { tier: "중가",   range: "4,500~5,500원", brands: ["투썸플레이스", "할리스", "파스쿠찌"],                 status: "안정",   statusColor: "bg-blue-900 text-blue-300",  description: "디저트·공간 경험으로 차별화. 꾸준한 성장세" },
  { tier: "프리미엄", range: "5,500~7,000원", brands: ["스타벅스", "커피빈", "폴바셋"],                    status: "강세",   statusColor: "bg-amber-900 text-amber-300", description: "브랜드 충성도·앱 생태계 기반. 매출 격차 압도적" },
  { tier: "스페셜티", range: "7,000원+",      brands: ["블루보틀", "펠트", "독립 카페"],                    status: "고성장", statusColor: "bg-purple-900 text-purple-300", description: "소수 마니아 타깃. 틈새 시장 고성장 전망" },
];

const trends = [
  { icon: "☕", title: "홈카페",    stat: "42%",    statLabel: "가정용 머신 보유율 (2024)", desc: "2020년 35% → 2024년 42% → 2025년 50% 전망. 원두 시장 연 17.4% 성장.",    sourceUrl: "https://blog.opensurvey.co.kr/trendreport/cafe-2024/",       sourceLabel: "오픈서베이 2024 카페 트렌드 리포트" },
  { icon: "🥤", title: "RTD 커피", stat: "1.2조",  statLabel: "시장 규모 (2024)",          desc: "최근 5년 연평균 10% 이상 성장. 프리미엄 RTD 비중 매년 증가.",              sourceUrl: "https://industrymarket.co.kr/gugnae-keopi-sijang/",          sourceLabel: "인더스트리마켓 시장 규모 분석" },
  { icon: "🏪", title: "편의점 커피", stat: "5.5만", statLabel: "편의점 4사 전국 점포",    desc: "CU get커피 연 2억 잔 이상 판매. 커피 카테고리 매출 비중 7.1%.",            sourceUrl: "https://imnews.imbc.com/news/2024/econo/article/6612670_36452.html", sourceLabel: "MBC뉴스 — 커피전문점 10만 개 돌파" },
  { icon: "🌿", title: "스페셜티", stat: "↑↑↑",   statLabel: "2026~2030 고성장 전망",     desc: "품질·경험 지향 소비 증가. 공정무역·친환경 소싱 수요 확대.",                sourceUrl: "https://industrymarket.co.kr/gugnae-keopi-sijang/",          sourceLabel: "인더스트리마켓 — 스페셜티 시장 전망" },
  { icon: "📱", title: "앱·멤버십", stat: "40.5%", statLabel: "스타벅스 선호도 응답",      desc: "스타벅스 앱 생태계가 충성 고객을 고착. 디지털 멤버십이 핵심 경쟁력.",      sourceUrl: "https://www.igaworksblog.com/post/megastarbucks",            sourceLabel: "아이지에이웍스 — 저가 커피 전성시대" },
  { icon: "🏙️", title: "플래그십 카페", stat: "경험 중심", statLabel: "브랜드 아이덴티티 강화", desc: "단순 음료 판매 → 공간·콘텐츠·경험 결합. 대형 플래그십 확대 추세.", sourceUrl: "https://blog.opensurvey.co.kr/trendreport/cafe-2024/",       sourceLabel: "오픈서베이 2024 카페 트렌드 리포트" },
];

const opportunities = [
  { title: "스페셜티·프리미엄 틈새", desc: "저가 대형 체인이 채울 수 없는 경험·품질 영역. SNS 성장 가능.",         sourceUrl: "https://industrymarket.co.kr/gugnae-keopi-sijang/",          sourceLabel: "인더스트리마켓" },
  { title: "홈카페 원두·구독",        desc: "오프라인 외 채널. 드립백·캡슐·구독 박스 모델.",                         sourceUrl: "https://blog.opensurvey.co.kr/trendreport/cafe-2024/",       sourceLabel: "오픈서베이 트렌드 리포트" },
  { title: "RTD 신제품",              desc: "브랜드 있으면 유통 시너지 큰 성장 채널.",                                sourceUrl: "https://industrymarket.co.kr/gugnae-keopi-sijang/",          sourceLabel: "인더스트리마켓" },
  { title: "글로벌 연계",             desc: "컴포즈(필리핀 졸리비), 메가(동남아) 등 해외 확장 레퍼런스.",            sourceUrl: "https://www.thescoop.co.kr/news/articleView.html?idxno=302254", sourceLabel: "더스쿠프 — 컴포즈 해외 진출" },
];

const risks = [
  { title: "시장 포화",       desc: "2025년 1분기 최초 점포 감소. 연간 12,000개 폐업.",           sourceUrl: "https://imnews.imbc.com/news/2024/econo/article/6612670_36452.html", sourceLabel: "MBC뉴스" },
  { title: "초저가 경쟁 심화", desc: "메가·컴포즈 점포수 급증으로 중간 가격대 압박.",              sourceUrl: "https://www.hankookilbo.com/News/Read/A2025050514320001351",         sourceLabel: "한국일보" },
  { title: "원가·인건비 상승", desc: "임차료, 원두 원가, 최저임금 인상 3중 압박.",                  sourceUrl: "https://www.newsis.com/view/NISX20250502_0003162668",                sourceLabel: "뉴시스" },
  { title: "중가 구간 위기",   desc: "이디야·커피빈·엔제리너스 모두 외형 축소 중.",                 sourceUrl: "https://www.moneys.co.kr/article/2025041417153330439",               sourceLabel: "머니S" },
];

/** 출처 목록 (푸터) */
const sources = [
  { label: "세계일보",         url: "https://www.segye.com/newsView/20250211515770",                                   desc: "스타벅스 코리아 2024 매출 3조 돌파" },
  { label: "한국일보",         url: "https://www.hankookilbo.com/News/Read/A2025050514320001351",                       desc: "메가커피 영업이익, 투썸 제쳤다" },
  { label: "뉴시스",           url: "https://www.newsis.com/view/NISX20250502_0003162668",                             desc: "메가커피 약진에 카페 업계 지각변동" },
  { label: "데일팝",           url: "https://www.dailypop.kr/news/articleView.html?idxno=86365",                       desc: "투썸플레이스 2024 매출 5,200억" },
  { label: "머니S",            url: "https://www.moneys.co.kr/article/2025041417153330439",                            desc: "이디야커피 지난해 영업익 97억" },
  { label: "더스쿠프",         url: "https://www.thescoop.co.kr/news/articleView.html?idxno=302254",                   desc: "컴포즈커피 영업이익률 41.2%" },
  { label: "인사이트코리아",   url: "https://www.insightkorea.co.kr/news/articleView.html?idxno=240595",               desc: "폴바셋 프리미엄 전략" },
  { label: "에스소셜타임스",   url: "https://www.esocialtimes.com/news/articleView.html?idxno=37354",                  desc: "빽다방·더본코리아 실적" },
  { label: "뉴스스페이스",     url: "https://www.newsspace.kr/news/article.html?no=2572",                             desc: "韓 커피 브랜드 TOP10 매출·매장수" },
  { label: "MBC뉴스",          url: "https://imnews.imbc.com/news/2024/econo/article/6612670_36452.html",              desc: "커피전문점 10만 개 돌파" },
  { label: "정책브리핑",       url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156683272",              desc: "가맹사업 현황 통계 (공정위)" },
  { label: "아이지에이웍스",   url: "https://www.igaworksblog.com/post/megastarbucks",                                 desc: "저가 커피 전성시대" },
  { label: "인더스트리마켓",   url: "https://industrymarket.co.kr/gugnae-keopi-sijang/",                               desc: "국내 커피 시장 2032년 36조 전망" },
  { label: "오픈서베이",       url: "https://blog.opensurvey.co.kr/trendreport/cafe-2024/",                            desc: "2024 카페 트렌드 리포트" },
];

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useInView(threshold = 0.18) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

function useCounter(target: number, active: boolean, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const steps = duration / 16;
    const increment = target / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setValue(target);
        clearInterval(timer);
      } else {
        setValue(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [active, target, duration]);
  return value;
}

// ─── Link helpers ─────────────────────────────────────────────────────────────

/** 브랜드명 → 공식 홈페이지 링크 */
function BrandLink({ name, className = "" }: { name: string; className?: string }) {
  const url = BRAND_URLS[name];
  if (!url) return <span className={className}>{name}</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-0.5 underline-offset-2 hover:underline hover:text-primary transition-colors duration-150 ${className}`}
      title={`${name} 공식 홈페이지`}
    >
      {name}
      <svg className="w-2.5 h-2.5 opacity-50 shrink-0" viewBox="0 0 12 12" fill="none">
        <path d="M3.5 3H9m0 0v5.5M9 3L3 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </a>
  );
}

/** 출처 아이콘 링크 (작은 배지 형태) */
function SourceBadge({ url, label }: { url: string; label: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-card/60 px-2 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary transition-all duration-150"
      title={label}
    >
      <svg className="w-2.5 h-2.5 shrink-0" viewBox="0 0 12 12" fill="none">
        <path d="M3.5 3H9m0 0v5.5M9 3L3 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      {label}
    </a>
  );
}

// ─── Reveal wrapper ───────────────────────────────────────────────────────────

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? "visible" : ""} ${className}`}
      style={{ transitionDelay: inView ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

function StaggerGrid({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} className={`stagger ${inView ? "visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

// ─── Animated counter stat card ───────────────────────────────────────────────

function AnimatedStatCard({
  rawValue, suffix, label, sub, active,
}: {
  rawValue: number; suffix: string; label: string; sub?: string; active: boolean;
}) {
  const count = useCounter(rawValue, active, 1400);
  const formatted = rawValue >= 10000
    ? (count / 10000).toFixed(1)
    : count.toLocaleString();

  return (
    <Card className="card-glow border-0 bg-card/80 backdrop-blur-sm overflow-hidden group">
      <CardContent className="pt-6 pb-5">
        <div className={`text-3xl font-bold text-gradient-gold ${active ? "counter-pop" : "opacity-0"}`}>
          {formatted}{suffix}
        </div>
        <div className="mt-1 text-sm font-medium text-foreground">{label}</div>
        {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
      </CardContent>
      {/* shimmer line at bottom */}
      <div className="h-0.5 w-0 group-hover:w-full bg-primary/50 transition-all duration-500" />
    </Card>
  );
}

// ─── Animated bar ─────────────────────────────────────────────────────────────

function AnimatedBar({
  pct, delay = 0, active,
}: { pct: number; delay?: number; active: boolean }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setWidth(pct), delay);
    return () => clearTimeout(t);
  }, [active, pct, delay]);
  return (
    <div
      className="absolute inset-y-0 left-0 gradient-gold rounded-md opacity-90"
      style={{
        width: `${width}%`,
        transition: "width 1.1s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    />
  );
}

// ─── Animated progress bar ────────────────────────────────────────────────────

function AnimatedProgress({
  value, color, active, delay = 0,
}: { value: number; color: string; active: boolean; delay?: number }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setWidth(value), delay);
    return () => clearTimeout(t);
  }, [active, value, delay]);
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-card">
      <div
        className={`h-full rounded-full ${color}`}
        style={{
          width: `${width}%`,
          transition: "width 1.0s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />
    </div>
  );
}

// ─── Navbar with scroll progress & active section ────────────────────────────

function Navbar() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = ["market", "brands", "share", "trends", "insights"];

    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);

      let current = "";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && scrollTop >= el.offsetTop - 120) current = id;
      }
      setActive(current);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div id="nav-progress" style={{ width: `${progress}%` }} />
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">☕</span>
            <span className="font-semibold text-foreground">Korea Coffee Market</span>
            <Badge variant="outline" className="ml-2 border-primary/40 text-primary text-xs">
              2025
            </Badge>
          </div>
          <div className="hidden gap-6 text-sm md:flex">
            {[
              ["시장 규모", "market"],
              ["브랜드 분석", "brands"],
              ["점유율", "share"],
              ["트렌드", "trends"],
              ["인사이트", "insights"],
            ].map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                className={`transition-colors duration-200 ${
                  active === id ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}

// ─── Coffee Bean SVG ──────────────────────────────────────────────────────────

function CoffeeBeanSVG({
  size = 24,
  opacity = 1,
  color = "oklch(0.72 0.15 60)",
  rotation = 0,
}: {
  size?: number;
  opacity?: number;
  color?: string;
  rotation?: number;
}) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.55)}
      viewBox="0 0 20 31"
      fill="none"
      style={{ opacity, transform: `rotate(${rotation}deg)`, display: "block" }}
    >
      <ellipse cx="10" cy="15.5" rx="9.5" ry="14.5" fill={color} />
      <path
        d="M10 2.5 C7 8 7 23 10 28.5"
        stroke="oklch(0.08 0.02 40)"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// ─── Hero Cup Illustration ────────────────────────────────────────────────────

function HeroCupIllustration() {
  return (
    <div className="relative">
      {/* Steam wisps above the cup */}
      <div className="absolute left-[22%] -top-9 steam-wisp" style={{ animationDuration: "3.2s", animationDelay: "0s" }}>
        <svg width="14" height="40" viewBox="0 0 14 40" fill="none">
          <path d="M7 38 Q3 30 7 22 Q11 14 7 6 Q4 0 6 -2" stroke="oklch(0.85 0.10 70)" strokeWidth="2.5" strokeLinecap="round" fill="none" strokeOpacity="0.7" />
        </svg>
      </div>
      <div className="absolute left-[45%] -top-11 steam-wisp" style={{ animationDuration: "3.8s", animationDelay: "0.9s" }}>
        <svg width="16" height="46" viewBox="0 0 16 46" fill="none">
          <path d="M8 44 Q4 34 8 24 Q12 14 8 4 Q5 -2 7 -4" stroke="oklch(0.85 0.10 70)" strokeWidth="3" strokeLinecap="round" fill="none" strokeOpacity="0.75" />
        </svg>
      </div>
      <div className="absolute left-[66%] -top-8 steam-wisp" style={{ animationDuration: "2.9s", animationDelay: "1.6s" }}>
        <svg width="13" height="36" viewBox="0 0 13 36" fill="none">
          <path d="M6 34 Q10 26 6 18 Q2 10 6 2 Q8 -2 7 -4" stroke="oklch(0.85 0.10 70)" strokeWidth="2" strokeLinecap="round" fill="none" strokeOpacity="0.55" />
        </svg>
      </div>

      {/* Main cup SVG */}
      <svg
        width="320"
        height="360"
        viewBox="0 0 340 375"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cup-body-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.22 0.05 45)" />
            <stop offset="100%" stopColor="oklch(0.13 0.03 43)" />
          </linearGradient>
          <linearGradient id="bar-grad-1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.82 0.15 70)" />
            <stop offset="100%" stopColor="oklch(0.65 0.14 58)" />
          </linearGradient>
          <linearGradient id="bar-grad-2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.72 0.14 62)" />
            <stop offset="100%" stopColor="oklch(0.58 0.12 54)" />
          </linearGradient>
          <filter id="bar-glow" x="-20%" y="-10%" width="140%" height="120%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="cup-shadow" x="-5%" y="-5%" width="115%" height="115%">
            <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="oklch(0.72 0.15 60)" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Saucer */}
        <ellipse cx="170" cy="352" rx="178" ry="22"
          fill="oklch(0.17 0.038 44)"
          stroke="oklch(0.72 0.15 60)" strokeWidth="1.5" strokeOpacity="0.45" />
        <ellipse cx="170" cy="348" rx="155" ry="10"
          fill="oklch(0.20 0.04 45)" fillOpacity="0.6" />

        {/* Cup body */}
        <path d="M28 68 L68 318 Q170 336 272 318 L312 68 Q170 50 28 68 Z"
          fill="url(#cup-body-grad)"
          stroke="oklch(0.72 0.15 60)" strokeWidth="2" strokeOpacity="0.6"
          filter="url(#cup-shadow)" />

        {/* Inner cup wall */}
        <path d="M45 80 L78 308 Q170 322 262 308 L295 80 Q170 65 45 80 Z"
          fill="oklch(0.18 0.04 44)" />

        {/* Bar chart — 5 top brands */}
        {/* Starbucks: 3.1조 — tallest */}
        <rect x="83"  y="140" width="30" height="175" rx="4"
          fill="url(#bar-grad-1)" fillOpacity="0.92" filter="url(#bar-glow)" />
        {/* Twosome: 5201억 */}
        <rect x="124" y="223" width="30" height="92" rx="4"
          fill="url(#bar-grad-2)" fillOpacity="0.82" />
        {/* Mega: 4959억 */}
        <rect x="165" y="227" width="30" height="88" rx="4"
          fill="oklch(0.60 0.13 57)" fillOpacity="0.80" />
        {/* Ediya: 2420억 */}
        <rect x="206" y="265" width="30" height="50" rx="4"
          fill="oklch(0.52 0.11 53)" fillOpacity="0.75" />
        {/* Compose: 897억 */}
        <rect x="247" y="289" width="30" height="26" rx="4"
          fill="oklch(0.44 0.09 49)" fillOpacity="0.70" />

        {/* Bar value labels */}
        <text x="98"  y="134" fontSize="9" fontWeight="bold"
          fill="oklch(0.92 0.13 72)" textAnchor="middle" fontFamily="sans-serif" fillOpacity="0.95">3.1조</text>
        <text x="139" y="217" fontSize="8"
          fill="oklch(0.85 0.10 68)" textAnchor="middle" fontFamily="sans-serif" fillOpacity="0.85">5천억</text>
        <text x="180" y="221" fontSize="8"
          fill="oklch(0.85 0.10 68)" textAnchor="middle" fontFamily="sans-serif" fillOpacity="0.80">4.9천억</text>
        <text x="221" y="259" fontSize="7.5"
          fill="oklch(0.78 0.08 64)" textAnchor="middle" fontFamily="sans-serif" fillOpacity="0.75">2.4천억</text>
        <text x="262" y="283" fontSize="7.5"
          fill="oklch(0.75 0.08 62)" textAnchor="middle" fontFamily="sans-serif" fillOpacity="0.70">897억</text>

        {/* Coffee surface */}
        <ellipse cx="170" cy="72" rx="142" ry="18"
          fill="oklch(0.23 0.07 48)" fillOpacity="0.90"
          stroke="oklch(0.62 0.13 56)" strokeWidth="1.5" strokeOpacity="0.70" />
        <ellipse cx="152" cy="70" rx="52" ry="6"
          fill="oklch(0.55 0.12 58)" fillOpacity="0.18" />

        {/* Cup handle */}
        <path d="M312 118 Q385 118 385 178 Q385 242 312 242"
          stroke="oklch(0.72 0.15 60)" strokeWidth="15"
          fill="none" strokeLinecap="round" strokeOpacity="0.68" />
        <path d="M312 130 Q373 130 373 178 Q373 230 312 230"
          stroke="oklch(0.50 0.10 52)" strokeWidth="5"
          fill="none" strokeLinecap="round" strokeOpacity="0.35" />

        {/* Brand labels at saucer */}
        <text x="98"  y="344" fontSize="7.5" fill="oklch(0.68 0.10 60)" textAnchor="middle" fontFamily="sans-serif">스타벅스</text>
        <text x="139" y="344" fontSize="7.5" fill="oklch(0.62 0.08 57)" textAnchor="middle" fontFamily="sans-serif">투썸</text>
        <text x="180" y="344" fontSize="7.5" fill="oklch(0.62 0.08 57)" textAnchor="middle" fontFamily="sans-serif">메가</text>
        <text x="221" y="344" fontSize="7.5" fill="oklch(0.58 0.07 54)" textAnchor="middle" fontFamily="sans-serif">이디야</text>
        <text x="262" y="344" fontSize="7.5" fill="oklch(0.58 0.07 54)" textAnchor="middle" fontFamily="sans-serif">컴포즈</text>

        {/* Decorative coffee beans on saucer */}
        <ellipse cx="50"  cy="355" rx="9" ry="13" fill="oklch(0.50 0.11 52)" fillOpacity="0.55"
          transform="rotate(-30 50 355)" />
        <path d="M44 342 Q46 355 44 368" stroke="oklch(0.20 0.05 42)" strokeWidth="1.2" fill="none" strokeOpacity="0.5"
          transform="rotate(-30 50 355)" />
        <ellipse cx="290" cy="357" rx="8" ry="12" fill="oklch(0.50 0.11 52)" fillOpacity="0.50"
          transform="rotate(25 290 357)" />
        <path d="M285 346 Q287 357 285 368" stroke="oklch(0.20 0.05 42)" strokeWidth="1.2" fill="none" strokeOpacity="0.45"
          transform="rotate(25 290 357)" />
      </svg>
    </div>
  );
}

// ─── Ambient Coffee Background ────────────────────────────────────────────────

function AmbientCoffeeBg() {
  const beans: { left: string; top: string; size: number; rot: number; opacity: number; dur: number; delay: number }[] = [
    { left:  "3%", top: "10%", size: 20, rot:  25, opacity: 0.07, dur: 30, delay:   0 },
    { left: "11%", top: "58%", size: 15, rot: -40, opacity: 0.05, dur: 34, delay:  -8 },
    { left: "91%", top: "18%", size: 22, rot:  62, opacity: 0.06, dur: 26, delay:  -5 },
    { left: "94%", top: "67%", size: 16, rot: -15, opacity: 0.05, dur: 32, delay: -13 },
    { left:  "6%", top: "82%", size: 19, rot:  80, opacity: 0.06, dur: 28, delay:  -4 },
    { left: "88%", top: "42%", size: 13, rot: 135, opacity: 0.04, dur: 37, delay: -19 },
    { left: "48%", top:  "3%", size: 17, rot: -58, opacity: 0.04, dur: 31, delay:  -7 },
    { left: "76%", top: "87%", size: 21, rot:  45, opacity: 0.06, dur: 29, delay: -15 },
    { left: "24%", top: "94%", size: 14, rot: -20, opacity: 0.05, dur: 35, delay: -23 },
    { left: "62%", top: "14%", size: 18, rot: 100, opacity: 0.05, dur: 33, delay: -11 },
    { left: "18%", top: "35%", size: 12, rot: -70, opacity: 0.04, dur: 40, delay: -17 },
    { left: "82%", top: "75%", size: 16, rot:  50, opacity: 0.05, dur: 27, delay:  -9 },
  ];

  const rings: { left: string; top: string; size: number; opacity: number; dur: number; delay: number }[] = [
    { left:  "8%", top: "22%", size: 130, opacity: 0.040, dur: 15, delay:   0 },
    { left: "80%", top: "12%", size:  95, opacity: 0.035, dur: 19, delay:  -6 },
    { left: "52%", top: "72%", size: 170, opacity: 0.030, dur: 23, delay: -11 },
    { left: "18%", top: "78%", size: 105, opacity: 0.038, dur: 17, delay:  -8 },
    { left: "87%", top: "52%", size:  82, opacity: 0.033, dur: 21, delay: -14 },
    { left: "38%", top: "45%", size: 145, opacity: 0.025, dur: 27, delay: -20 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {rings.map((r, i) => (
        <div
          key={`ring-${i}`}
          className="coffee-ring absolute rounded-full border"
          style={{
            left: r.left,
            top: r.top,
            width: r.size,
            height: r.size,
            marginLeft: -(r.size / 2),
            marginTop: -(r.size / 2),
            borderColor: "oklch(0.72 0.15 60 / 55%)",
            opacity: r.opacity,
            animationDuration: `${r.dur}s`,
            animationDelay: `${r.delay}s`,
          }}
        />
      ))}
      {beans.map((b, i) => (
        <div
          key={`amb-bean-${i}`}
          className="coffee-bean-ambient absolute"
          style={{
            left: b.left,
            top: b.top,
            animationDuration: `${b.dur}s`,
            animationDelay: `${b.delay}s`,
          }}
        >
          <CoffeeBeanSVG size={b.size} opacity={b.opacity} rotation={b.rot} />
        </div>
      ))}
    </div>
  );
}

// ─── Hero particles ───────────────────────────────────────────────────────────

function HeroParticles() {
  const particles = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    left: `${8 + (i * 7) % 86}%`,
    bottom: `${5 + (i * 11) % 30}%`,
    size: 4 + (i % 4) * 2,
    duration: 5 + (i % 5) * 1.4,
    delay: (i * 0.7) % 4,
    opacity: 0.12 + (i % 3) * 0.07,
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            bottom: p.bottom,
            width: p.size,
            height: p.size,
            background: `oklch(0.72 0.15 60 / ${p.opacity})`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

// ─── TierBadge ────────────────────────────────────────────────────────────────

function TierBadge({ tier }: { tier: string }) {
  const styles: Record<string, string> = {
    premium: "bg-amber-900/60 text-amber-300 border-amber-700",
    mid: "bg-blue-900/60 text-blue-300 border-blue-700",
    "mid-budget": "bg-orange-900/60 text-orange-300 border-orange-700",
    budget: "bg-green-900/60 text-green-300 border-green-700",
  };
  const labels: Record<string, string> = {
    premium: "프리미엄", mid: "중가", "mid-budget": "중저가", budget: "저가",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${styles[tier] ?? ""}`}>
      {labels[tier] ?? tier}
    </span>
  );
}

// ─── SectionHeader ────────────────────────────────────────────────────────────

function SectionHeader({ badge, title, desc }: { badge: string; title: string; desc: string }) {
  return (
    <Reveal>
      <div className="max-w-2xl">
        <Badge variant="outline" className="border-primary/40 text-primary text-xs mb-3">
          {badge}
        </Badge>
        <h2 className="text-3xl font-bold text-foreground">{title}</h2>
        <p className="mt-3 text-muted-foreground">{desc}</p>
      </div>
    </Reveal>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CoffeeMarketPage() {
  const maxRevenue = brands[0].revenue;

  // Hero stat counter
  const [heroRef, heroInView] = useInView(0.3);

  // Bar chart
  const [barRef, barInView] = useInView(0.15);

  // Market share bars
  const [shareRef, shareInView] = useInView(0.2);

  // Market size progress
  const [mktRef, mktInView] = useInView(0.2);

  return (
    <div className="relative min-h-screen bg-background">
      {/* Passive ambient coffee background — fixed, site-wide */}
      <AmbientCoffeeBg />

      <Navbar />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden px-6 py-20 md:py-28">
        {/* Radial gradient */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_65%_40%,oklch(0.72_0.15_60_/_12%),transparent)]" />
        {/* Secondary glow behind illustration */}
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(ellipse_60%_80%_at_80%_50%,oklch(0.72_0.15_60_/_8%),transparent)]" />
        <HeroParticles />

        <div ref={heroRef} className="relative mx-auto max-w-7xl z-10">
          {/* Split: left text | right illustration */}
          <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:gap-12 xl:gap-20">

            {/* ── Left: Text ── */}
            <div className="flex-1 text-center lg:text-left">
              <Reveal>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary">
                  <span>📊</span> 2025년 국내 커피 시장 종합 분석 보고서
                </div>
              </Reveal>
              <Reveal delay={80}>
                <h1 className="mt-4 text-5xl font-bold leading-tight tracking-tight text-foreground md:text-6xl">
                  국내 커피 시장,<br />
                  <span className="text-gradient-gold">17조 원</span>의 기회
                </h1>
              </Reveal>
              <Reveal delay={160}>
                <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground lg:mx-0">
                  스타벅스 3조 돌파, 저가커피 점유율 전쟁, 홈카페 급성장 —
                  2025년 커피 사업 진출을 위한 데이터 기반 시장 인사이트
                </p>
              </Reveal>

              {/* Key highlights (desktop) */}
              <Reveal delay={240} className="hidden lg:block">
                <div className="mt-8 flex flex-wrap gap-3">
                  {[
                    { icon: "📈", text: "9.7% CAGR (2032년까지)" },
                    { icon: "🏪", text: "전국 9.5만 개 카페" },
                    { icon: "☕", text: "연 367잔 1인 소비" },
                  ].map((item) => (
                    <div
                      key={item.text}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-card/60 px-3 py-1.5 text-sm text-muted-foreground backdrop-blur-sm"
                    >
                      <span>{item.icon}</span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* ── Right: Cup Illustration ── */}
            <Reveal delay={100} className="flex-shrink-0">
              <div className="hero-illustration-float">
                <HeroCupIllustration />
              </div>
            </Reveal>
          </div>

          {/* ── Bottom: Stats grid ── */}
          <StaggerGrid className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            <AnimatedStatCard rawValue={17} suffix="조+" label="전체 시장 규모" sub="2023년 기준" active={heroInView} />
            <AnimatedStatCard rawValue={9.7} suffix="%" label="연평균 성장률" sub="2024~2032 CAGR" active={heroInView} />
            <AnimatedStatCard rawValue={95337} suffix="" label="전국 커피전문점" sub="2025년 1분기" active={heroInView} />
            <AnimatedStatCard rawValue={367} suffix="잔" label="1인당 연간 소비" sub="세계 평균의 2.8배" active={heroInView} />
          </StaggerGrid>
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl opacity-20" />

      {/* ── Market Size ── */}
      <section id="market" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            badge="시장 규모"
            title="꾸준한 성장, 그러나 포화 신호"
            desc="커피전문점 기준 8.7조, 전체 커피 시장 17~18조 원 규모. 2032년까지 36조 전망이지만 2025년 최초 점포 감소 전환."
          />

          <div ref={mktRef}>
            <StaggerGrid className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                { year: "2018", value: "5.6조", note: "커피·차 전문점 기준", pct: 32 },
                { year: "2023", value: "8.7조", note: "+55.8% (5년간)", pct: 50 },
                { year: "2032", value: "36조", note: "전망치 (9.7% CAGR)", pct: 100 },
              ].map((item) => (
                <Card key={item.year} className="border-border/50 bg-card/60 card-glow-hover transition-all duration-300 overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="text-sm text-muted-foreground">{item.year}년</div>
                    <CardTitle className="text-3xl text-gradient-gold">{item.value}</CardTitle>
                    <div className="text-sm text-muted-foreground">{item.note}</div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-card">
                      <div
                        className="h-full rounded-full gradient-gold"
                        style={{
                          width: mktInView ? `${item.pct}%` : "0%",
                          transition: "width 1.2s cubic-bezier(0.4, 0, 0.2, 1) 0.3s",
                        }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </StaggerGrid>
          </div>

          <StaggerGrid className="mt-6 grid gap-4 md:grid-cols-2">
            <Card className="border-green-800/40 bg-green-900/10 card-glow-hover transition-all duration-300">
              <CardContent className="pt-5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-2xl">📈</span>
                  <div>
                    <div className="font-semibold text-green-300">성장 요인</div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      한국인 1인당 연 367잔 소비 (세계 평균의 2.8배). 저가 커피 확산으로 소비 저변 확대.
                      홈카페·RTD 등 신규 채널 고성장.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-red-800/40 bg-red-900/10 card-glow-hover transition-all duration-300">
              <CardContent className="pt-5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-2xl">⚠️</span>
                  <div>
                    <div className="font-semibold text-red-300">포화 신호</div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      2025년 1분기 전국 커피전문점 수 9만 5,337개 — 통계 집계 이래 최초 감소.
                      2023년 폐업 카페 약 12,000개. 구조 조정 국면 진입.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </StaggerGrid>
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl opacity-20" />

      {/* ── Brand Ranking ── */}
      <section id="brands" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            badge="브랜드 분석"
            title="브랜드별 매출 & 점포수 비교 (2024)"
            desc="매출 기준 스타벅스가 압도적 1위. 저가 브랜드는 점포수와 영업이익률로 차별화."
          />

          {/* Animated bar chart */}
          <Reveal>
            <div ref={barRef} className="mt-10 space-y-3">
              {brands.map((b, i) => (
                <div key={b.name} className="flex items-center gap-4 group">
                  <div className="w-20 text-right text-sm font-medium text-foreground transition-colors group-hover:text-primary">
                    <BrandLink name={b.name} />
                  </div>
                  <div className="flex-1">
                    <div className="relative h-9 overflow-hidden rounded-md bg-card/60">
                      <AnimatedBar
                        pct={(b.revenue / maxRevenue) * 100}
                        delay={i * 80}
                        active={barInView}
                      />
                      <div className="absolute inset-y-0 left-3 flex items-center gap-2 text-sm">
                        <span className="font-semibold text-background/90 mix-blend-overlay drop-shadow">
                          {b.revenue >= 10000
                            ? `${(b.revenue / 10000).toFixed(1)}조`
                            : `${b.revenue.toLocaleString()}억`}
                        </span>
                      </div>
                      <div className="absolute inset-y-0 right-3 flex items-center gap-2">
                        <TierBadge tier={b.tier} />
                        <span className={`text-xs ${b.growth.startsWith("−") ? "text-red-400" : "text-green-400"}`}>
                          {b.growth}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Detail table */}
          <Reveal delay={100}>
            <div className="mt-8 overflow-hidden rounded-xl border border-border/50">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 bg-card/80 hover:bg-card/80">
                    <TableHead className="text-muted-foreground">순위</TableHead>
                    <TableHead className="text-muted-foreground">브랜드</TableHead>
                    <TableHead className="text-right text-muted-foreground">매출액</TableHead>
                    <TableHead className="text-right text-muted-foreground">점포수</TableHead>
                    <TableHead className="text-right text-muted-foreground">영업이익</TableHead>
                    <TableHead className="text-right text-muted-foreground">영업이익률</TableHead>
                    <TableHead className="text-center text-muted-foreground">가격대</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {brands.map((b) => (
                    <TableRow
                      key={b.name}
                      className="border-border/30 hover:bg-primary/5 transition-colors duration-150 cursor-default"
                    >
                      <TableCell className="text-muted-foreground font-mono">{b.rank}</TableCell>
                      <TableCell className="font-semibold text-foreground">
                        <BrandLink name={b.name} className="font-semibold" />
                      </TableCell>
                      <TableCell className="text-right font-mono text-primary">
                        <a
                          href={b.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline underline-offset-2 hover:opacity-80 transition-opacity"
                          title="출처 기사 보기"
                        >
                          {b.revenue >= 10000 ? `${(b.revenue / 10000).toFixed(2)}조` : `${b.revenue.toLocaleString()}억`}
                        </a>
                      </TableCell>
                      <TableCell className="text-right font-mono text-foreground">
                        {b.stores.toLocaleString()}개
                      </TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">
                        {b.opProfit ? `${b.opProfit.toLocaleString()}억` : "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {b.opMargin !== null ? (
                          <span className={b.opMargin >= 20 ? "text-green-400" : b.opMargin < 2 ? "text-red-400" : "text-foreground"}>
                            {b.opMargin}%
                          </span>
                        ) : "—"}
                      </TableCell>
                      <TableCell className="text-center">
                        <TierBadge tier={b.tier} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              * 매출액은 가맹본부(본사) 기준. 가맹점 총 매출 합산과 상이. 출처: 각사 공시, 언론 보도 (2024~2025)
            </p>
          </Reveal>
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl opacity-20" />

      {/* ── Market Share ── */}
      <section id="share" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            badge="시장 점유율"
            title="저가커피 시장의 3강 구도"
            desc="2024년 9월 결제금액 기준. 메가MGC커피가 43.7%로 압도적 1위."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Reveal>
              <div ref={shareRef} className="space-y-4">
                {budgetShare.map((item, i) => (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <BrandLink name={item.name} className="font-medium text-foreground" />
                      <span className="font-mono font-bold text-primary">{item.share}%</span>
                    </div>
                    <AnimatedProgress
                      value={item.share}
                      color={item.color}
                      active={shareInView}
                      delay={i * 150}
                    />
                  </div>
                ))}
                <div className="pt-2 flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-muted-foreground">저가커피 시장 내 점유율 · 결제금액 기준 (2024.09)</span>
                  <SourceBadge url="https://www.igaworksblog.com/post/megastarbucks" label="아이지에이웍스" />
                </div>
              </div>
            </Reveal>

            <StaggerGrid className="space-y-3">
              <Card className="border-amber-800/40 bg-amber-900/10 card-glow-hover transition-all duration-300">
                <CardContent className="pt-5">
                  <div className="text-sm font-semibold text-amber-300 mb-1">메가MGC커피 약진</div>
                  <p className="text-sm text-muted-foreground">
                    2024년 영업이익 <span className="text-foreground font-semibold">1,076억</span> (+247% YoY).
                    점포수 3,500개로 업계 최다. 저가 시장의 절대 강자로 부상.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-border/50 bg-card/60 card-glow-hover transition-all duration-300">
                <CardContent className="pt-5">
                  <div className="text-sm font-semibold text-foreground mb-1">컴포즈커피 수익성 돋보여</div>
                  <p className="text-sm text-muted-foreground">
                    매출 897억이지만 영업이익률 <span className="text-green-400 font-semibold">41%</span> —
                    가맹 수수료·원재료 공급 기반 구조로 업계 최고 수익성 달성.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-border/50 bg-card/60 card-glow-hover transition-all duration-300">
                <CardContent className="pt-5">
                  <div className="text-sm font-semibold text-foreground mb-1">스타벅스 전체 시장 독주</div>
                  <p className="text-sm text-muted-foreground">
                    매출 3조 1,001억으로 2~9위 합산의 약 1.7배.
                    브랜드 선호도 40.5%, 2위 메가커피의 2배 수준.
                  </p>
                </CardContent>
              </Card>
            </StaggerGrid>
          </div>
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl opacity-20" />

      {/* ── Price Segments ── */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            badge="가격대 세분화"
            title="시장 양극화 — 어디에 포지셔닝할 것인가"
            desc="초저가와 프리미엄이 성장하는 반면, 중저가 구간은 가장 위험한 '진흙탕'이 되고 있다."
          />
          <StaggerGrid className="mt-10 grid gap-4 md:grid-cols-5">
            {priceSegments.map((seg) => (
              <Card key={seg.tier} className="border-border/50 bg-card/60 flex flex-col card-glow-hover transition-all duration-300 cursor-default">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base text-foreground">{seg.tier}</CardTitle>
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${seg.statusColor}`}>
                      {seg.status}
                    </span>
                  </div>
                  <div className="text-sm font-mono text-primary">{seg.range}</div>
                </CardHeader>
                <CardContent className="flex-1 space-y-3">
                  <div className="flex flex-wrap gap-1">
                    {seg.brands.map((b) => (
                      BRAND_URLS[b] ? (
                        <a
                          key={b}
                          href={BRAND_URLS[b]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 rounded-md border border-border/60 bg-secondary/60 px-2 py-0.5 text-xs text-secondary-foreground hover:border-primary/50 hover:text-primary transition-all duration-150"
                        >
                          {b}
                          <svg className="w-2 h-2 opacity-50" viewBox="0 0 12 12" fill="none">
                            <path d="M3.5 3H9m0 0v5.5M9 3L3 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </a>
                      ) : (
                        <Badge key={b} variant="secondary" className="text-xs bg-secondary/60">{b}</Badge>
                      )
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{seg.description}</p>
                </CardContent>
              </Card>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl opacity-20" />

      {/* ── Trends ── */}
      <section id="trends" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            badge="소비 트렌드"
            title="2024~2025년 주요 트렌드"
            desc="오프라인 카페 경쟁이 심화되는 동안, 홈카페·RTD·스페셜티 등 새로운 채널이 빠르게 성장 중."
          />
          <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trends.map((t) => (
              <Card
                key={t.title}
                className="border-border/50 bg-card/60 card-glow-hover transition-all duration-300 cursor-default group"
              >
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-2xl transition-transform duration-300 group-hover:scale-110">
                      {t.icon}
                    </div>
                    <div className="flex-1">
                      <span className="font-semibold text-foreground">{t.title}</span>
                      <div className="mt-1 text-xl font-bold text-primary">{t.stat}</div>
                      <div className="text-xs text-muted-foreground">{t.statLabel}</div>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t.desc}</p>
                      <SourceBadge url={t.sourceUrl} label={t.sourceLabel} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl opacity-20" />

      {/* ── Insights ── */}
      <section id="insights" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            badge="사업 인사이트"
            title="기회와 리스크"
            desc="커피 시장 진출 시 고려해야 할 핵심 기회 요인과 리스크 요인."
          />

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <div>
              <Reveal>
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-green-500" />
                  <h3 className="font-semibold text-green-300">기회 요인</h3>
                </div>
              </Reveal>
              <StaggerGrid className="space-y-3">
                {opportunities.map((item) => (
                  <Card key={item.title} className="border-green-800/30 bg-green-900/10 card-glow-hover transition-all duration-300">
                    <CardContent className="pt-4 pb-4">
                      <div className="font-medium text-green-200 text-sm">{item.title}</div>
                      <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                      <div className="mt-2">
                        <SourceBadge url={item.sourceUrl} label={item.sourceLabel} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </StaggerGrid>
            </div>

            <div>
              <Reveal>
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-red-500" />
                  <h3 className="font-semibold text-red-300">리스크 요인</h3>
                </div>
              </Reveal>
              <StaggerGrid className="space-y-3">
                {risks.map((item) => (
                  <Card key={item.title} className="border-red-800/30 bg-red-900/10 card-glow-hover transition-all duration-300">
                    <CardContent className="pt-4 pb-4">
                      <div className="font-medium text-red-200 text-sm">{item.title}</div>
                      <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                      <div className="mt-2">
                        <SourceBadge url={item.sourceUrl} label={item.sourceLabel} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </StaggerGrid>
            </div>
          </div>

          {/* Strategy summary */}
          <Reveal delay={100}>
            <Card className="mt-8 border-primary/30 bg-primary/5 card-glow">
              <CardHeader>
                <CardTitle className="text-lg text-primary">포지셔닝 전략 요약</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3 text-sm">
                  {[
                    { dot: "bg-red-500", label: "초저가 진입 — 비권장", color: "text-red-300", desc: "메가·컴포즈가 압도적. 신규 진입 차별화 어려움. 특정 지역 밀착형 소규모만 가능." },
                    { dot: "bg-orange-500", label: "중저가 — 위험", color: "text-orange-300", desc: "현재 가장 위험한 구간. 이디야·엔제리너스 등 기존 브랜드도 고전 중. 신규 진입 비권장." },
                    { dot: "bg-green-500", label: "스페셜티 독립 카페 — 권장", color: "text-green-300", desc: "진입장벽 낮고 SNS 성장 가능. 성공 시 프랜차이즈화 또는 RTD·원두 브랜드로 확장." },
                  ].map((s) => (
                    <div key={s.label} className="space-y-1.5 group cursor-default">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${s.dot} transition-transform group-hover:scale-150 duration-200`} />
                        <span className={`font-medium ${s.color}`}>{s.label}</span>
                      </div>
                      <p className="text-muted-foreground pl-4">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="section-divider px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-2 text-foreground font-semibold">
                <span>☕</span> Korea Coffee Market Insights
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                작성 기준: 2026년 3월 · 2023~2025년 데이터
              </p>
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">주요 출처</p>
              <div className="flex flex-wrap gap-2">
                {sources.map((src) => (
                  <a
                    key={src.label}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={src.desc}
                    className="inline-flex items-center gap-1 rounded-full border border-border/50 bg-card/60 px-3 py-1 text-xs text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all duration-150"
                  >
                    <svg className="w-2.5 h-2.5 shrink-0 opacity-60" viewBox="0 0 12 12" fill="none">
                      <path d="M3.5 3H9m0 0v5.5M9 3L3 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {src.label}
                  </a>
                ))}
              </div>
              <p className="mt-3 text-xs opacity-50">
                본 자료는 공개된 언론 보도 및 업계 리포트 기반. 투자·사업 결정 시 추가 검증 권장.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
