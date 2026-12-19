import { useState, useEffect, useRef, createContext, useContext, useId } from "react";
import { createPortal } from "react-dom";
import emailjs from "@emailjs/browser";
import { motion, AnimatePresence } from "framer-motion";
import { TabBar } from "glisse";
import "glisse/styles.css";
import {
  Github, Linkedin, Mail, Phone, Download, ArrowRight, ArrowLeft, Code2, Smartphone,
  Database, Cloud, Cpu, Layers, GitBranch, Sparkles, Briefcase, GraduationCap,
  Palette, Zap, Brain, Send, MapPin, Bug, TestTube, X, ChevronLeft, ChevronRight, ExternalLink, Award,
  Menu, ArrowUpRight, CheckCircle2, Loader2, BookOpen, Rss
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import profileImg from "@/assets/profile.webp";
import { generateAndDownloadResume } from "@/lib/generateResume";
import { logAnalyticsEvent } from "@/lib/firebase";
import { SiteBackground } from "@/components/SiteBackground";
import { HangingThemeBulb } from "@/components/HangingThemeBulb";
import { playSwitchSound } from "@/lib/themeSound";

import anasLogo from "@/assets/exp-edu-cert-logos/anas_tech_logo.webp";
import gitxolLogo from "@/assets/exp-edu-cert-logos/gitxol_logo.webp";
import ibmLogo from "@/assets/exp-edu-cert-logos/ibm_logo.webp";
import ssuetLogo from "@/assets/exp-edu-cert-logos/ssuet_logo.webp";

import flutterPlatformLogo from "@/assets/platform-logos/flutter.svg";
import androidPlatformLogo from "@/assets/platform-logos/android-icon.svg";
import webPlatformLogo from "@/assets/platform-logos/globe-svgrepo-com.svg";
import applePlatformLogo from "@/assets/platform-logos/apple.svg";
import appleDarkPlatformLogo from "@/assets/platform-logos/apple_dark.svg";

import tensorvaleOg from "@/assets/tensorvale/tensorvale-og.jpg";
import tvAiAgentsImg from "@/assets/tensorvale/how-ai-agents-work.webp";
import tvNextVsViteImg from "@/assets/tensorvale/nextjs-vs-react-vite.webp";
import tvAiAssistantsImg from "@/assets/tensorvale/best-free-ai-coding-assistants.webp";

type PlatformKey = "flutter" | "android" | "web" | "ios";

const PLATFORM_META: Record<
  PlatformKey,
  { label: string; src: string; darkSrc?: string; glow: string }
> = {
  flutter: { label: "Flutter", src: flutterPlatformLogo, glow: "rgba(56, 189, 248, 0.8)" },
  android: { label: "Native Android", src: androidPlatformLogo, glow: "rgba(61, 220, 132, 0.78)" },
  web: { label: "Web App", src: webPlatformLogo, glow: "rgba(59, 130, 246, 0.8)" },
  ios: { label: "iOS", src: applePlatformLogo, darkSrc: appleDarkPlatformLogo, glow: "rgba(226, 232, 240, 0.72)" },
};

import slCover from "@/assets/smartledger/cover.webp";
import slDashboard from "@/assets/smartledger/dashboard.webp";
import slDashboard2 from "@/assets/smartledger/dashboard_2.webp";
import slCreate1 from "@/assets/smartledger/create_new_ledger_step1.webp";
import slCreate2 from "@/assets/smartledger/create_new_ledger_step2.webp";
import slCreate3 from "@/assets/smartledger/create_new_ledger_step3.webp";
import slMilk from "@/assets/smartledger/milk_record_screen.webp";
import slAddElec from "@/assets/smartledger/add_electricty_record_screen.webp";
import slElec from "@/assets/smartledger/electricity_record_screen.webp";
import slViewElec from "@/assets/smartledger/view_electricity_screen.webp";
import slViewExp from "@/assets/smartledger/view_expense_screen.webp";
import slAna1 from "@/assets/smartledger/analytics_screen.webp";
import slAna2 from "@/assets/smartledger/analytic_screen_2.webp";
import slAi from "@/assets/smartledger/ai_insigth_and_prediction.webp";
import slBackup from "@/assets/smartledger/backup_options_dialog.webp";

import atCover from "@/assets/applytrack/cover.webp";
import atAddEdit from "@/assets/applytrack/addeditscreen.webp";
import atApplication from "@/assets/applytrack/applictaionscreen.webp";
import atDashboard1 from "@/assets/applytrack/dashboard1.webp";
import atDashboard2 from "@/assets/applytrack/dashboard2.webp";
import atSetting from "@/assets/applytrack/settingscreen.webp";
import atView1 from "@/assets/applytrack/viewscreen1.webp";
import atView2 from "@/assets/applytrack/viewscreen2.webp";
import atView3 from "@/assets/applytrack/viewscreen3.webp";
import atWebLogin from "@/assets/applytrack/webapp_login_screen.webp";
import atWebDashboard from "@/assets/applytrack/web_dashboard.webp";
import atWebApplications from "@/assets/applytrack/webapp_applictaions_screen.webp";
import atWebDetail from "@/assets/applytrack/webapp_detail_screen.webp";

const applyTrackImages = [
  atDashboard1,
  atDashboard2,
  atApplication,
  atView1,
  atView2,
  atView3,
  atAddEdit,
  atSetting
  ,
  atWebLogin,
  atWebDashboard,
  atWebApplications,
  atWebDetail
];

const smartLedgerImages = [
  slDashboard,
  slDashboard2,
  slCreate1,
  slCreate2,
  slCreate3,
  slMilk,
  slAddElec,
  slElec,
  slViewElec,
  slViewExp,
  slAna1,
  slAna2,
  slAi,
  slBackup
];

import aboCover from "@/assets/aibilloptimizer/cover.webp";
import aboLogin from "@/assets/aibilloptimizer/login_page.webp";
import aboHome1 from "@/assets/aibilloptimizer/home_screen.webp";
import aboHome2 from "@/assets/aibilloptimizer/home_screen_2.webp";
import aboSetup from "@/assets/aibilloptimizer/setup_profile.webp";
import aboPred1 from "@/assets/aibilloptimizer/prediction_screen_1.webp";
import aboPred2 from "@/assets/aibilloptimizer/prediction_screen_2.webp";
import aboLoad1 from "@/assets/aibilloptimizer/load_forecaster_screen_1.webp";
import aboLoad2 from "@/assets/aibilloptimizer/load_forecaster_screen_2.webp";
import aboNepra from "@/assets/aibilloptimizer/nepra_tarif_screen.webp";
import aboSim from "@/assets/aibilloptimizer/simulator_screen.webp";

const aiBillOptimizerImages = [
  aboLogin,
  aboHome1,
  aboHome2,
  aboSetup,
  aboPred1,
  aboPred2,
  aboLoad1,
  aboLoad2,
  aboNepra,
  aboSim
];

import hcCover from "@/assets/healthcareapp/cover.webp";
import hcHome from "@/assets/healthcareapp/home_screen.webp";
import hcSpecialities from "@/assets/healthcareapp/specialities_screen.webp";
import hcSpecialityDetail from "@/assets/healthcareapp/speciality_detail_screen.webp";
import hcDoctorProfile from "@/assets/healthcareapp/doctor_profile_screen.webp";
import hcAppointment from "@/assets/healthcareapp/appointment_screen.webp";
import hcChat from "@/assets/healthcareapp/chat_screen.webp";
import hcPrescription from "@/assets/healthcareapp/prescription_screen.webp";
import hcNotification from "@/assets/healthcareapp/notifictaion_screen.webp";
import hcSettings from "@/assets/healthcareapp/settings_screen.webp";

const healthcareAppImages = [
  hcHome,
  hcSpecialities,
  hcSpecialityDetail,
  hcDoctorProfile,
  hcAppointment,
  hcChat,
  hcPrescription,
  hcNotification,
  hcSettings
];

import trCover from "@/assets/tradingapp/cover.webp";
import trHome from "@/assets/tradingapp/home_screen.webp";
import trDetail1 from "@/assets/tradingapp/detail_screen1.webp";
import trDetail2 from "@/assets/tradingapp/detail_screen2.webp";
import trPortfolio1 from "@/assets/tradingapp/portfolio_screen1.webp";
import trPortfolio2 from "@/assets/tradingapp/portfolio_screen2.webp";
import trWatchlist from "@/assets/tradingapp/watchlist_screen.webp";
import trSettings from "@/assets/tradingapp/settings_screen.webp";

const tradingAppImages = [
  trHome,
  trDetail1,
  trDetail2,
  trPortfolio1,
  trPortfolio2,
  trWatchlist,
  trSettings
];

import pgCover from "@/assets/pulsegridapp/cover.webp";
import pgHome from "@/assets/pulsegridapp/home_screen.webp";
import pgDetail1 from "@/assets/pulsegridapp/incident_detail_screen1.webp";
import pgDetail2 from "@/assets/pulsegridapp/incident_detail_screen2.webp";
import pgReport from "@/assets/pulsegridapp/report_incident_screen.webp";
import pgResource from "@/assets/pulsegridapp/resource_log.webp";
import pgProfile from "@/assets/pulsegridapp/profile_screen.webp";

const pulseGridImages = [
  pgHome,
  pgDetail1,
  pgDetail2,
  pgReport,
  pgResource,
  pgProfile
];

import shCover from "@/assets/shoppingapp/cover.webp";
import shHome1 from "@/assets/shoppingapp/home_screen1.webp";
import shHome2 from "@/assets/shoppingapp/home_screen2.webp";
import shCatalog1 from "@/assets/shoppingapp/catalog_screen1.webp";
import shCatalog2 from "@/assets/shoppingapp/catalog_screen2.webp";
import shDetail from "@/assets/shoppingapp/product_detail_screen.webp";
import shCart from "@/assets/shoppingapp/cart_screen.webp";
import shCheckout from "@/assets/shoppingapp/checkout_screen.webp";
import shOrderTracking from "@/assets/shoppingapp/order_tracking_screen.webp";
import shWishlist from "@/assets/shoppingapp/wishlist_screen.webp";
import shProfile1 from "@/assets/shoppingapp/profile_screen1.webp";
import shProfile2 from "@/assets/shoppingapp/profile_screen2.webp";

const shoppingAppImages = [
  shHome1,
  shHome2,
  shCatalog1,
  shCatalog2,
  shDetail,
  shCart,
  shCheckout,
  shOrderTracking,
  shWishlist,
  shProfile1,
  shProfile2
];

const PROJECT_LINKS = {
  applyTrack: {
    github: "https://github.com/mudasirunar/ApplyTrack",
    apk: "https://github.com/mudasirunar/ApplyTrack/releases/latest",
    website: "https://apply-track-web.vercel.app",
  },
  smartLedger: {
    github: "https://github.com/mudasirunar/SmartLedger",
    apk: "https://github.com/mudasirunar/SmartLedger/releases/latest",
  },
  healthcareApp: {
    github: "https://github.com/mudasirunar/Healthcare-And-Doctor-Appointment-Management-System",
    apk: "https://github.com/mudasirunar/Healthcare-And-Doctor-Appointment-Management-System/releases/latest",
  },
  tradingApp: {
    github: "https://github.com/mudasirunar/trading-app-flutter",
    apk: "https://github.com/mudasirunar/trading-app-flutter/releases/latest",
  },
  pulseGrid: {
    github: "https://github.com/mudasirunar/pulsegrid",
    apk: "https://github.com/mudasirunar/pulsegrid/releases/latest",
  },
  shoppingApp: {
    github: "https://github.com/mudasirunar/Shopping-App-Flutter",
    apk: "https://github.com/mudasirunar/Shopping-App-Flutter/releases/latest",
  },
  billOptimizer: {
    github: "https://github.com/mudasirunar/bill-optimizer",
    website: "https://bill-optimizer.vercel.app/",
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const NAV = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

function Navbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return true;
  });

  const applyThemeMeta = (dark: boolean) => {
    const root = document.documentElement;
    root.style.colorScheme = dark ? "dark" : "light";
    root.dataset.theme = dark ? "dark" : "light";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", dark ? "#090C12" : "#F8FAFC");
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light") {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
      applyThemeMeta(false);
    } else if (saved === "dark") {
      setIsDark(true);
      document.documentElement.classList.add("dark");
      applyThemeMeta(true);
    } else {
      applyThemeMeta(document.documentElement.classList.contains("dark"));
    }
  }, []);

  const toggleTheme = (origin?: { x: number; y: number }) => {
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");

    // Play crisp mechanical switch sound (autoplay-compliant via Web Audio API)
    playSwitchSound(!nextDark);

    const applyDomTheme = () => {
      root.classList.toggle("dark", nextDark);
      root.style.colorScheme = nextDark ? "dark" : "light";
      root.dataset.theme = nextDark ? "dark" : "light";
    };

    const persistAndSyncState = () => {
      setIsDark(nextDark);
      try {
        localStorage.setItem("theme", nextDark ? "dark" : "light");
      } catch {
        // Ignore storage quota / private mode errors
      }
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute("content", nextDark ? "#090C12" : "#F8FAFC");
      }
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (!reducedMotion && typeof docWithVT.startViewTransition === "function") {
      const x = origin?.x ?? window.innerWidth - 64;
      const y = origin?.y ?? 80;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      root.style.setProperty("--theme-blast-x", `${x.toFixed(1)}px`);
      root.style.setProperty("--theme-blast-y", `${y.toFixed(1)}px`);
      root.style.setProperty("--theme-blast-r", `${endRadius.toFixed(1)}px`);
      root.classList.add("theme-blast-active");

      try {
        const transition = docWithVT.startViewTransition(() => {
          // Batch transition-suppression + .dark class into ONE single style pass (zero blocking React flushSync)
          root.classList.add("theme-switching");
          applyDomTheme();
        });

        requestAnimationFrame(persistAndSyncState);

        transition.finished.finally(() => {
          root.classList.remove("theme-blast-active", "theme-switching");
        });
        return;
      } catch {
        root.classList.remove("theme-blast-active", "theme-switching");
      }
    }

    // Fallback for browsers without View Transitions or reduced motion preference
    root.classList.add("theme-switching");
    applyDomTheme();
    persistAndSyncState();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove("theme-switching");
      });
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsDrawerOpen(false);
    };
    if (isDrawerOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen]);

  const navRef = useRef<HTMLElement | null>(null);
  const brandRef = useRef<HTMLAnchorElement | null>(null);
  const linksRef = useRef<HTMLDivElement | null>(null);
  const wrapAnchorRef = useRef<HTMLDivElement | null>(null);
  const bulbSyncRef = useRef<(() => void) | null>(null);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [isDesktopNav, setIsDesktopNav] = useState<boolean>(true);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollSettleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const updateNavMode = () => setIsDesktopNav(mq.matches);
    updateNavMode();
    mq.addEventListener("change", updateNavMode);
    return () => mq.removeEventListener("change", updateNavMode);
  }, []);

  const lockScrollSpyForNavigation = (targetId: string) => {
    isProgrammaticScrollRef.current = true;
    setActiveSection(targetId);
    if (scrollSettleTimerRef.current !== null) {
      window.clearTimeout(scrollSettleTimerRef.current);
    }
    // Safety fallback if the page is already at target (no scroll events fire)
    scrollSettleTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      scrollSettleTimerRef.current = null;
    }, 250);
  };

  useEffect(() => {
    const initialHash = window.location.hash.replace(/^#/, "");
    if (initialHash && NAV.some((n) => n.id === initialHash)) {
      setActiveSection(initialHash);
    }

    let spyRaf: number | null = null;
    const updateActiveSection = () => {
      spyRaf = null;
      if (isProgrammaticScrollRef.current) return;
      // Active section pill only renders in the md+ TabBar — skip layout reads on mobile phones
      if (window.innerWidth < 768) return;

      const y = window.scrollY;
      if (y < 80) {
        setActiveSection((prev) => (prev === "home" ? prev : "home"));
        return;
      }

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        const lastId = NAV[NAV.length - 1].id;
        setActiveSection((prev) => (prev === lastId ? prev : lastId));
        return;
      }

      const threshold = window.innerHeight * 0.35;
      let current = NAV[0].id;
      for (const item of NAV) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = item.id;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const onSpyScroll = () => {
      if (isProgrammaticScrollRef.current) {
        // Keep scroll-spy locked for the entire duration of programmatic smooth scroll; unlock once scrolling truly settles
        if (scrollSettleTimerRef.current !== null) {
          window.clearTimeout(scrollSettleTimerRef.current);
        }
        scrollSettleTimerRef.current = window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
          scrollSettleTimerRef.current = null;
        }, 160);
        return;
      }
      if (spyRaf === null) {
        spyRaf = requestAnimationFrame(updateActiveSection);
      }
    };

    const onManualInput = () => {
      if (isProgrammaticScrollRef.current) {
        isProgrammaticScrollRef.current = false;
        if (scrollSettleTimerRef.current !== null) {
          window.clearTimeout(scrollSettleTimerRef.current);
          scrollSettleTimerRef.current = null;
        }
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", onSpyScroll, { passive: true });
    window.addEventListener("resize", onSpyScroll, { passive: true });
    window.addEventListener("wheel", onManualInput, { passive: true });
    window.addEventListener("touchstart", onManualInput, { passive: true });
    return () => {
      window.removeEventListener("scroll", onSpyScroll);
      window.removeEventListener("resize", onSpyScroll);
      window.removeEventListener("wheel", onManualInput);
      window.removeEventListener("touchstart", onManualInput);
      if (spyRaf !== null) cancelAnimationFrame(spyRaf);
      if (scrollSettleTimerRef.current !== null) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const SCRUB_DISTANCE = 820; // px of downward or upward scroll to smoothly collapse/expand
    let lastScrollY = window.scrollY;
    let targetProgress = window.scrollY > 10 ? Math.min(1, window.scrollY / SCRUB_DISTANCE) : 0;
    let currentProgress = targetProgress;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let cachedDims: { availableWidth: number; compactWidth: number; centerShift: number } | null =
      null;

    const measureWidths = () => {
      const navEl = navRef.current;
      const brandEl = brandRef.current;
      const linksEl = linksRef.current;
      if (!navEl || !brandEl || !linksEl || window.innerWidth < 768) {
        cachedDims = null;
        return null;
      }

      const availableWidth = Math.min(1152, window.innerWidth - 32); // max-w-6xl minus header px-4
      const brandW = brandEl.offsetWidth;
      const linksW = linksEl.offsetWidth;
      // Thin cord wrap zone needs less horizontal space than Mudasir.tech so links have generous breathing room
      const toggleW = wrapAnchorRef.current ? wrapAnchorRef.current.offsetWidth + 10 : 38;
      // Snug collapsed width: equal breathing room on BOTH sides of the center links
      const compactWidth = Math.min(availableWidth, brandW + linksW + toggleW + 64);
      // Only apply center-lock counter-shift at lg+ where TabBar is absolutely centered
      const isAbsoluteCentered = window.innerWidth >= 1024;
      const centerShift =
        isAbsoluteCentered && compactWidth < availableWidth ? (brandW - toggleW) / 2 : 0;

      cachedDims = { availableWidth, compactWidth, centerShift };
      return cachedDims;
    };

    const applyProgress = (p: number) => {
      const navEl = navRef.current;
      const linksEl = linksRef.current;
      if (!navEl || !linksEl) return;

      if (window.innerWidth < 768) {
        navEl.style.maxWidth = "";
        navEl.style.transform = "";
        linksEl.style.transform = "";
        bulbSyncRef.current?.();
        return;
      }

      const dims = cachedDims ?? measureWidths();
      if (!dims) return;

      const width = dims.availableWidth + (dims.compactWidth - dims.availableWidth) * p;
      const shift = dims.centerShift * p;
      navEl.style.maxWidth = `${width.toFixed(1)}px`;
      navEl.style.transform = shift > 0.05 ? `translateX(${(-shift).toFixed(2)}px)` : "";
      linksEl.style.transform = shift > 0.05 ? `translateX(${shift.toFixed(2)}px)` : "";
      bulbSyncRef.current?.();
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.001) {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        rafId = null;
        return;
      }

      currentProgress += diff * Math.min(1, dt * 6);
      applyProgress(currentProgress);
      rafId = requestAnimationFrame(step);
    };

    const startAnim = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const onScroll = () => {
      // Mobile navbar width is static — never run collapse rAF or force SVG cord layout reads on mobile scroll!
      if (window.innerWidth < 768) {
        lastScrollY = Math.max(0, window.scrollY);
        return;
      }

      const y = Math.max(0, window.scrollY);
      const delta = y - lastScrollY;
      lastScrollY = y;

      if (y <= 8) {
        targetProgress = 0;
      } else if (delta !== 0) {
        targetProgress = Math.max(0, Math.min(1, targetProgress + delta / SCRUB_DISTANCE));
      }

      if (Math.abs(targetProgress - currentProgress) > 0.001) {
        startAnim();
      }
    };

    const onResize = () => {
      measureWidths();
      applyProgress(currentProgress);
    };

    measureWidths();
    applyProgress(currentProgress);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isDesktopNav]);

  const handleNavClick = (id: string) => {
    setIsDrawerOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 px-4 pt-4">
        <nav
          ref={navRef}
          aria-label="Primary Navigation"
          className="relative mx-auto w-full max-w-6xl bg-card/40 backdrop-blur-xl border border-border rounded-full px-5 py-3 flex items-center justify-between shadow-sm"
        >
          <a
            ref={brandRef}
            href="/"
            onClick={(e) => {
              e.preventDefault();
              lockScrollSpyForNavigation("home");
              window.history.replaceState(null, "", "/");
              document.title = "Mudasir Ali | Portfolio";
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="font-display font-bold text-lg tracking-tight text-foreground shrink-0 whitespace-nowrap"
          >
            Mudasir.tech
          </a>

          {/* Desktop iOS 26 Liquid Glass TabBar — flex-balanced on md (zero overlap with Mudasir.tech), center-locked on lg+ */}
          <div
            ref={linksRef}
            className="hidden md:flex items-center shrink-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2"
          >
            {isDesktopNav && (
              <TabBar
                aria-label="Portfolio sections"
                className="portfolio-nav-tabbar"
                items={NAV.map((n) => ({
                  value: n.id,
                  label: n.label,
                }))}
                value={activeSection}
                onValueChange={(nextId) => {
                  lockScrollSpyForNavigation(nextId);
                  window.history.replaceState(null, "", `#${nextId}`);
                  window.dispatchEvent(new HashChangeEvent("hashchange"));
                  const el = document.getElementById(nextId);
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth" });
                  }
                }}
              />
            )}
          </div>

          {/* Right Action Area: Mobile Menu Trigger (left of wrapped bulb) + Dedicated Cord Wrap Zone */}
          <div className="flex items-center gap-2 justify-end shrink-0">
            {/* Mobile Drawer Trigger Button */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              type="button"
              aria-label="Open navigation menu"
              className="md:hidden relative w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Dedicated wrap zone where the bulb cord coils once around the navbar */}
            <div
              ref={wrapAnchorRef}
              aria-hidden="true"
              className="w-8 md:w-7 h-9 shrink-0 pointer-events-none"
            />
          </div>
        </nav>
      </header>

      {/* Ceiling-to-Navbar Wrapped Interactive Hanging Bulb Theme Switcher */}
      <HangingThemeBulb
        isDark={isDark}
        onToggle={toggleTheme}
        navRef={navRef}
        wrapAnchorRef={wrapAnchorRef}
        syncRef={bulbSyncRef}
      />

      {/* Mobile Drawer Sheet */}
      <AnimatePresence>
        {isDrawerOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={{
              hidden: {},
              visible: {},
              exit: {},
            }}
            className="fixed inset-0 h-[100dvh] z-[100] md:hidden overflow-hidden overscroll-none"
          >
            {/* Backdrop */}
            <motion.div
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { duration: 0.2, ease: "easeOut" } },
                exit: { opacity: 0, transition: { duration: 0.2, ease: "easeIn" } },
              }}
              onClick={() => setIsDrawerOpen(false)}
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Slide-out Drawer */}
            <motion.div
              variants={{
                hidden: { x: "100%" },
                visible: { x: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
                exit: { x: "100%", transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } },
              }}
              style={{ willChange: "transform" }}
              className="absolute inset-y-0 right-0 w-[80%] max-w-sm bg-card border-l border-border shadow-2xl p-6 flex flex-col"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation Drawer"
            >
              <div>
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-6 border-b border-border/60">
                  <span className="font-display font-bold text-lg text-foreground">
                    Mudasir.tech
                  </span>
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    type="button"
                    aria-label="Close menu"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Nav Links */}
                <ul className="flex flex-col gap-1.5 py-6">
                  {NAV.map((n) => (
                    <li key={n.id}>
                      <button
                        onClick={() => handleNavClick(n.id)}
                        className="w-full text-left px-4 py-3 rounded-xl text-base font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors flex items-center justify-between"
                      >
                        <span>{n.label}</span>
                        <span className="text-xs text-muted-foreground/60">→</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Hero() {
  const stack = [
    { name: "Kotlin & Android", icon: Smartphone, color: "hover:border-blue-500/50" },
    { name: "iOS & Swift", icon: Smartphone, color: "hover:border-sky-500/50" },
    { name: "Flutter & Dart", icon: Layers, color: "hover:border-cyan-500/50" },
    { name: "Jetpack Compose", icon: Palette, color: "hover:border-teal-500/50" },
    { name: "React & Web Dev", icon: Code2, color: "hover:border-indigo-500/50" },
    { name: "Firebase", icon: Cloud, color: "hover:border-amber-500/50" },
  ];

  return (
    <section id="home" className="relative min-h-[92vh] flex items-center pt-28 sm:pt-32 pb-16 sm:pb-20 overflow-hidden">

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-2 gap-10 lg:gap-14 items-center">
        {/* Left Column: Headline, Bio, CTAs, Stack */}
        <motion.div initial="hidden" animate="show" variants={stagger} className="order-2 md:order-1">
          <motion.h1
            variants={fadeUp}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight text-black dark:text-white"
          >
            Hi, I'm <br />
            Mudasir Ali
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-4 text-xl sm:text-2xl font-medium text-muted-foreground tracking-tight"
          >
            Software Engineer | Specializing in Mobile & Web Development
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="mt-5 text-base sm:text-lg text-muted-foreground/90 leading-relaxed max-w-xl"
          >
            Building high-performance mobile apps and modern web interfaces with clean architecture,
            AI integration, and intuitive user experiences.
          </motion.p>

          {/* Action CTAs */}
          <motion.div variants={fadeUp} className="mt-8 flex flex-col sm:flex-row gap-3">
            <a href="#projects" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto rounded-full shadow-glow group hover:-translate-y-0.5 transition-all duration-200"
              >
                <span>View Projects</span>
                <ArrowRight className="w-4 h-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Button>
            </a>

            <a href="#contact" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto rounded-full hover:-translate-y-0.5 transition-all duration-200 border-border/70 hover:border-foreground/30 hover:bg-secondary/70 text-foreground hover:text-foreground"
              >
                Contact Me
              </Button>
            </a>

            <Button
              size="lg"
              variant="ghost"
              className="w-full sm:w-auto rounded-full hover:-translate-y-0.5 transition-all duration-200 group hover:bg-secondary/60 text-muted-foreground hover:text-foreground"
              onClick={() => {
                generateAndDownloadResume();
                logAnalyticsEvent("download_resume", { source: "hero" });
              }}
            >
              <Download className="w-4 h-4 mr-1.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
              <span>Resume</span>
            </Button>
          </motion.div>

          {/* Interactive Tech Stack Micro-Cards */}
          <motion.div variants={fadeUp} className="mt-10">
            <div className="text-xs uppercase tracking-wider text-muted-foreground/70 font-semibold mb-3">
              Technologies & Frameworks
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              {stack.map((s) => (
                <div
                  key={s.name}
                  className={`group rounded-full px-3.5 py-1.5 flex items-center gap-2 text-xs font-medium border border-border/70 bg-card/60 text-foreground shadow-sm hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 cursor-default ${s.color}`}
                >
                  <s.icon className="w-3.5 h-3.5 text-primary shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  <span className="group-hover:text-foreground transition-colors">{s.name}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column (Top on mobile): Visual Centerpiece (Layered Portrait with Tech Badges) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex justify-center items-center py-4 md:py-6 order-1 md:order-2"
        >
          <div className="relative animate-float">
            {/* Decorative Outer Concentric Hairline Ring */}
            <div className="absolute -inset-3 rounded-full border border-border/60 pointer-events-none" />

            {/* Main Portrait Circle Frame with Theme-Adaptive Solid Background */}
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-88 md:h-88 lg:w-96 lg:h-96 rounded-full overflow-hidden ring-4 ring-card border border-border/80 shadow-2xl bg-white dark:bg-[#0c101d]">
              <img
                src={profileImg}
                alt="Mudasir Ali - Software Engineer & Mobile Developer"
                width={500}
                height={500}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover scale-[0.88] sm:scale-[0.90] translate-y-2.5 sm:translate-y-3 hover:scale-[0.92] transition-transform duration-500"
              />
            </div>

            {/* Top-Left Floating Tech Accent Pill */}
            <motion.div
              initial={{ opacity: 0, x: -20, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="absolute -top-3 -left-3 sm:-left-6 bg-card/90 backdrop-blur-md rounded-2xl p-3 sm:px-4 sm:py-3 shadow-card border border-border/70 hover:shadow-glow transition-all cursor-default select-none group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Architecture</div>
                  <div className="text-xs sm:text-sm font-semibold text-foreground">Clean & Scalable</div>
                </div>
              </div>
            </motion.div>

            {/* Bottom-Right Floating Mobile Showcase Pill */}
            <motion.div
              initial={{ opacity: 0, x: 20, y: -10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="absolute -bottom-3 -right-2 sm:-right-5 bg-card/90 backdrop-blur-md rounded-2xl p-3 sm:px-4 sm:py-3 shadow-card border border-border/70 hover:shadow-glow transition-all cursor-default select-none group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <Smartphone className="w-4 h-4 text-teal" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Specialty</div>
                  <div className="text-xs sm:text-sm font-semibold text-foreground">Mobile & Web Apps</div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function SectionHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <motion.div
      initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}
      variants={stagger} className="max-w-2xl mx-auto text-center mb-14"
    >
      <motion.div variants={fadeUp}>
        <Badge variant="outline" className="rounded-full">{eyebrow}</Badge>
      </motion.div>
      <motion.h2 variants={fadeUp} className="mt-4 text-4xl md:text-5xl font-bold">
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p variants={fadeUp} className="mt-4 text-muted-foreground text-lg">{subtitle}</motion.p>
      )}
    </motion.div>
  );
}

function About() {
  const stats = [
    { label: "Mobile Projects", value: "15+", icon: Smartphone, color: "text-blue-500" },
    { label: "Web Projects", value: "5+", icon: Code2, color: "text-indigo-500" },
    { label: "Technologies", value: "20+", icon: Layers, color: "text-teal-500" },
  ];

  return (
    <section id="about" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeader eyebrow="About Me" title="Passionate about modern mobile & web development" />
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left Column: Bio, Stats, Location */}
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} className="lg:col-span-3 space-y-5">
            <motion.p variants={fadeUp} className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              I am a Software Engineering graduate from <span className="text-foreground font-semibold">Sir Syed University of Engineering and Technology (SSUET), Karachi</span>, driven by a passion for engineering scalable, high-performance mobile applications, intuitive web platforms, and AI-powered digital solutions.
            </motion.p>
            <motion.p variants={fadeUp} className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              My core expertise spans <span className="text-foreground font-semibold">mobile engineering across native and cross-platform ecosystems</span> (Kotlin, Jetpack Compose, Flutter/Dart, iOS/Swift), paired with clean architecture, RESTful API integration, and modern cloud workflows. Previously, I completed a Flutter Developer Internship at <span className="text-foreground font-semibold">ANAS Technologies</span> (building 12 cross-platform apps and offline-first sync systems), and I am currently enhancing web performance, SEO, and indexing as a Web Development Intern at <span className="text-foreground font-semibold">GitXol</span>.
            </motion.p>

            {/* Metric Bento Cards */}
            <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3 sm:gap-4 pt-4">
              {stats.map((s) => (
                <Card
                  key={s.label}
                  className="p-4 sm:p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-200 cursor-default group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <s.icon className={`w-4 h-4 ${s.color} opacity-80 group-hover:scale-110 group-hover:opacity-100 transition-all`} />
                  </div>
                  <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gradient tracking-tight">{s.value}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground mt-1 font-medium">{s.label}</div>
                </Card>
              ))}
            </motion.div>

            {/* Location & Availability Badge */}
            <motion.div variants={fadeUp} className="pt-1">
              <Card className="p-4 sm:p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:-translate-y-0.5 transition-all flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-teal/10 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-teal" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Location & Availability</span>
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-teal"></span>
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-foreground mt-0.5">
                    Karachi, Pakistan <span className="text-muted-foreground font-normal">· Open to remote & hybrid roles.</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>

          {/* Right Column: Experience & Credentials Quick Previews */}
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} className="lg:col-span-2 space-y-3.5">
            <motion.div variants={fadeUp}>
              <Card className="p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-200 group">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white p-2 flex items-center justify-center shrink-0 shadow-sm border border-border/40 overflow-hidden ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all">
                    <img src={anasLogo} alt="ANAS Technologies" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400">
                        Internship
                      </span>
                    </div>
                    <div className="font-semibold text-sm sm:text-base mt-1.5 text-foreground">
                      Flutter Developer Intern
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">ANAS Technologies · Sept 2026 – Nov 2026</div>
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Card className="p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-200 group">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white p-2 flex items-center justify-center shrink-0 shadow-sm border border-border/40 overflow-hidden ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all">
                    <img src={gitxolLogo} alt="GitXol" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400">
                        Internship
                      </span>
                    </div>
                    <div className="font-semibold text-sm sm:text-base mt-1.5 text-foreground">
                      Web Development Intern
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">GitXol · June 2026 – Present</div>
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={fadeUp}>
              <a
                href="https://www.coursera.org/account/accomplishments/specialization/D2BYZFQ9ADK7"
                target="_blank"
                rel="noopener noreferrer"
                className="block group"
              >
                <Card className="p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-200">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white p-2 flex items-center justify-center shrink-0 shadow-sm border border-border/40 overflow-hidden ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all">
                      <img src={ibmLogo} alt="IBM" className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border border-sky-500/20 bg-sky-500/10 text-sky-600 dark:text-sky-400">
                          Certification
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <div className="font-semibold text-sm sm:text-base mt-1.5 text-foreground">
                        IBM iOS & Android Mobile App Developer
                      </div>
                      <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">Coursera · August 2026</div>
                    </div>
                  </div>
                </Card>
              </a>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Card className="p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-200 group">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white p-2 flex items-center justify-center shrink-0 shadow-sm border border-border/40 overflow-hidden ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all">
                    <img src={ssuetLogo} alt="SSUET" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border border-teal-500/20 bg-teal-500/10 text-teal-600 dark:text-teal-400">
                        Education
                      </span>
                    </div>
                    <div className="font-semibold text-sm sm:text-base mt-1.5 text-foreground">
                      BS Software Engineering
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">SSUET · Oct 2022 – July 2026</div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  const [activeTab, setActiveTab] = useState<"android" | "crossplatform" | "web" | "cloud-ai">("android");
  const tabsScrollRef = useRef<HTMLDivElement | null>(null);

  const handleTabClick = (
    id: "android" | "crossplatform" | "web" | "cloud-ai",
    btn: HTMLButtonElement
  ) => {
    setActiveTab(id);
    const container = tabsScrollRef.current;
    if (!container) return;
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    if (maxScroll <= 0) return;
    const centeredLeft = btn.offsetLeft - (container.clientWidth - btn.offsetWidth) / 2;
    const targetLeft = Math.max(0, Math.min(centeredLeft, maxScroll));
    container.scrollTo({ left: targetLeft, behavior: "smooth" });
  };

  const departments = [
    {
      id: "android" as const,
      name: "Native Android",
      badge: "Core Specialty",
      badgeColor: "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-400",
      icon: Smartphone,
      tagline: "High-performance native Android engineering with Kotlin, Jetpack Compose, and offline-first reactive architectures.",
      cards: [
        {
          title: "Kotlin & Reactive Coroutines",
          role: "Core Language",
          icon: Smartphone,
          desc: "Primary language for Android development. Leveraging Kotlin Coroutines, StateFlow, and SharedFlow for thread-safe asynchronous concurrency.",
          highlights: ["Coroutines & Flow", "StateFlow Reactive Streams", "Null-Safe Idiomatic Code"],
        },
        {
          title: "Jetpack Compose & Material 3",
          role: "Modern Declarative UI",
          icon: Layers,
          desc: "Crafting fluid, modern Android user interfaces with unidirectional data flow, custom animation specs, and Material 3 design tokens.",
          highlights: ["Unidirectional Data Flow", "Recomposition Optimization", "Material 3 Design Tokens"],
        },
        {
          title: "Room Database & Offline-First Storage",
          role: "Data Persistence",
          icon: Database,
          desc: "Architecting robust local SQLite persistence using Room with KSP, type converters, background migrations, and reactive Flow observation.",
          highlights: ["KSP Code Generation", "Reactive DAO Observers", "Zero-Latency Local Caching"],
        },
        {
          title: "MVVM & Clean Architecture Suite",
          role: "System Architecture",
          icon: Cpu,
          desc: "Decoupled domain-driven patterns featuring ViewModels, WorkManager for reliable background sync, Dagger Hilt DI, and Retrofit2 networking.",
          highlights: ["Separation of Concerns", "WorkManager Background Jobs", "Retrofit2 REST Client"],
        },
      ],
    },
    {
      id: "crossplatform" as const,
      name: "Cross-Platform & iOS",
      badge: "Multi-Platform",
      badgeColor: "border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
      icon: Layers,
      tagline: "Unified mobile applications delivering native-feel 60fps performance across Android and iOS from shared codebases.",
      cards: [
        {
          title: "Flutter & Dart Framework",
          role: "Cross-Platform Core",
          icon: Smartphone,
          desc: "Building production cross-platform apps with Clean Architecture, GoRouter navigation, and responsive multi-screen layouts.",
          highlights: ["Dart 3 & Null Safety", "Clean Architecture", "GoRouter & Adaptive UI"],
        },
        {
          title: "Swift & SwiftUI Foundations",
          role: "Native iOS",
          icon: Layers,
          desc: "Building native iOS experiences aligned with Apple Human Interface Guidelines, leveraging Swift, declarative SwiftUI, and preview tooling.",
          highlights: ["SwiftUI Declarative UI", "Apple HIG Compliance", "Xcode Profiling & Simulator"],
        },
        {
          title: "Predictable State Management",
          role: "State & Logic",
          icon: Cpu,
          desc: "Implementing scalable state management with Riverpod, BLoC/Cubit, Provider, and GetIt for decoupled, testable business logic.",
          highlights: ["Riverpod & BLoC/Cubit", "Provider & GetIt DI", "Predictable State Flows"],
        },
        {
          title: "Offline-First Storage & Cloud Sync",
          role: "Persistence & Sync",
          icon: Database,
          desc: "Building local-first SQLite and Hive persistence with bi-directional Firestore sync, REST APIs, and conflict resolution.",
          highlights: ["SQLite (sqflite) & Hive", "Bi-Directional Sync", "REST & Firebase APIs"],
        },
      ],
    },
    {
      id: "web" as const,
      name: "Web & Fullstack",
      badge: "Modern Web",
      badgeColor: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      icon: Code2,
      tagline: "Accessible, interactive web applications built with modern component architectures and technical SEO optimization.",
      cards: [
        {
          title: "React & Modern Vite Ecosystem",
          role: "Frontend Framework",
          icon: Code2,
          desc: "Building lightning-fast single-page web applications with modular components, React hooks, custom state management, and optimized asset bundling.",
          highlights: ["Component-Driven Design", "Custom React Hooks", "Instant HMR & Optimized Bundles"],
        },
        {
          title: "TypeScript & Strict Typing",
          role: "Type Safety",
          icon: Cpu,
          desc: "Ensuring strict compile-time verification, self-documenting codebases, and maintainable data contracts between frontend and backend endpoints.",
          highlights: ["Strict Type Contracts", "Interface & Generics Modeling", "Refactor Reliability"],
        },
        {
          title: "Tailwind CSS & Responsive Design",
          role: "Styling & Theme Engine",
          icon: Layers,
          desc: "Crafting bespoke, responsive design systems with sleek dark/light dual modes, custom fluid typography, and glassmorphic micro-interactions.",
          highlights: ["Dual-Theme Engine", "Mobile-First Responsive Grid", "Micro-Animations & Glass"],
        },
        {
          title: "SEO & Performance Engineering",
          role: "Search & Web Vitals",
          icon: Sparkles,
          desc: "Implementing technical SEO, automated sitemap generators, robots.txt, Google Search Console indexing, and Core Web Vitals optimization.",
          highlights: ["Google Search Console", "Sitemaps & OpenGraph Meta", "Core Web Vitals (LCP/INP)"],
        },
      ],
    },
    {
      id: "cloud-ai" as const,
      name: "Cloud & AI",
      badge: "Applied Intelligence",
      badgeColor: "border-purple-500/25 bg-purple-500/10 text-purple-600 dark:text-purple-400",
      icon: Brain,
      tagline: "Real-time cloud databases, modular Python backends, and applied AI integrations that automate complex workflows.",
      cards: [
        {
          title: "Firebase & Supabase Cloud",
          role: "BaaS & Storage",
          icon: Cloud,
          desc: "Configuring Cloud Firestore, Auth, FCM, Cloud Functions, Supabase Storage, and RBAC Security Rules with atomic transactions.",
          highlights: ["Firestore & Cloud Functions", "RBAC Security Rules", "FCM & Supabase Storage"],
        },
        {
          title: "Node.js, Express & Python Flask APIs",
          role: "Backend & Serverless",
          icon: Database,
          desc: "Building server-authoritative REST APIs and serverless endpoints with Node.js/Express, Vercel Functions, and Python Flask.",
          highlights: ["Node.js & Express.js", "Vercel Serverless APIs", "Python Flask REST APIs"],
        },
        {
          title: "Generative AI & Multimodal APIs",
          role: "Intelligent Systems",
          icon: Brain,
          desc: "Integrating Groq Cloud and Google Gemini APIs for contextual text transformation, smart task generation, and prompt optimization.",
          highlights: ["Groq & Gemini APIs", "Structured JSON Schema Output", "Latency-Optimized Prompting"],
        },
        {
          title: "Applied Machine Learning & Forecasting",
          role: "Data Science",
          icon: Zap,
          desc: "Deploying predictive analytics models (Random Forest, Bi-LSTM) for load forecasting, seasonal bill prediction, and dataset preprocessing.",
          highlights: ["Random Forest & Bi-LSTM", "Dataset Preprocessing", "Predictive Analytics"],
        },
      ],
    },
  ];

  const currentDept = departments.find((d) => d.id === activeTab) || departments[0];

  return (
    <section id="skills" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          eyebrow="Technical Stack"
          title="Skills & Technologies"
          subtitle="Curated by engineering department — showcasing real-world technical expertise and architecture standards."
        />

        {/* Recruiter-Friendly Department Tabs */}
        <div
          ref={tabsScrollRef}
          className="relative flex items-center justify-start sm:justify-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 px-2.5 sm:px-3 rounded-2xl sm:rounded-full bg-card/60 dark:bg-card/55 border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] max-w-full sm:max-w-fit mx-auto mb-6 sm:mb-8 overflow-x-auto no-scrollbar shadow-xs"
        >
          {departments.map((dept) => {
            const isActive = activeTab === dept.id;
            return (
              <button
                key={dept.id}
                onClick={(e) => handleTabClick(dept.id, e.currentTarget)}
                className={`relative flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-full text-xs sm:text-sm font-medium transition-all duration-200 shrink-0 select-none cursor-pointer ${
                  isActive
                    ? "text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeDeptTab"
                    className="absolute inset-0 rounded-xl sm:rounded-full bg-primary shadow-glow z-0"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <dept.icon className="w-4 h-4 relative z-10 shrink-0" />
                <span className="relative z-10 whitespace-nowrap">{dept.name}</span>
              </button>
            );
          })}
        </div>

        {/* Active Department Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <currentDept.icon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-foreground">
                {currentDept.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {currentDept.tagline}
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border shrink-0 ${currentDept.badgeColor}`}>
            {currentDept.badge}
          </span>
        </div>

        {/* Flagship Cards Grid with Smooth Tab Motion */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(3px)" }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="grid sm:grid-cols-2 gap-5 sm:gap-6"
          >
            {currentDept.cards.map((card, i) => (
              <Card
                key={card.title}
                className="p-6 sm:p-7 rounded-3xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-muted/60 border border-border/60 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                        <card.icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs text-muted-foreground font-mono">
                        0{i + 1}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-border/60 bg-muted/40 text-foreground/80">
                      {card.role}
                    </span>
                  </div>

                  <h4 className="text-base sm:text-lg font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                    {card.title}
                  </h4>

                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4">
                    {card.desc}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border/40">
                  {card.highlights.map((h) => (
                    <span
                      key={h}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium border border-border/50 bg-muted/30 text-foreground/80 hover:bg-muted/70 hover:border-primary/40 hover:text-foreground transition-all duration-200 cursor-default select-none"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Recruiter Fast-Facts Callout Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-8"
        >
          <Card className="p-6 sm:p-7 rounded-3xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-border/40">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                  Recruiter Fast Facts &amp; Production Philosophy
                </h4>
              </div>
              <span className="text-xs text-muted-foreground font-medium">
                Open to Opportunities
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-foreground">
                  Primary Engineering Focus
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Native Android (Kotlin &amp; Jetpack Compose), Cross-Platform (Flutter), and Modern Reactive Web.
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-semibold text-foreground">
                  Architecture &amp; Reliability
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Strict MVVM &amp; Clean Architecture, offline-first local caching (Room, SQLite, Hive), and thread-safe concurrency.
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-semibold text-foreground">
                  Work Authorization &amp; Availability
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Available for full-time, remote, or hybrid engineering roles with rapid onboarding.
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}


function Services() {
  const services = [
    {
      num: "01",
      icon: Smartphone,
      title: "Mobile App Development",
      desc: "High-performance native Android (Kotlin, Jetpack Compose) and cross-platform apps (Flutter, Dart) with fluid 60fps animations, intuitive UI, and offline-first data synchronization.",
      tags: ["Native Android", "Flutter & Dart", "Jetpack Compose", "Material 3"],
    },
    {
      num: "02",
      icon: Code2,
      title: "Frontend Web Development",
      desc: "Fast, responsive, and SEO-optimized web applications crafted with React, TypeScript, and modern styling solutions that deliver interactive user experiences.",
      tags: ["React & Vite", "TypeScript", "Tailwind CSS", "SEO Optimization"],
    },
    {
      num: "03",
      icon: Cloud,
      title: "Firebase & Cloud Architecture",
      desc: "End-to-end cloud backend integration encompassing secure authentication, real-time Firestore databases, Supabase Storage for attachments, and background sync flows.",
      tags: ["Cloud Firestore", "Supabase Storage", "Auth Workflows", "Real-Time Sync"],
    },
    {
      num: "04",
      icon: Zap,
      title: "API Integration & Backend",
      desc: "Developing decoupled Python Flask REST APIs, designing clean network abstraction layers with Retrofit, and orchestrating reliable client-server communication.",
      tags: ["Python Flask", "Retrofit2 REST", "Async Coroutines", "JSON Schema"],
    },
    {
      num: "05",
      icon: Brain,
      title: "AI Integration & Machine Learning",
      desc: "Embedding generative AI intelligence (Groq, Gemini APIs) into mobile and web apps, alongside deploying custom forecasting and regression models.",
      tags: ["Gemini & Groq", "AI Prompting", "TensorFlow Models", "Smart Forecasting"],
    },
    {
      num: "06",
      icon: Layers,
      title: "Architecture & DevOps Deployment",
      desc: "Structuring projects around clean MVVM design patterns, configuring automated CI/CD deployment pipelines on Vercel and Cloudflare, and performance profiling.",
      tags: ["Clean Architecture", "MVVM Pattern", "Vercel & DNS", "Git Workflow"],
    },
  ];

  return (
    <section id="services" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          eyebrow="Solutions"
          title="What I Can Build For You"
          subtitle="End-to-end engineering from architectural concept to polished production release."
        />
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={stagger}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          {services.map((s) => (
            <motion.div key={s.title} variants={fadeUp} className="h-full">
              <Card className="group relative p-6 sm:p-7 rounded-3xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 hover:border-primary/40 hover:-translate-y-1.5 transition-all duration-300 h-full flex flex-col justify-between shadow-sm hover:shadow-card overflow-hidden">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-[0_0_20px_rgba(59,130,246,0.35)] transition-all duration-300">
                      <s.icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-mono font-semibold text-muted-foreground/50 tracking-wider">
                      {s.num}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold text-foreground group-hover:text-primary transition-colors mb-2.5">
                    {s.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-5">
                    {s.desc}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-4 border-t border-border/40">
                  {s.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-medium px-2.5 py-0.5 rounded-md border border-border/50 bg-muted/40 text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const SmartLedgerDesc = () => (
  <div className="space-y-8 text-sm text-muted-foreground pb-6">
    <div>
      <h3 className="text-3xl font-bold text-foreground mb-4">SmartLedger - AI-Powered Finance & Ledger Management</h3>
      <p className="text-base leading-relaxed">
        SmartLedger is a feature-rich Android application designed for seamless finance management and ledger tracking. By combining dynamic record-keeping with powerful AI integrations, SmartLedger empowers users to meticulously track expenses, manage daily logs, and gain actionable financial insights.
      </p>
      <p className="text-base leading-relaxed mt-3">
        Whether you are logging utility bills, everyday expenses, or managing a custom budget, SmartLedger makes personal finance intelligent, intuitive, and highly secure.
      </p>
    </div>

    <div className="bg-card/30 dark:bg-card/15 backdrop-blur-xl p-6 rounded-2xl border border-border/50 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" /> Key Features
      </h4>
      <ul className="space-y-3 list-none">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> <span><strong>Dynamic Ledger Management:</strong> Create highly customized ledgers tailored to your needs. Support for Single Date, Month-Only, and Start/End Date ranges.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> <span><strong>Comprehensive Expense Tracking:</strong> Manage daily logs effortlessly. Add titles, amounts, descriptions, and attach up to multiple receipt photos.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> <span><strong>Smart Notification System:</strong> Intelligent reminders for daily logs with direct input and quick-reply actions, including a fallback auto-reminder mechanism.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> <span><strong>AI-Powered Financial Assistant:</strong> Integrates with Groq API to analyze your data, offering spending predictions and personalized optimization tips.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> <span><strong>Advanced Analytics:</strong> Interactive, beautiful charts providing a visual breakdown of your financial distribution.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> <span><strong>Smart Backup & Restore:</strong> Local and Google Drive backup options with an intelligent restore mechanism that safely ignores duplicates.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" /> <span><strong>Safe Deletion (Trash Bin):</strong> An automated safety net that holds deleted records and purges them after 15 days.</span></li>
      </ul>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Brain className="w-5 h-5 text-purple" /> AI Features & Insights
      </h4>
      <p className="mb-4 text-base">SmartLedger leverages the <strong>Groq API</strong> to provide intelligent financial foresight:</p>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Spending Predictions:</strong> The AI analyzes historical data to forecast future estimated costs and quantities (e.g., utility consumption for upcoming winter).</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Optimization Tips:</strong> Generates practical, context-aware suggestions to help users reduce their overall expenditure.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Data-Driven Insights:</strong> Helps users identify irregular spending patterns by evaluating past completed months against current trends.</span></li>
      </ul>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-teal" /> Architecture & Tech Stack
      </h4>
      <p className="mb-4 text-base">The application follows a <strong>modular layered architecture inspired by Clean Architecture principles</strong>, with separation between UI, data, and networking layers.</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {["Kotlin", "Material Design 3", "Room Database (KSP)", "Retrofit2 & Gson", "Coroutines & Flow", "WorkManager", "MPAndroidChart", "Glide & PhotoView"].map(t => (
          <span key={t} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-foreground/[0.05] dark:bg-white/[0.06] text-foreground/80 dark:text-foreground/85 border border-foreground/10 dark:border-white/10 hover:bg-foreground/[0.09] dark:hover:bg-white/[0.12] hover:text-foreground transition-colors">{t}</span>
        ))}
      </div>
    </div>

    <div className="bg-primary/5 dark:bg-primary/[0.04] backdrop-blur-xl p-6 rounded-2xl border border-primary/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
      <h4 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
        <Smartphone className="w-5 h-5 text-primary" /> Get the App
      </h4>
      <p className="text-base text-muted-foreground mb-6">
        Experience SmartLedger directly on your Android device. Download the pre-built APK to start managing your finances, or view the complete Kotlin source code on GitHub.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto pt-2">
        <a href={PROJECT_LINKS.smartLedger.apk} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            className="relative overflow-hidden group/modalbtn rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_6px_25px_rgba(59,130,246,0.4)] w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/modalbtn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
            <Download className="w-4 h-4 mr-2 transition-transform duration-200 group-hover/modalbtn:translate-y-0.5" /> Download APK
          </Button>
        </a>
        <a href={PROJECT_LINKS.smartLedger.github} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            variant="outline"
            className="relative rounded-full border border-border/80 dark:border-white/15 bg-secondary/30 hover:bg-primary/10 text-foreground hover:text-primary hover:border-primary/50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_0_18px_rgba(59,130,246,0.2)] group/modalcode font-medium w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <Github className="w-4 h-4 mr-2 transition-transform duration-300 ease-out group-hover/modalcode:rotate-12 group-hover/modalcode:scale-110" /> View Source Code
          </Button>
        </a>
      </div>
    </div>
  </div>
);

const ApplyTrackDesc = () => (
  <div className="space-y-8 text-sm text-muted-foreground pb-6">
    <div>
      <h3 className="text-3xl font-bold text-foreground mb-3">ApplyTrack — Open Source Job Tracker</h3>
      <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-blue-500/25 bg-blue-500/[0.07] dark:bg-blue-500/10 px-4 py-3 text-sm text-muted-foreground leading-relaxed">
        <Award className="w-4 h-4 text-blue-500 dark:text-blue-400 shrink-0 mt-0.5" />
        <span>
          <strong className="text-foreground">Open-source recognition:</strong> Selected for the{" "}
          <a
            href="https://hub.xerj.org/contributors/mudasirunar"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-blue-600 dark:text-blue-400 underline decoration-blue-500/40 underline-offset-2 hover:text-blue-500 dark:hover:text-blue-300 hover:decoration-blue-400 transition-colors inline-flex items-center gap-0.5"
          >
            XERJ Corpus Hub
            <ArrowUpRight className="w-3.5 h-3.5 inline" />
          </a>{" "}
          as a reference implementation for AI coding agents.
        </span>
      </div>
      <p className="text-base leading-relaxed">
        ApplyTrack is an offline‑first job application tracker built for people who want a fast, reliable way to manage opportunities from both mobile and the browser.
      </p>
      <ul className="mt-3 space-y-2 text-sm list-none">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Two clients:</strong> a native Android app (Kotlin + Jetpack Compose) and a React + Vite web companion.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Offline‑first:</strong> local-first persistence with immediate reads/writes (Room on Android, local cache on web).</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Attachments & previews:</strong> resumes, cover letters, screenshots and PDF/image viewers.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Analytics & dashboard:</strong> status distribution, conversion rates, monthly activity and quick summaries.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Cloud sync:</strong> metadata in Firebase Firestore, binary attachments in Supabase Storage; background/scheduled sync when online.</span></li>
      </ul>
    </div>

    <div className="bg-card/30 dark:bg-card/15 backdrop-blur-xl p-6 rounded-2xl border border-border/50 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" /> Key Features
      </h4>
      <div className="space-y-4">
        <div>
          <strong className="text-foreground">Application Tracking & Organization</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Comprehensive Job Tracking:</strong> Manage company details, roles, application dates, statuses, and preparation notes.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Interview Pipeline Management:</strong> Keep track of applications through various stages, from applied to offer or rejection.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Document Management:</strong> Attach resumes, cover letters, and screenshots directly to applications.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Smart Search & Filtering:</strong> Quickly find applications and organize your job hunt efficiently.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">Dashboard & Analytics</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Interactive Analytics Dashboard:</strong> Visualize total applications, active interviews, offers, and rejection ratios.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Career Insights:</strong> Gain a clear overview of your progress with clean and informative statistics.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Real-Time Updates:</strong> Dashboard metrics update instantly as applications change.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">Offline-First Experience</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Local-First Architecture:</strong> All data is stored locally for instant access and zero-latency interactions.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Background Cloud Synchronization:</strong> Seamlessly sync applications and attachments whenever internet connectivity is restored.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Google Sign-In & Guest Mode:</strong> Start using the app immediately and optionally migrate to a cloud account later.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Data Backup & Restore:</strong> Export and import your entire application data, including documents and attachments, as a single ZIP archive for easy backups, device migration, and offline portability.</span></li>
          </ul>
        </div>
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Database className="w-5 h-5 text-purple" /> Architecture & Data Synchronization
      </h4>
      <p className="mb-4 text-base">ApplyTrack leverages Supabase and Cloud Firestore behind a secure offline caching layer:</p>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Supabase Storage:</strong> Secure cloud storage for document attachments like resumes and cover letters.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Room Database Cache:</strong> Acts as the fast local source of truth, enabling immediate data read/writes with zero network latency.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>WorkManager Sync:</strong> Schedules background synchronization workers to push local updates to Firebase and Supabase.</span></li>
      </ul>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-teal" /> Tech Stack
      </h4>
      <div className="flex flex-wrap gap-2 mb-2">
        {[
          "Kotlin",
          "Jetpack Compose",
          "Room Database",
          "Firebase Authentication",
          "Cloud Firestore",
          "Supabase Storage",
          "WorkManager",
          "Coroutines & Flow",
          "React 19",
          "Vite 8",
          "TypeScript",
        ].map((t) => (
          <span key={t} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-foreground/[0.05] dark:bg-white/[0.06] text-foreground/80 dark:text-foreground/85 border border-foreground/10 dark:border-white/10 hover:bg-foreground/[0.09] dark:hover:bg-white/[0.12] hover:text-foreground transition-colors">{t}</span>
        ))}
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-500" /> Future Improvements
      </h4>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Resume Builder:</strong> Design and build resumes directly inside the app using premium templates.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Interview Reminders:</strong> Push notifications and calendar integration for upcoming interview slots.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>PDF Export:</strong> Export the complete history and analytical dashboard of your job search to a PDF report.</span></li>
      </ul>
    </div>

    <div className="bg-primary/5 dark:bg-primary/[0.04] backdrop-blur-xl p-6 rounded-2xl border border-primary/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
      <h4 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
        <ExternalLink className="w-5 h-5 text-primary" /> Access ApplyTrack
      </h4>
      <p className="text-base text-muted-foreground mb-6">
        Access ApplyTrack as a native Android APK for an offline-first mobile experience, or open the web app in your browser for desktop access. Source code is available on GitHub.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 w-full max-w-xl mx-auto pt-2">
        <a href={PROJECT_LINKS.applyTrack.apk} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[185px] flex justify-center">
          <Button
            size="lg"
            className="relative overflow-hidden group/modalbtn rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_6px_25px_rgba(59,130,246,0.4)] w-full max-w-[270px] sm:max-w-none h-11 px-3 sm:px-3.5 text-xs sm:text-sm"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/modalbtn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
            <Download className="w-4 h-4 mr-1.5 transition-transform duration-200 group-hover/modalbtn:translate-y-0.5" /> Download APK
          </Button>
        </a>
        {PROJECT_LINKS.applyTrack.website && (
          <a href={PROJECT_LINKS.applyTrack.website} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[185px] flex justify-center">
            <Button
              size="lg"
              className="relative overflow-hidden group/modalbtn rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_6px_25px_rgba(59,130,246,0.4)] w-full max-w-[270px] sm:max-w-none h-11 px-3 sm:px-3.5 text-xs sm:text-sm"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/modalbtn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
              <ExternalLink className="w-4 h-4 mr-1.5 transition-transform duration-200 group-hover/modalbtn:-translate-y-0.5 group-hover/modalbtn:translate-x-0.5" /> Visit Web App
            </Button>
          </a>
        )}
        <a href={PROJECT_LINKS.applyTrack.github} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[185px] flex justify-center">
          <Button
            size="lg"
            variant="outline"
            className="relative rounded-full border border-border/80 dark:border-white/15 bg-secondary/30 hover:bg-primary/10 text-foreground hover:text-primary hover:border-primary/50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_0_18px_rgba(59,130,246,0.2)] group/modalcode font-medium w-full max-w-[270px] sm:max-w-none h-11 px-3 sm:px-3.5 text-xs sm:text-sm"
          >
            <Github className="w-4 h-4 mr-1.5 transition-transform duration-300 ease-out group-hover/modalcode:rotate-12 group-hover/modalcode:scale-110" /> View Source Code
          </Button>
        </a>
      </div>
    </div>
  </div>
);

const HealthcareAppDesc = () => (
  <div className="space-y-8 text-sm text-muted-foreground pb-6">
    <div>
      <h3 className="text-3xl font-bold text-foreground mb-4">Healthcare App — Multi-Portal Telemedicine &amp; Clinic Management Platform</h3>
      <p className="text-base leading-relaxed">
        Clinics and telemedicine services face concurrent appointment double-bookings, fragmented doctor credential verification, timezone drift, and missed patient alerts. Healthcare App unifies <strong>Patient</strong>, <strong>Doctor</strong>, and <strong>Admin</strong> portals inside one cross-platform Flutter application with transactional slot locking, formal appointment lifecycle governance, digital prescriptions, real-time consultation chat, and automated push notifications.
      </p>
      <ul className="mt-3 space-y-2 text-sm list-none">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Three Role-Based Portals:</strong> Dispatches authenticated users via <code>RoleDispatcherScreen</code> across 28+ <code>go_router</code> routes tailored for Patients, Doctors, and Clinic Administrators.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Zero Double-Booking Concurrency Control:</strong> Uses deterministic lock documents (<code>slots/&#123;doctorId&#125;_&#123;yyyyMMddTHHmm&#125;</code>) inside <code>FirebaseFirestore.runTransaction</code> to atomically claim and release slots.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Formal Appointment State Machine:</strong> Enforces legal status transitions (<code>requested → confirmed/rejected/cancelled → inProgress → completed</code>), audit <code>statusHistory</code> appends, UTC ISO-8601 normalization, and a 2-hour patient cancellation lockout.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Event-Driven Push Notifications:</strong> Firebase Cloud Functions (<code>onCreate</code> triggers) dispatch high-priority Android/APNs FCM alerts to user tokens and broadcast new bookings to the <code>admin_notifications</code> topic.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Real-Time Teleconsultation &amp; Presence:</strong> Includes appointment-scoped chat with simulated video call session logging (<code>VIDEO_CALL:&lt;seconds&gt;</code>) and <code>WidgetsBindingObserver</code> online/last-seen presence syncing.</span></li>
      </ul>
    </div>

    <div className="bg-card/30 dark:bg-card/15 backdrop-blur-xl p-6 rounded-2xl border border-border/50 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" /> Key Features
      </h4>
      <div className="space-y-4">
        <div>
          <strong className="text-foreground">Patient Portal &amp; Teleconsultation</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Specialist Discovery &amp; Smart Search:</strong> Browse verified doctors by medical specialty with multi-criteria filtering and smart search.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Atomic Slot Booking &amp; Rescheduling:</strong> Reserve and reschedule time slots with real-time conflict protection (<code>SlotAlreadyBookedException</code>) and localized timezone rendering.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Consultation Chat &amp; Prescriptions Wallet:</strong> Message doctors in real time, log simulated video consultation sessions directly into chat threads, and access issued digital prescriptions.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">Doctor Workspace</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Agenda &amp; Request Approval Queue:</strong> Manage daily appointment schedules, approve or reject incoming requests, and transition consultations through completion.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Digital Prescription Builder:</strong> Create and issue structured prescriptions (<code>DoctorPrescriptionScreen</code>) linked to patient appointments.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Practice Insights &amp; Live Presence:</strong> Track practice metrics while automatically syncing online availability (<code>isOnline</code>/<code>lastSeen</code>) across <code>/users</code> and <code>/doctors</code>.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">Admin Governance &amp; Notifications</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Doctor Verification Desk:</strong> Review and approve doctor credentials before exposing profiles to patients.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Specialty Taxonomy &amp; Platform Analytics:</strong> Manage medical specialties CRUD, monitor platform appointments/users, and receive topic-broadcast admin alerts.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Dual Local &amp; Push Alerts:</strong> Combines Cloud Functions FCM delivery with <code>flutter_local_notifications</code> (with Android Core Library Desugaring enabled).</span></li>
          </ul>
        </div>
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Database className="w-5 h-5 text-purple" /> Architecture &amp; Technical Highlights
      </h4>
      <p className="mb-4 text-base">Feature-first Clean Architecture (<code>features/&#123;admin,appointment,auth,consultation,doctor,notifications,patient&#125;</code>) backed by a centralized Riverpod 2 reactive provider graph and Firebase Cloud Functions:</p>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Reactive State &amp; Dual Repositories:</strong> 960-line Riverpod <code>StreamProvider</code>/<code>Provider</code> graph (<code>app_providers.dart</code>) decoupled behind repository interfaces with dual <code>Firebase*Repository</code> and <code>Mock*Repository</code> implementations.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Serverless Triggers &amp; Local Emulators:</strong> Node.js Cloud Functions (<code>functions/index.js</code>) with <code>firebase.json</code> configured for Cloud Functions deployment, <code>docs/firestore.rules</code>, and Firestore Emulator Suite (<code>8080</code>/<code>4000</code>).</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Field-Level RBAC Security Rules &amp; Testing:</strong> 184-line <code>firestore.rules</code> gating verified-doctor reads, participant-only chat, and <code>diff().affectedKeys().hasOnly(['isRead', 'isDelivered'])</code> patient updates, backed by 9 automated unit and widget test files (~42 test cases covering booking concurrency, state transitions, cancellation rules, and smart search).</span></li>
      </ul>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-teal" /> Tech Stack
      </h4>
      <div className="flex flex-wrap gap-2 mb-2">
        {[
          "Flutter",
          "Dart 3",
          "flutter_riverpod",
          "go_router",
          "Firebase Auth",
          "Cloud Firestore",
          "Firebase Cloud Messaging (FCM)",
          "Firebase Cloud Functions",
          "Firebase Admin SDK",
          "flutter_local_notifications",
          "SharedPreferences",
          "intl",
        ].map((t) => (
          <span key={t} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-foreground/[0.05] dark:bg-white/[0.06] text-foreground/80 dark:text-foreground/85 border border-foreground/10 dark:border-white/10 hover:bg-foreground/[0.09] dark:hover:bg-white/[0.12] hover:text-foreground transition-colors">{t}</span>
        ))}
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-500" /> Future Improvements
      </h4>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Live WebRTC Video Integration:</strong> Replace the simulated call lifecycle in <code>VideoConsultationScreen</code> with Agora or LiveKit WebRTC rooms for real-time audio/video consultations.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Encrypted EHR Attachments:</strong> Add Cloud Storage upload support for lab reports, imaging PDFs, and downloadable prescription PDFs.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Automated Reminder Scheduler:</strong> Add a scheduled Cloud Function cron job to send automated 24-hour and 1-hour pre-appointment reminders.</span></li>
      </ul>
    </div>

    <div className="bg-primary/5 dark:bg-primary/[0.04] backdrop-blur-xl p-6 rounded-2xl border border-primary/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
      <h4 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
        <Smartphone className="w-5 h-5 text-primary" /> Get the App
      </h4>
      <p className="text-base text-muted-foreground mb-6">
        Download the Android APK or explore the GitHub repository to see the 3-portal Riverpod architecture, atomic Firestore slot locking, and Cloud Functions notification pipeline.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto pt-2">
        <a href={PROJECT_LINKS.healthcareApp.apk} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            className="relative overflow-hidden group/modalbtn rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_6px_25px_rgba(59,130,246,0.4)] w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/modalbtn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
            <Download className="w-4 h-4 mr-2 transition-transform duration-200 group-hover/modalbtn:translate-y-0.5" /> Download APK
          </Button>
        </a>
        <a href={PROJECT_LINKS.healthcareApp.github} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            variant="outline"
            className="relative rounded-full border border-border/80 dark:border-white/15 bg-secondary/30 hover:bg-primary/10 text-foreground hover:text-primary hover:border-primary/50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_0_18px_rgba(59,130,246,0.2)] group/modalcode font-medium w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <Github className="w-4 h-4 mr-2 transition-transform duration-300 ease-out group-hover/modalcode:rotate-12 group-hover/modalcode:scale-110" /> View Source Code
          </Button>
        </a>
      </div>
    </div>
  </div>
);

const TradingAppDesc = () => (
  <div className="space-y-8 text-sm text-muted-foreground pb-6">
    <div>
      <h3 className="text-3xl font-bold text-foreground mb-4">Trading App — Real-Time Paper Trading &amp; Market Terminal</h3>
      <p className="text-base leading-relaxed">
        Aspiring retail traders need a realistic environment to practice order execution, portfolio management, and technical chart reading without risking real capital. Trading App delivers a self-contained, real-time stock and asset market terminal with stochastic price simulation, multi-order-type paper trading, live price alerts, and custom high-FPS financial charting built entirely in Flutter and Dart.
      </p>
      <ul className="mt-3 space-y-2 text-sm list-none">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Stochastic Market Feed:</strong> Simulates live market ticks every 1.5 seconds using Geometric Brownian Motion with Box-Muller Gaussian variates, sector volatility, mean-reverting drift, and bid/ask spreads.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Complete Paper Trading Engine:</strong> Executes instant Market orders and price-triggered Limit and Stop-Loss Buy/Sell orders with $1.00 simulated fees, cash escrow, price-improvement refunds, and weighted average cost basis.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Zero-Package Financial Charting:</strong> Renders interactive Candlestick and Line/Area charts, volume histograms, and touch-scrubbing crosshair tooltips with haptics via custom <code>CustomPaint</code> (<code>_FinancialChartPainter</code>).</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Native Platform Polish:</strong> Pairs Swift <code>UiKitView</code> native tab bars and segmented controls on iOS with a dual-<code>SpringSimulation</code> draggable <code>LiquidGlassBottomBar</code> on Android.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Verified Test Coverage:</strong> Backed by 19 automated unit, BLoC (<code>bloc_test</code>), and widget test files (~115 test cases) using a deterministic seeded RNG for reproducible market assertions.</span></li>
      </ul>
    </div>

    <div className="bg-card/30 dark:bg-card/15 backdrop-blur-xl p-6 rounded-2xl border border-border/50 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" /> Key Features
      </h4>
      <div className="space-y-4">
        <div>
          <strong className="text-foreground">Market Data &amp; Interactive Charting</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Live OHLCV Engine:</strong> Streams live ticks, 25-point sliding sparklines, and mutating OHLCV candles across 5 timeframes (<code>1D</code>, <code>1W</code>, <code>1M</code>, <code>3M</code>, <code>1Y</code>).</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Custom Financial Chart:</strong> Switches smoothly between Candlestick and Line/Area views with volume bars and haptic touch-scrubbing crosshairs.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Watchlists &amp; Price Alerts:</strong> Manages custom watchlists and evaluates target-price triggers on every market tick, surfacing a root-overlay <code>InAppAlertBanner</code>.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">Order Execution &amp; Portfolio Ledger</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Multi-Order Ticket:</strong> Supports Market, Limit, and Stop-Loss Buy/Sell orders with buying-power and share-balance validation.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Escrow &amp; Cost-Basis Math:</strong> Reserves cash on pending Buy orders, issues price-improvement refunds on favorable Limit fills, refunds on cancellation, and computes live mark-to-market P&amp;L.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Transaction Ledger &amp; Persistence:</strong> Records full order execution history (<code>TransactionModel</code>) and persists account, portfolio, watchlist, alert, and theme state locally via <code>SharedPreferences</code>.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">Cross-Platform UI &amp; Controls</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Native iOS Swift Bridges:</strong> Embeds native UIKit tab bars and segmented controls directly inside Flutter via <code>UiKitView</code> factories (<code>NativeTabBarFactory</code>, <code>NativeSegmentedControlFactory</code>, <code>NativeSegmentedTabsFactory</code>).</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Spring-Physics Android Navigation:</strong> Implements a draggable liquid-glass lens bottom bar driven by dual <code>SpringSimulation</code> physics.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Adaptive Theming &amp; Settings:</strong> Dedicated <code>SettingsScreen</code> and <code>ThemeCubit</code> with instant light/dark switching and centralized <code>AppHaptics</code>.</span></li>
          </ul>
        </div>
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Database className="w-5 h-5 text-purple" /> Architecture &amp; Technical Highlights
      </h4>
      <p className="mb-4 text-base">Layered BLoC architecture (<code>blocs/</code>, <code>models/</code>, <code>repositories/</code>, <code>services/</code>, <code>views/</code>, <code>core/</code>) with interface-driven repositories and decoupled cross-BLoC stream pipelines:</p>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Cross-BLoC Reactive Pipeline:</strong> Bridges <code>MarketBloc.stream</code> directly into <code>TradingBloc</code> (order matching and live mark-to-market valuation) and <code>AlertsBloc</code> (tick-level price alert evaluation) across 6 BLoCs/Cubits (<code>AuthBloc</code>, <code>MarketBloc</code>, <code>TradingBloc</code>, <code>WatchlistBloc</code>, <code>AlertsBloc</code>, <code>ThemeCubit</code>) monitored by <code>AppBlocObserver</code>.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Interface-Driven Repositories:</strong> Abstracts all data and persistence behind 5 contracts (<code>IAuthRepository</code>, <code>IMarketRepository</code>, <code>ITradingRepository</code>, <code>IWatchlistRepository</code>, <code>IAlertsRepository</code>) backed by <code>LocalStorageService</code> (<code>SharedPreferences</code>) and <code>SimulatedExchangeDataSource</code>.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Deterministic Testing &amp; Custom Rendering:</strong> Uses an injectable <code>randomSeed</code> in the GBM market engine for repeatable <code>bloc_test</code> and <code>flutter_test</code> suites, and eliminates third-party charting dependencies with custom Canvas painting and native Swift PlatformViews.</span></li>
      </ul>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-teal" /> Tech Stack
      </h4>
      <div className="flex flex-wrap gap-2 mb-2">
        {[
          "Flutter",
          "Dart 3",
          "flutter_bloc",
          "Equatable",
          "SharedPreferences",
          "CustomPaint (Canvas)",
          "Swift (UiKitView PlatformViews)",
          "Cupertino Icons",
          "bloc_test",
          "flutter_test",
          "flutter_lints",
        ].map((t) => (
          <span key={t} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-foreground/[0.05] dark:bg-white/[0.06] text-foreground/80 dark:text-foreground/85 border border-foreground/10 dark:border-white/10 hover:bg-foreground/[0.09] dark:hover:bg-white/[0.12] hover:text-foreground transition-colors">{t}</span>
        ))}
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-500" /> Future Improvements
      </h4>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Live Market Data Adapter:</strong> Swap <code>SimulatedExchangeDataSource</code> behind <code>IMarketRepository</code> with a real-time WebSocket market feed (e.g., Polygon.io or Alpaca) for live equities/crypto quotes.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Technical Indicators Overlay:</strong> Extend <code>_FinancialChartPainter</code> with toggleable SMA/EMA moving averages, Bollinger Bands, and RSI sub-charts.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Cloud Account Sync:</strong> Add remote backend persistence behind the existing repository interfaces to synchronize portfolios, watchlists, and triggered alerts across devices.</span></li>
      </ul>
    </div>

    <div className="bg-primary/5 dark:bg-primary/[0.04] backdrop-blur-xl p-6 rounded-2xl border border-primary/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
      <h4 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
        <Smartphone className="w-5 h-5 text-primary" /> Explore the Project
      </h4>
      <p className="text-base text-muted-foreground mb-6">
        Explore the source code on GitHub to inspect the custom Canvas candlestick painter, Geometric Brownian Motion tick engine, and multi-BLoC paper-trading architecture.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto pt-2">
        <a href={PROJECT_LINKS.tradingApp.apk} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            className="relative overflow-hidden group/modalbtn rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_6px_25px_rgba(59,130,246,0.4)] w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/modalbtn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
            <Download className="w-4 h-4 mr-2 transition-transform duration-200 group-hover/modalbtn:translate-y-0.5" /> Download APK
          </Button>
        </a>
        <a href={PROJECT_LINKS.tradingApp.github} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            variant="outline"
            className="relative rounded-full border border-border/80 dark:border-white/15 bg-secondary/30 hover:bg-primary/10 text-foreground hover:text-primary hover:border-primary/50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_0_18px_rgba(59,130,246,0.2)] group/modalcode font-medium w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <Github className="w-4 h-4 mr-2 transition-transform duration-300 ease-out group-hover/modalcode:rotate-12 group-hover/modalcode:scale-110" /> View Source Code
          </Button>
        </a>
      </div>
    </div>
  </div>
);

const PulseGridDesc = () => (
  <div className="space-y-8 text-sm text-muted-foreground pb-6">
    <div>
      <h3 className="text-3xl font-bold text-foreground mb-4">PulseGrid — Offline-First Emergency Incident Coordination Platform</h3>
      <p className="text-base leading-relaxed">
        Emergency response teams frequently operate in low-connectivity or zero-signal field zones where cloud-only trackers break down. PulseGrid provides an offline-first incident reporting, responder dispatch, and field resource coordination platform backed by a relational SQLite single source of truth and transactional Cloud Firestore synchronization.
      </p>
      <ul className="mt-3 space-y-2 text-sm list-none">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Relational SQLite SSOT:</strong> Persists incidents, assignments, resource logs, activity events, and sync operations across 5 normalized tables (<code>PRAGMA foreign_keys = ON</code>, 7 indexes) with reactive <code>onTableChanged</code> UI streams.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Resilient Sync Queue:</strong> Prioritizes <code>PENDING</code> operations ahead of <code>FAILED</code> ones to avoid head-of-line blocking, enforces a concurrency guard, and applies capped exponential backoff (<code>min(2^(retry-1), 60s)</code>).</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Transactional Conflict Resolution:</strong> Resolves concurrent offline edits inside Firestore <code>runTransaction</code> using <code>deleted_incidents/&#123;id&#125;</code> Delete-Always-Wins tombstones and UTC Last-Write-Wins with optimistic <code>version</code> tie-breaking.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Formal RBAC &amp; Lifecycle State Machine:</strong> Enforces sequential transitions (<code>New → Assigned → In Progress → Resolved → Closed</code>) with Coordinator-only reopen and strict Responder handoff permissions.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Verified SQLite Test Suite:</strong> Covered by 33 unit and widget test files (~161 test cases) running against in-memory SQLite via <code>sqflite_common_ffi</code>.</span></li>
      </ul>
    </div>

    <div className="bg-card/30 dark:bg-card/15 backdrop-blur-xl p-6 rounded-2xl border border-border/50 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" /> Key Features
      </h4>
      <div className="space-y-4">
        <div>
          <strong className="text-foreground">Offline-First Incident &amp; Sync Engine</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Zero-Connectivity Operation:</strong> Full create, edit, assignment, and resource logging offline with automatic background reconciliation once connectivity resumes (<code>connectivity_plus</code>).</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Scoped Real-Time Listeners:</strong> Combines global Firestore <code>snapshots()</code> with <code>ScopedIncidentSubscription</code> per incident detail screen plus live <code>/users</code> profile/stats sync.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Cross-Device Photo Sync (<code>PhotoFileResolver</code>):</strong> Survives iOS sandbox container UUID changes, Base64-encodes photos capped at <code>750,000</code> chars under Firestore&apos;s 1 MiB limit, and deduplicates remote downloads.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">Dispatch Governance &amp; Field Tools</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Role-Based Access Control:</strong> Distinct permissions for <strong>Coordinators</strong> (full dispatch, reassignment, close/reopen), <strong>Responders</strong> (report &amp; update assigned incidents), and <strong>Viewers</strong> (read-only dashboard).</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Resource Logging &amp; Audit Trail:</strong> Tracks supplies (<code>Water</code>, <code>First Aid Kits</code>, <code>Oxygen</code>, <code>Blankets</code>, <code>Fuel</code>, custom items) with per-incident aggregation and immutable <code>activity_events</code> logs.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>GPS &amp; Tactical UI:</strong> Integrates GPS capture + reverse geocoding (<code>geolocator</code>, <code>geocoding</code>), pan/zoom <code>AppImageViewer</code>, and a custom <code>SpringSimulation</code> <code>FloatingIslandNavBar</code>.</span></li>
          </ul>
        </div>
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Database className="w-5 h-5 text-purple" /> Architecture &amp; Technical Highlights
      </h4>
      <p className="mb-4 text-base">Feature-first Clean Architecture (<code>features/&#123;auth,dashboard,incidents,profile,resources,sync&#125;</code>) with <code>flutter_bloc</code>, <code>get_it</code> dependency injection, and local-SSOT SQLite persistence:</p>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>State Management &amp; DI:</strong> Separates business state across <code>AuthBloc</code>, <code>IncidentBloc</code>, <code>SyncBloc</code>, <code>ResourceCubit</code>, <code>ThemeCubit</code>, and <code>AppPreferencesCubit</code>, wired via <code>injection_container.dart</code>.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Domain State Machine &amp; Tombstones:</strong> <code>IncidentStateMachine</code> validates every status transition and increments optimistic <code>version + 1</code>, while <code>FirestoreRemoteDataSourceImpl</code> enforces <code>IncidentRemotelyDeletedException</code> via delete tombstones.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Automated Verification &amp; Rules:</strong> Backed by <code>firestore.rules</code> (authenticated coordination + owner-scoped <code>/users/&#123;userId&#125;</code> writes) and 33 test files (<code>app_database_test.dart</code>, <code>sync_engine_test.dart</code>, <code>sync_queue_manager_test.dart</code>, <code>incident_state_machine_test.dart</code>, <code>incident_permissions_test.dart</code>).</span></li>
      </ul>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-teal" /> Tech Stack
      </h4>
      <div className="flex flex-wrap gap-2 mb-2">
        {[
          "Flutter",
          "Dart 3",
          "flutter_bloc",
          "Equatable",
          "GetIt",
          "SQLite (sqflite)",
          "Firebase Auth",
          "Cloud Firestore",
          "connectivity_plus",
          "geolocator",
          "geocoding",
          "image_picker",
          "sqflite_common_ffi",
        ].map((t) => (
          <span key={t} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-foreground/[0.05] dark:bg-white/[0.06] text-foreground/80 dark:text-foreground/85 border border-foreground/10 dark:border-white/10 hover:bg-foreground/[0.09] dark:hover:bg-white/[0.12] hover:text-foreground transition-colors">{t}</span>
        ))}
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-500" /> Future Improvements
      </h4>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Interactive Incident Map View:</strong> Plot active incidents and responder coordinates on a live clustered map with severity pins and geofenced dispatch zones.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Push Dispatch Alerts (FCM):</strong> Add Cloud Functions triggers to send immediate push notifications to responders upon assignment or severity escalation.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Cloud Storage Media Offloading:</strong> Migrate field photo syncing from Base64 Firestore payloads to Firebase Cloud Storage with resumable uploads for high-resolution imagery.</span></li>
      </ul>
    </div>

    <div className="bg-primary/5 dark:bg-primary/[0.04] backdrop-blur-xl p-6 rounded-2xl border border-primary/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
      <h4 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
        <Smartphone className="w-5 h-5 text-primary" /> Get the App
      </h4>
      <p className="text-base text-muted-foreground mb-6">
        Download the Android APK or inspect the GitHub repository to explore the offline-first SQLite sync engine, transactional conflict resolution, and 33 automated test suites.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto pt-2">
        <a href={PROJECT_LINKS.pulseGrid.apk} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            className="relative overflow-hidden group/modalbtn rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_6px_25px_rgba(59,130,246,0.4)] w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/modalbtn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
            <Download className="w-4 h-4 mr-2 transition-transform duration-200 group-hover/modalbtn:translate-y-0.5" /> Download APK
          </Button>
        </a>
        <a href={PROJECT_LINKS.pulseGrid.github} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            variant="outline"
            className="relative rounded-full border border-border/80 dark:border-white/15 bg-secondary/30 hover:bg-primary/10 text-foreground hover:text-primary hover:border-primary/50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_0_18px_rgba(59,130,246,0.2)] group/modalcode font-medium w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <Github className="w-4 h-4 mr-2 transition-transform duration-300 ease-out group-hover/modalcode:rotate-12 group-hover/modalcode:scale-110" /> View Source Code
          </Button>
        </a>
      </div>
    </div>
  </div>
);

const ShoppingAppDesc = () => (
  <div className="space-y-8 text-sm text-muted-foreground pb-6">
    <div>
      <h3 className="text-3xl font-bold text-foreground mb-4">Shopping App — Cross-Platform Consumer Storefront &amp; Cloud Sync</h3>
      <p className="text-base leading-relaxed">
        Consumer shopping apps must deliver instant catalog browsing even for guest users while seamlessly preserving carts, wishlists, and orders once a shopper signs in. Shopping App combines a bundled 50-product storefront with <code>UserDataSyncService</code> guest-to-authenticated Cloud Firestore migration, offline-resilient order cancellation, and a Vercel/Brevo serverless OTP password reset pipeline.
      </p>
      <ul className="mt-3 space-y-2 text-sm list-none">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Bundled 50-Item Catalog &amp; Discovery:</strong> Instant local JSON catalog across categories (Electronics, Fashion, Home &amp; Living, Books &amp; Stationery, Health &amp; Fitness, Beauty &amp; Grooming) with real-time search, category chips, price sorting, and adaptive responsive grids.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Guest-to-Auth Cloud Migration:</strong> <code>UserDataSyncService</code> listens to <code>FirebaseAuth.authStateChanges()</code> and coordinates <code>CartProvider</code>, <code>WishlistProvider</code>, <code>AddressProvider</code>, and <code>OrderProvider</code> to migrate local guest data into UID-scoped Firestore collections.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Order Deduplication &amp; Offline Cancellations:</strong> Normalizes order IDs across optimistic local inserts and Firestore snapshot streams to prevent duplicate rows, and persists cancelled order IDs locally while syncing via <code>SetOptions(merge: true)</code>.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Serverless OTP Password Reset:</strong> Vercel CommonJS endpoints (<code>send-reset-otp.js</code>, <code>verify-reset-otp.js</code>) protected by <code>x-app-security-token</code> enforce 60s cooldowns, 5-attempt ceilings, and 10-minute expiry using Brevo and <code>firebase-admin</code>.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Verified Test Suite:</strong> Backed by 14 unit and widget test files (~66 test cases) validating cart math, integer-paisa currency formatting, phone validation, catalog JSON integrity, wishlist, addresses, and responsive grids.</span></li>
      </ul>
    </div>

    <div className="bg-card/30 dark:bg-card/15 backdrop-blur-xl p-6 rounded-2xl border border-border/50 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" /> Key Features
      </h4>
      <div className="space-y-4">
        <div>
          <strong className="text-foreground">Storefront, Cart &amp; Discovery</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Adaptive Product Grid &amp; Curated Collections:</strong> Dynamically adjusts grid density and expands single-item rows into full-width cards alongside curated collection views.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Partitioned Persistent Cart &amp; Wishlist:</strong> Isolates local cart/wishlist storage per user (<code>cart_&lt;uid&gt;</code> vs. <code>cart_guest</code>), enforces quantity clamping, and syncs to Firestore on login.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Cross-Platform Navigation UI:</strong> Pairs native iOS SwiftUI tab bar styling with custom Android navigation and frosted-glass app bars.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">Checkout, Addresses &amp; Order Tracking</strong>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Multi-Address Book:</strong> Dedicated address management screen supporting up to 5 saved addresses with default selection and 11-digit Pakistani mobile validation (<code>03XXXXXXXXX</code>).</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>COD Checkout &amp; Active Orders Carousel:</strong> Integer-paisa subtotal/delivery/total calculation (<code>subtotalPaisa</code>, <code>deliveryPaisa</code>, <code>totalPaisa</code>), live order tracking, and an active orders carousel on the account screen.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Hardened Auth &amp; Cancellation UX:</strong> Auth forms enforce loading guards, back-navigation cancellation, and keystroke-only error clearing; orders support self-cancellation while strictly blocking hard deletes (<code>delete: if false</code>).</span></li>
          </ul>
        </div>
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Database className="w-5 h-5 text-purple" /> Architecture &amp; Technical Highlights
      </h4>
      <p className="mb-4 text-base">Layered Flutter <code>Provider</code> architecture (<code>models/</code>, <code>providers/</code>, <code>services/</code>, <code>views/</code>, <code>widgets/</code>) paired with UID-scoped Cloud Firestore rules and a Vercel serverless auth backend:</p>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Synchronized Provider Graph:</strong> Coordinates 7 providers via <code>UserDataSyncService</code> using <code>addPostFrameCallback</code> to safely sync auth transitions without build-phase <code>notifyListeners()</code> violations.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>UID-Scoped Security Rules (<code>firestore.rules</code>):</strong> Isolates <code>users/&#123;userId&#125;</code> subcollections (<code>addresses/</code>, <code>cart/</code>, <code>wishlist/</code>, <code>orders/</code>), validates integer-paisa fields on order creation, blocks order deletion, and denies all client access to <code>_auth_resets/&#123;email&#125;</code>.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Serverless OTP Backend (<code>backend/</code>):</strong> CommonJS Vercel functions using <code>firebase-admin</code> (v12), <code>@getbrevo/brevo</code> (v2), and shared-secret header verification (<code>lib/security.js</code>).</span></li>
      </ul>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-teal" /> Tech Stack
      </h4>
      <div className="flex flex-wrap gap-2 mb-2">
        {[
          "Flutter",
          "Dart 3",
          "Provider",
          "Firebase Auth",
          "Cloud Firestore",
          "SharedPreferences",
          "Node.js",
          "Vercel Serverless",
          "Firebase Admin SDK",
          "Brevo API",
          "http",
          "intl",
        ].map((t) => (
          <span key={t} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-foreground/[0.05] dark:bg-white/[0.06] text-foreground/80 dark:text-foreground/85 border border-foreground/10 dark:border-white/10 hover:bg-foreground/[0.09] dark:hover:bg-white/[0.12] hover:text-foreground transition-colors">{t}</span>
        ))}
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-500" /> Future Improvements
      </h4>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Remote Cloud Catalog &amp; Admin Sync:</strong> Migrate the bundled 50-item JSON catalog to live Cloud Firestore collections with real-time stock quantities.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Online Payment Gateway:</strong> Add card and mobile-wallet checkout alongside the current Cash-on-Delivery flow.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Push Order Updates (FCM):</strong> Integrate Firebase Cloud Messaging to notify shoppers when order status updates occur.</span></li>
      </ul>
    </div>

    <div className="bg-primary/5 dark:bg-primary/[0.04] backdrop-blur-xl p-6 rounded-2xl border border-primary/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
      <h4 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
        <Smartphone className="w-5 h-5 text-primary" /> Get the App
      </h4>
      <p className="text-base text-muted-foreground mb-6">
        Download the Android APK or browse the GitHub repository to explore the guest-to-account Firestore sync service, order deduplication logic, and Vercel/Brevo OTP backend.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto pt-2">
        <a href={PROJECT_LINKS.shoppingApp.apk} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            className="relative overflow-hidden group/modalbtn rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_6px_25px_rgba(59,130,246,0.4)] w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/modalbtn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
            <Download className="w-4 h-4 mr-2 transition-transform duration-200 group-hover/modalbtn:translate-y-0.5" /> Download APK
          </Button>
        </a>
        <a href={PROJECT_LINKS.shoppingApp.github} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            variant="outline"
            className="relative rounded-full border border-border/80 dark:border-white/15 bg-secondary/30 hover:bg-primary/10 text-foreground hover:text-primary hover:border-primary/50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_0_18px_rgba(59,130,246,0.2)] group/modalcode font-medium w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <Github className="w-4 h-4 mr-2 transition-transform duration-300 ease-out group-hover/modalcode:rotate-12 group-hover/modalcode:scale-110" /> View Source Code
          </Button>
        </a>
      </div>
    </div>
  </div>
);

const AiBillOptimizerDesc = () => (
  <div className="space-y-8 text-sm text-muted-foreground pb-6">
    <div>
      <h3 className="text-3xl font-bold text-foreground mb-2">AI Bill Optimizer</h3>
      <p className="text-xs text-muted-foreground mb-4 flex items-center gap-1.5">
        <GraduationCap className="w-4 h-4 text-primary shrink-0" />
        Final Year Project (FYP 2026) &mdash; Sir Syed University of Engineering and Technology (SSUET)
      </p>
      <p className="text-base leading-relaxed">
        Bridging the gap between unpredictable energy costs and consumer awareness through Seasonal Intelligence and Predictive Analytics. In Pakistan's volatile energy landscape, consumers often struggle with "bill shock" due to complex slab-based tariffs and seasonal spikes. This project serves as a sophisticated Energy Intelligence System that understands user behavior — not just tracks data.
      </p>
    </div>

    <div className="bg-card/30 dark:bg-card/15 backdrop-blur-xl p-6 rounded-2xl border border-border/50 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Brain className="w-5 h-5 text-primary" /> The AI Engine: Multi-Model Intelligence
      </h4>
      <div className="space-y-5">
        <div>
          <strong className="text-foreground">1. Seasonal Bill Predictor (Long-Term)</strong>
          <p className="mt-1 mb-2 text-sm">Powered by <strong>Random Forest Regression</strong>, analyzing monthly consumption patterns against the PRECON dataset.</p>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>KNN Archetype Matching:</strong> Identifies a user's "Energy Twin" by comparing their usage signature against real-world Pakistani households.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Seasonal Scaling:</strong> Dynamically adjusts appliance weights (HVAC vs. Refrigeration) based on monthly thermal coefficients for Pakistan's climate.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Recency-Weighted Calibration:</strong> Exponential decay algorithm ensures lifestyle changes are reflected in predictions faster than old, irrelevant data.</span></li>
          </ul>
        </div>
        <div>
          <strong className="text-foreground">2. 24-Hour Load Forecaster (Short-Term)</strong>
          <p className="mt-1 mb-2 text-sm">Powered by a <strong>Bidirectional LSTM (Bi-LSTM)</strong> network for daily forecasting.</p>
          <ul className="mt-2 space-y-2 ml-1 text-sm list-none">
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Sequential Learning:</strong> Analyzes the last 48 hours of usage to predict consumption spikes for the next 24 hours.</span></li>
            <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" /> <span><strong>Layer Normalization:</strong> Handles high variance in residential load data, providing a "Pre-Warning" before users hit peak-hour thresholds.</span></li>
          </ul>
        </div>
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-500" /> Key Technical Modules
      </h4>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>NEPRA Tariff Engine:</strong> Custom-built logic with Slab-Logic Awareness, FPA, Quarter Tariff Adjustments, and Electricity Duty for near-100% accurate bill estimates.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>Consumption Simulator:</strong> A "Digital Twin" for your home — simulate unit consumption over a custom period and stress-test individual appliances to see their immediate cost impact.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 shrink-0" /><span><strong>PRECON Dataset:</strong> Grounded in the first-of-its-kind Pakistani residential electricity dataset, ensuring models are culturally and geographically relevant.</span></li>
      </ul>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-teal" /> Architecture & Tech Stack
      </h4>
      <p className="mb-4 text-base">A decoupled, scalable architecture designed for high performance:</p>
      <ul className="space-y-3 mb-6">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-teal mt-2 shrink-0" /><span><strong>Backend:</strong> Flask (Python) as the API gateway, orchestrating TensorFlow/Keras models and logic engines.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-teal mt-2 shrink-0" /><span><strong>Frontend:</strong> Premium dark-theme dashboard built with HTML5/CSS3, using Chart.js for real-time visualization of load curves.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-teal mt-2 shrink-0" /><span><strong>Database:</strong> Firebase Firestore for real-time cloud sync, acting as the "AI Memory" for user profiles and historical trends.</span></li>
      </ul>
      <div className="flex flex-wrap gap-2 mb-2">
        {["Python", "Flask", "TensorFlow / Keras", "Random Forest", "Bi-LSTM", "Firebase", "Chart.js", "PRECON Dataset"].map(t => (
          <span key={t} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-foreground/[0.05] dark:bg-white/[0.06] text-foreground/80 dark:text-foreground/85 border border-foreground/10 dark:border-white/10 hover:bg-foreground/[0.09] dark:hover:bg-white/[0.12] hover:text-foreground transition-colors">{t}</span>
        ))}
      </div>
    </div>

    <div>
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Cpu className="w-5 h-5 text-purple" /> Future Roadmap
      </h4>
      <ul className="space-y-3">
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>IoT Integration:</strong> Real-time data fetching via smart meters (ESP32/Arduino).</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Solar ROI Calculator:</strong> Predict savings by switching to solar based on the AI-calculated load profile.</span></li>
        <li className="flex gap-3"><div className="w-1.5 h-1.5 rounded-full bg-purple mt-2 shrink-0" /><span><strong>Mobile App:</strong> Expanding the mobile ecosystem for on-the-go energy management.</span></li>
      </ul>
    </div>

    <div className="bg-primary/5 dark:bg-primary/[0.04] backdrop-blur-xl p-6 rounded-2xl border border-primary/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)]">
      <h4 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" /> Quick User Guide
      </h4>
      <ol className="list-decimal list-inside space-y-2 text-sm">
        <li><strong>Sign In:</strong> Log in with email &amp; password or Google Sign-In.</li>
        <li><strong>Setup Profile:</strong> Enter household details (rooms, appliances) and optionally add historical bill records for better accuracy.</li>
        <li><strong>View Predictions:</strong> See your AI-generated seasonal bill estimate, Energy Twin match, and slab cost breakdown.</li>
        <li><strong>24-Hour Load Forecast:</strong> Check hourly consumption predictions to avoid peak-hour overages.</li>
        <li><strong>Simulate Appliances:</strong> Toggle appliances in the Simulator to instantly see the impact on your monthly bill.</li>
      </ol>
      <div className="mt-6 pt-6 border-t border-primary/10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto">
        <a href={PROJECT_LINKS.billOptimizer.website} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            className="relative overflow-hidden group/modalbtn rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_6px_25px_rgba(59,130,246,0.4)] w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/modalbtn:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
            <ExternalLink className="w-4 h-4 mr-2 transition-transform duration-200 group-hover/modalbtn:-translate-y-0.5 group-hover/modalbtn:translate-x-0.5" /> Open Website
          </Button>
        </a>
        <a href={PROJECT_LINKS.billOptimizer.github} target="_blank" rel="noreferrer" className="w-full sm:w-auto sm:flex-1 sm:max-w-[210px] flex justify-center">
          <Button
            size="lg"
            variant="outline"
            className="relative rounded-full border border-border/80 dark:border-white/15 bg-secondary/30 hover:bg-primary/10 text-foreground hover:text-primary hover:border-primary/50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_0_18px_rgba(59,130,246,0.2)] group/modalcode font-medium w-full max-w-[270px] sm:max-w-none h-11 px-5 text-sm"
          >
            <Github className="w-4 h-4 mr-2 transition-transform duration-300 ease-out group-hover/modalcode:rotate-12 group-hover/modalcode:scale-110" /> View Source Code
          </Button>
        </a>
      </div>
    </div>
  </div>
);

function OverlayScrollbar({
  scrollRef,
  className = "",
  resetKey,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  className?: string;
  resetKey?: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startY: number;
    startScrollTop: number;
  }>({ dragging: false, startY: 0, startScrollTop: 0 });
  const [visible, setVisible] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [scrollable, setScrollable] = useState(false);

  const scheduleHide = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (!dragStateRef.current.dragging) {
        setVisible(false);
      }
    }, 1500);
  };

  const syncThumb = (show = false) => {
    const el = scrollRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!el || !track || !thumb) return;

    const { scrollTop, scrollHeight, clientHeight } = el;
    const canScroll = scrollHeight > clientHeight + 2;
    setScrollable(canScroll);
    if (!canScroll) {
      setVisible(false);
      return;
    }

    const trackHeight = track.clientHeight;
    if (trackHeight <= 0) return;

    const thumbHeight = Math.max(36, (clientHeight / scrollHeight) * trackHeight);
    const maxScrollTop = scrollHeight - clientHeight;
    const maxThumbTop = Math.max(1, trackHeight - thumbHeight);
    const thumbTop = maxScrollTop > 0 ? (scrollTop / maxScrollTop) * maxThumbTop : 0;

    thumb.style.height = `${thumbHeight}px`;
    thumb.style.transform = `translate3d(0, ${thumbTop}px, 0)`;

    if (show) {
      setVisible(true);
      scheduleHide();
    }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => syncThumb(true);
    el.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => syncThumb(false));
    ro.observe(el);
    if (el.firstElementChild) {
      ro.observe(el.firstElementChild);
    }

    syncThumb(false);

    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [resetKey]);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
    };
    setDragging(true);
    setVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
  };

  const handleThumbPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return;
    const el = scrollRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!el || !track || !thumb) return;

    const maxScrollTop = el.scrollHeight - el.clientHeight;
    const maxThumbTop = Math.max(1, track.clientHeight - thumb.clientHeight);
    const deltaY = e.clientY - dragStateRef.current.startY;
    const nextScrollTop = dragStateRef.current.startScrollTop + (deltaY / maxThumbTop) * maxScrollTop;
    el.scrollTop = Math.min(maxScrollTop, Math.max(0, nextScrollTop));
  };

  const handleThumbPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return;
    dragStateRef.current.dragging = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    scheduleHide();
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!el || !track || !thumb || e.target === thumb) return;

    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top - thumb.clientHeight / 2;
    const maxThumbTop = Math.max(1, track.clientHeight - thumb.clientHeight);
    const ratio = Math.min(1, Math.max(0, clickY / maxThumbTop));
    el.scrollTop = ratio * (el.scrollHeight - el.clientHeight);
    setVisible(true);
    scheduleHide();
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={handleTrackPointerDown}
      onMouseEnter={() => {
        if (scrollable) {
          setVisible(true);
          if (hideTimerRef.current !== null) {
            window.clearTimeout(hideTimerRef.current);
          }
        }
      }}
      onMouseLeave={() => {
        if (!dragStateRef.current.dragging) {
          scheduleHide();
        }
      }}
      className={`pointer-events-auto absolute right-1.5 top-16 bottom-4 w-2.5 z-30 select-none transition-opacity duration-300 ${
        scrollable && (visible || dragging) ? "opacity-100" : "opacity-0"
      } ${className}`}
    >
      <div
        ref={thumbRef}
        onPointerDown={handleThumbPointerDown}
        onPointerMove={handleThumbPointerMove}
        onPointerUp={handleThumbPointerUp}
        onPointerCancel={handleThumbPointerUp}
        className={`w-1.5 mx-auto rounded-full touch-none transition-colors duration-150 ${
          dragging
            ? "bg-primary/90 cursor-grabbing w-2"
            : "bg-foreground/30 dark:bg-white/30 hover:bg-primary/75 cursor-grab"
        }`}
      />
    </div>
  );
}

function ProjectModal({
  project,
  navDirection = 0,
  onClose,
  onNavigate
}: {
  project: any;
  navDirection?: number;
  onClose: () => void;
  onNavigate?: (dir: 'next' | 'prev') => void;
}) {
  const [currentImage, setCurrentImage] = useState(0);
  const [direction, setDirection] = useState(0);
  const [prevProjectTitle, setPrevProjectTitle] = useState(project?.title);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);
  const desktopScrollRef = useRef<HTMLDivElement | null>(null);

  // Synchronously reset image index and direction when project changes
  // to prevent old index bleed and aggressive jump transitions
  if (project?.title !== prevProjectTitle) {
    setPrevProjectTitle(project?.title);
    setCurrentImage(0);
    setDirection(0);
  }

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  // Reset scroll when project changes
  useEffect(() => {
    const scrollableElements = document.querySelectorAll('.modal-scroll-area');
    scrollableElements.forEach(el => {
      el.scrollTop = 0;
    });
  }, [project?.title]);

  // Predictive Image Preload Algorithm:
  // Proactively loads adjacent images into the browser cache
  useEffect(() => {
    if (!project?.images || project.images.length === 0) return;
    const total = project.images.length;
    const toPreload = [
      (currentImage + 1) % total,
      (currentImage + 2) % total,
      (currentImage - 1 + total) % total,
    ];
    toPreload.forEach((idx) => {
      const img = new Image();
      img.src = project.images[idx];
    });
  }, [currentImage, project]);

  if (!project) return null;

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentImage((prev) => (prev + newDirection + project.images.length) % project.images.length);
  };

  const slideVariants: any = {
    enter: (dir: number) => ({
      x: dir > 0 ? 80 : dir < 0 ? -80 : 0,
      opacity: 0,
      scale: 0.94,
      filter: "blur(4px)",
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        x: { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const },
        scale: { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const },
        opacity: { duration: 0.32, ease: "easeOut" },
        filter: { duration: 0.32, ease: "easeOut" },
      },
    },
    exit: (dir: number) => ({
      zIndex: 0,
      x: dir < 0 ? 80 : dir > 0 ? -80 : 0,
      opacity: 0,
      scale: 0.94,
      filter: "blur(4px)",
      transition: {
        x: { duration: 0.38, ease: [0.16, 1, 0.3, 1] as const },
        scale: { duration: 0.38, ease: [0.16, 1, 0.3, 1] as const },
        opacity: { duration: 0.28, ease: "easeIn" },
        filter: { duration: 0.28, ease: "easeIn" },
      },
    }),
  };

  return (
    <div
      className="pointer-events-auto relative w-full max-w-6xl h-[90vh] h-[90dvh] max-h-full bg-white/55 dark:bg-black/50 backdrop-blur-2xl rounded-3xl border border-white/50 dark:border-white/15 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-1px_1px_rgba(255,255,255,0.05)] overflow-hidden"
    >
          <OverlayScrollbar scrollRef={mobileScrollRef} resetKey={project?.title} className="md:hidden" />
          <div
            ref={mobileScrollRef}
            className="modal-scroll-area w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden touch-pan-y flex flex-col md:flex-row"
          >
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-1.5 sm:gap-2">
            {onNavigate && (
              <>
                <button
                  onClick={() => onNavigate('prev')}
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/40 dark:bg-white/10 hover:bg-white/60 dark:hover:bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/40 dark:border-white/15 shadow-sm hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 group/navprev text-foreground"
                  title="Previous Project"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover/navprev:-translate-x-0.5" />
                </button>
                <button
                  onClick={() => onNavigate('next')}
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/40 dark:bg-white/10 hover:bg-white/60 dark:hover:bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/40 dark:border-white/15 shadow-sm hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 group/navnext text-foreground"
                  title="Next Project"
                >
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover/navnext:translate-x-0.5" />
                </button>
                <div className="w-px h-5 sm:h-6 bg-white/20 dark:bg-white/10 mx-0.5 sm:mx-1" />
              </>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 sm:w-10 sm:h-10 bg-white/40 dark:bg-white/10 hover:bg-white/60 dark:hover:bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/40 dark:border-white/15 hover:border-rose-500/50 hover:text-rose-500 shadow-sm hover:shadow-[0_0_15px_rgba(244,63,94,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 group/navclose text-foreground"
              title="Close"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover/navclose:rotate-90" />
            </button>
          </div>

          {/* Image Slider - Pure Translucent iOS Liquid Glass Stage with Fluid Width Transition */}
          {project.images && project.images.length > 0 && (() => {
            const isLandscape = Boolean(project.landscapeImages || (project.title === "ApplyTrack" && currentImage >= 8));

            return (
              <div className={`group w-full ${isLandscape ? "md:w-[50%] lg:w-[52%] min-h-[220px]" : "md:w-[45%] lg:w-[40%] min-h-[62vh] min-h-[62dvh]"} pt-14 pb-4 md:bg-white/10 md:dark:bg-white/[0.03] relative flex flex-col items-center justify-center px-3 sm:px-6 md:p-6 md:min-h-0 border-b md:border-b-0 md:border-r border-white/20 dark:border-white/10 shrink-0 select-none overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`}>
                <div className={`relative w-full ${isLandscape ? "h-[22vh] min-h-[175px] max-w-xl lg:max-w-2xl px-2 sm:px-4" : "h-[56vh] h-[56dvh] min-h-[400px] md:min-h-0 max-w-md px-2 sm:px-4"} md:h-[60vh] flex items-center justify-center mx-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={project.title}
                      initial={{
                        opacity: 0,
                        scale: 0.94,
                        filter: "blur(6px)",
                        y: navDirection !== 0 ? 10 : 0,
                      }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        filter: "blur(0px)",
                        y: 0,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.94,
                        filter: "blur(6px)",
                        y: navDirection !== 0 ? -10 : 0,
                      }}
                      transition={{
                        duration: 0.38,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="w-full h-full flex items-center justify-center relative"
                    >
                      <AnimatePresence initial={false} custom={direction}>
                        <motion.img
                          key={currentImage}
                          custom={direction}
                          variants={slideVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          drag="x"
                          dragConstraints={{ left: 0, right: 0 }}
                          dragElastic={0.2}
                          onDragEnd={(_e, { offset, velocity }) => {
                            const swipe = Math.abs(offset.x) * velocity.x;
                            if (offset.x < -40 || swipe < -800) {
                              paginate(1);
                            } else if (offset.x > 40 || swipe > 800) {
                              paginate(-1);
                            }
                          }}
                          src={project.images[currentImage]}
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                          className="absolute m-auto inset-0 max-w-full max-h-full object-contain border border-white/40 dark:border-white/15 rounded-2xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.08),0_10px_20px_-3px_rgba(0,0,0,0.18),0_18px_24px_-6px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_8px_-1px_rgba(0,0,0,0.35),0_12px_24px_-3px_rgba(0,0,0,0.65),0_20px_28px_-6px_rgba(0,0,0,0.45)] cursor-grab active:cursor-grabbing"
                          style={{
                            imageRendering: "high-quality" as any,
                            WebkitBackfaceVisibility: "hidden",
                            transform: "translateZ(0)",
                            willChange: "transform, opacity, filter",
                          }}
                          alt={`${project.title} - High-resolution application screenshot ${currentImage + 1} of ${project.images.length}`}
                        />
                      </AnimatePresence>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Unified Bottom Controls Bar: Prev Button, Dot Indicators, Next Button */}
                <motion.div
                  layout
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-2.5 sm:mt-4 flex flex-col items-center justify-center w-full z-20"
                >
                  <div className="flex items-center justify-center gap-2 sm:gap-2.5 w-full max-w-full px-2 sm:px-4">
                    <button
                      type="button"
                      className="w-8 h-8 min-w-[32px] min-h-[32px] shrink-0 p-0 rounded-full shadow-sm bg-white/60 hover:bg-white/90 dark:bg-slate-900/70 dark:hover:bg-slate-900/95 backdrop-blur-xl border border-white/50 dark:border-white/20 hover:border-primary/50 text-foreground hover:shadow-[0_0_12px_rgba(59,130,246,0.35)] hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer"
                      onClick={() => paginate(-1)}
                      title="Previous screenshot"
                    >
                      <ChevronLeft className="w-4 h-4 transition-transform duration-200 hover:-translate-x-0.5" />
                    </button>

                    <div className="h-8 min-h-[32px] min-w-0 max-w-[calc(100%-80px)] px-2.5 sm:px-3.5 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-xl border border-white/40 dark:border-white/20 flex items-center gap-1 sm:gap-1.5 shadow-sm overflow-x-auto no-scrollbar transition-[width] duration-300">
                      {project.images.map((_: any, i: number) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setDirection(i > currentImage ? 1 : -1);
                            setCurrentImage(i);
                          }}
                          className={`h-1.5 sm:h-2 rounded-full shrink-0 transition-all duration-300 cursor-pointer ${
                            i === currentImage ? "w-4 sm:w-5 bg-primary shadow-[0_0_10px_rgba(59,130,246,0.6)]" : "w-1.5 sm:w-2 bg-muted-foreground/40 hover:bg-muted-foreground/70"
                          }`}
                          title={`Go to slide ${i + 1}`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      className="w-8 h-8 min-w-[32px] min-h-[32px] shrink-0 p-0 rounded-full shadow-sm bg-white/60 hover:bg-white/90 dark:bg-slate-900/70 dark:hover:bg-slate-900/95 backdrop-blur-xl border border-white/50 dark:border-white/20 hover:border-primary/50 text-foreground hover:shadow-[0_0_12px_rgba(59,130,246,0.35)] hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer"
                      onClick={() => paginate(1)}
                      title="Next screenshot"
                    >
                      <ChevronRight className="w-4 h-4 transition-transform duration-200 hover:translate-x-0.5" />
                    </button>
                  </div>
                  <div className="mt-1 sm:mt-2 text-xs text-muted-foreground font-medium">
                    {currentImage + 1} / {project.images.length}
                  </div>
                </motion.div>
              </div>
            );
          })()}

          {/* Right panel: Details - Pure Translucent iOS Liquid Glass Stage with Directional Reveal */}
          <div className="relative w-full min-w-0 md:flex-1 md:h-full md:min-h-0">
            <OverlayScrollbar scrollRef={desktopScrollRef} resetKey={project?.title} className="hidden md:block" />
            <div
              ref={desktopScrollRef}
              className="modal-scroll-area w-full min-w-0 md:h-full p-6 md:p-10 overflow-x-clip md:overflow-y-auto break-words [&_code]:[overflow-wrap:anywhere] [&_h3]:text-2xl sm:[&_h3]:text-3xl md:[&_h3]:pr-32"
            >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.title}
                initial={{
                  opacity: 0,
                  x: 30,
                  y: 10,
                  filter: "blur(4px)",
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  filter: "blur(0px)",
                }}
                exit={{
                  opacity: 0,
                  x: -30,
                  y: -10,
                  filter: "blur(4px)",
                }}
                transition={{
                  duration: 0.38,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="w-full min-h-full"
              >
                {project.longDesc ? (
                  project.longDesc
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-12">
                    <Code2 className="w-12 h-12 mb-4 opacity-20" />
                    <h3 className="text-xl font-semibold mb-2 text-foreground">{project.title}</h3>
                    <p>More detailed case study coming soon.</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            </div>
          </div>
          </div>
    </div>
  );
}

const ProjectSpotlightContext = createContext<{
  clientX: number;
  clientY: number;
  isHovered: boolean;
  glowColor: string;
}>({
  clientX: -1000,
  clientY: -1000,
  isHovered: false,
  glowColor: "rgba(56, 189, 248, 0.14)",
});

function extractRgbColor(rgba: string): string {
  const match = rgba.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (!match) return "rgb(96, 165, 250)";
  return `rgb(${match[1]}, ${match[2]}, ${match[3]})`;
}

function withRgbaAlpha(rgba: string, alpha: number): string {
  const match = rgba.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (!match) return `rgba(96, 165, 250, ${alpha})`;
  return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${alpha})`;
}

function useIsTouchOrMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse), (max-width: 1023px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

// 25 perfectly parallel interior extrusion planes (0.12px uniform pitch between -1.60px back & +1.60px front).
// All planes stay strictly parallel (no fanned micro-tilts — those splayed apart at the far edges of wide emblems like
// Android and read as a fanned deck of cards), and every interior plane shares ONE uniform edge shade so the side wall
// reads as a single solid, continuous body with zero banding.
const PLATFORM_EXTRUSION_SLICES = Array.from({ length: 25 }, (_, idx) =>
  Number((-1.44 + idx * 0.12).toFixed(2))
);
const PLATFORM_EDGE_SHADE = "brightness(0.8) saturate(1.12)";

function PlatformLogoIcon({
  platformKey,
  index,
}: {
  platformKey: PlatformKey;
  index: number;
}) {
  const meta = PLATFORM_META[platformKey];
  const { clientX, clientY, isHovered, glowColor } = useContext(ProjectSpotlightContext);
  const isTouchOrMobile = useIsTouchOrMobile();
  const [isMobileInView, setIsMobileInView] = useState(false);
  const stageRef = useRef<HTMLSpanElement | null>(null);
  const bodyRef = useRef<HTMLSpanElement | null>(null);
  const isActive = isHovered || (isTouchOrMobile && isMobileInView);
  const isActiveRef = useRef(isActive);
  const animRef = useRef<{
    angle: number;
    velocity: number;
    settleTarget: number | null;
    rafId: number | null;
    lastTime: number;
    startDelayLeft: number;
  }>({
    angle: -14,
    velocity: 0,
    settleTarget: null,
    rafId: null,
    lastTime: 0,
    startDelayLeft: 0,
  });
  const rawId = useId().replace(/:/g, "");
  const maskId = `pl-mask-${rawId}`;
  const gradId = `pl-grad-${rawId}`;

  useEffect(() => {
    if (!isTouchOrMobile) {
      setIsMobileInView(false);
      return;
    }
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsMobileInView(entry.isIntersecting);
      },
      { rootMargin: "-10% 0px -10% 0px", threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isTouchOrMobile]);

  useEffect(() => {
    isActiveRef.current = isActive;
    const state = animRef.current;

    if (isActive) {
      // If re-hovered or scrolled back into view mid-spin or mid-settle, continue seamlessly from current angle/velocity
      state.settleTarget = null;
      if (state.rafId === null) {
        state.startDelayLeft = index * 0.12;
      }
    } else if (state.rafId !== null && state.settleTarget === null) {
      // Lock onto the next full 360° rest angle ahead so it completes its rotation smoothly
      const turns = Math.ceil((state.angle + 14 - 0.5) / 360);
      state.settleTarget = Math.max(1, turns) * 360 - 14;
    }

    if (isActive && state.rafId === null) {
      state.lastTime = performance.now();
      const CRUISE_SPEED = 128; // deg/s (~2.8s per full 360° turn)

      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - state.lastTime) / 1000);
        state.lastTime = now;

        if (isActiveRef.current) {
          state.settleTarget = null;
          if (state.startDelayLeft > 0) {
            state.startDelayLeft = Math.max(0, state.startDelayLeft - dt);
          } else {
            state.velocity += (CRUISE_SPEED - state.velocity) * Math.min(1, dt * 6.5);
            state.angle += state.velocity * dt;
          }
        } else {
          if (state.settleTarget === null) {
            const turns = Math.ceil((state.angle + 14 - 0.5) / 360);
            state.settleTarget = Math.max(1, turns) * 360 - 14;
          }
          const remaining = state.settleTarget - state.angle;
          if (remaining > 60) {
            // Keep cruising smoothly to finish the current rotation
            const targetSpeed = Math.max(95, Math.min(CRUISE_SPEED, state.velocity || CRUISE_SPEED));
            state.velocity += (targetSpeed - state.velocity) * Math.min(1, dt * 5);
            state.angle += state.velocity * dt;
          } else {
            // Critically-damped smooth spring settle onto the exact rest angle
            const accel = remaining * 26 - state.velocity * 8.4;
            state.velocity += accel * dt;
            state.angle += state.velocity * dt;

            if (Math.abs(state.settleTarget - state.angle) < 0.15 && Math.abs(state.velocity) < 0.8) {
              state.angle = -14;
              state.velocity = 0;
              state.settleTarget = null;
              state.rafId = null;
              if (bodyRef.current) {
                bodyRef.current.style.transform = "rotateX(8deg) rotateY(-14deg) translateY(0px)";
              }
              return;
            }
          }
        }

        if (bodyRef.current) {
          const speedRatio = Math.min(1, Math.abs(state.velocity) / CRUISE_SPEED);
          const rad = ((state.angle + 14) * Math.PI) / 180;
          const rotX = 8 + Math.sin(rad) * 4.5 * speedRatio;
          const floatY = -Math.abs(Math.sin(rad)) * 3 * speedRatio;
          bodyRef.current.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${state.angle.toFixed(2)}deg) translateY(${floatY.toFixed(2)}px)`;
        }

        state.rafId = requestAnimationFrame(tick);
      };

      state.rafId = requestAnimationFrame(tick);
    }
  }, [isActive, index]);

  useEffect(() => {
    const state = animRef.current;
    return () => {
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    };
  }, []);

  // Compute cursor position in the logo's 0..100 SVG coordinate space
  let gradX = -500;
  let gradY = -500;
  let isTouchedByGlow = false;
  if (isHovered && stageRef.current) {
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      // Only light up the logo when the card's cursor glow actually reaches it
      if (dist < 300) {
        isTouchedByGlow = true;
        gradX = ((clientX - rect.left) / rect.width) * 100;
        gradY = ((clientY - rect.top) / rect.height) * 100;
      }
    }
  }

  const cardGlowRgb = extractRgbColor(glowColor);

  const renderImg = (className: string, style?: React.CSSProperties) =>
    meta.darkSrc ? (
      <>
        <img
          src={meta.src}
          alt=""
          draggable={false}
          className={`${className} dark:hidden`}
          style={style}
        />
        <img
          src={meta.darkSrc}
          alt=""
          draggable={false}
          className={`${className} hidden dark:block`}
          style={style}
        />
      </>
    ) : (
      <img
        src={meta.src}
        alt=""
        draggable={false}
        className={className}
        style={style}
      />
    );

  return (
    <span
      ref={stageRef}
      title={meta.label}
      aria-label={meta.label}
      className="platform-3d-stage relative inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 select-none"
    >
      {/* 3D extruded emblem body driven by continuous angular physics */}
      <span
        ref={bodyRef}
        className="platform-3d-body relative block w-full h-full"
      >
        {/* Crisp back face (-1.60px) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block"
          style={{ transform: "translateZ(-1.6px)" }}
        >
          {renderImg("w-full h-full object-contain")}
        </span>

        {/* Seamless 0.16px-pitch interior extrusion core (zero gaps & zero brightness seams at 90°/270°) */}
        {PLATFORM_EXTRUSION_SLICES.map((z) => (
          <span
            key={z}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 block"
            style={{ transform: `translateZ(${z}px)` }}
          >
            {renderImg("w-full h-full object-contain", { filter: PLATFORM_EDGE_SHADE })}
          </span>
        ))}

        {/* Front face (+1.60px) + alpha-masked directional crescent shine */}
        <span
          className="absolute inset-0 block"
          style={{ transform: "translateZ(1.6px)" }}
        >
          {renderImg("w-full h-full object-contain")}

          {isTouchedByGlow && (
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen dark:mix-blend-plus-lighter"
            >
              <defs>
                <mask
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="100"
                  height="100"
                  style={{ maskType: "alpha" }}
                >
                  <image
                    href={meta.src}
                    x="0"
                    y="0"
                    width="100"
                    height="100"
                    preserveAspectRatio="xMidYMid meet"
                    style={{ filter: "brightness(0) invert(1)" }}
                  />
                </mask>
                <radialGradient
                  id={gradId}
                  gradientUnits="userSpaceOnUse"
                  cx={gradX}
                  cy={gradY}
                  r="300"
                >
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                  <stop offset="22%" stopColor="#ffffff" stopOpacity="0.72" />
                  <stop offset="46%" stopColor={cardGlowRgb} stopOpacity="0.85" />
                  <stop offset="72%" stopColor={cardGlowRgb} stopOpacity="0.18" />
                  <stop offset="100%" stopColor={cardGlowRgb} stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect
                x="0"
                y="0"
                width="100"
                height="100"
                fill={`url(#${gradId})`}
                mask={`url(#${maskId})`}
              />
            </svg>
          )}
        </span>
      </span>
    </span>
  );
}

function ProjectSpotlightCard({
  children,
  className = "",
  glowColor = "rgba(56, 189, 248, 0.14)",
  lightGlowColor,
  hoverBorderClass = "hover:border-primary/50 dark:hover:border-primary/50",
  onClick,
  onMouseEnter,
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  lightGlowColor?: string;
  hoverBorderClass?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
}) {
  const isTouchOrMobile = useIsTouchOrMobile();
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000, clientX: -1000, clientY: -1000 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchOrMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      clientX: e.clientX,
      clientY: e.clientY,
    });
  };

  const makeSpotlightBg = (color: string) =>
    isHovered
      ? `radial-gradient(460px circle at ${mousePos.x}px ${mousePos.y}px, ${withRgbaAlpha(color, 0.32)} 0%, ${withRgbaAlpha(color, 0.21)} 16%, ${withRgbaAlpha(color, 0.11)} 34%, ${withRgbaAlpha(color, 0.04)} 56%, ${withRgbaAlpha(color, 0.01)} 76%, transparent 100%)`
      : "none";

  return (
    <ProjectSpotlightContext.Provider
      value={{ clientX: mousePos.clientX, clientY: mousePos.clientY, isHovered, glowColor }}
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => {
          if (!isTouchOrMobile) setIsHovered(true);
          if (onMouseEnter) onMouseEnter();
        }}
        onMouseLeave={() => {
          if (isHovered) {
            setIsHovered(false);
            setMousePos({ x: -1000, y: -1000, clientX: -1000, clientY: -1000 });
          }
        }}
        onClick={onClick}
        className={`perf-card-contain group relative rounded-3xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 transition-all duration-500 ease-out hover:-translate-y-2.5 hover:shadow-[0_28px_60px_-15px_rgba(0,0,0,0.2)] dark:hover:shadow-[0_32px_75px_-15px_rgba(0,0,0,0.8)] ${hoverBorderClass} overflow-hidden flex flex-col ${className}`}
      >
        {/* Per-project single seamless spotlight with natural inverse-square light falloff */}
        {lightGlowColor ? (
          <>
            <div
              className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 dark:hidden"
              style={{ background: makeSpotlightBg(lightGlowColor) }}
            />
            <div
              className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 hidden dark:block dark:mix-blend-screen"
              style={{ background: makeSpotlightBg(glowColor) }}
            />
          </>
        ) : (
          <div
            className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 dark:mix-blend-screen"
            style={{ background: makeSpotlightBg(glowColor) }}
          />
        )}
        {children}
      </div>
    </ProjectSpotlightContext.Provider>
  );
}

function ProjectVisualStage({
  project,
  isEven,
  onClick,
}: {
  project: any;
  isEven: boolean;
  onClick: () => void;
}) {
  const isTouchOrMobile = useIsTouchOrMobile();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isMobileInView, setIsMobileInView] = useState(false);

  useEffect(() => {
    if (!isTouchOrMobile) {
      setIsMobileInView(false);
      return;
    }
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    // Trigger only when the cover stage itself enters the middle viewport band (not when the top of the card first peeks in)
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsMobileInView(entry.isIntersecting);
      },
      { rootMargin: "-15% 0px -28% 0px", threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isTouchOrMobile]);

  const active = isTouchOrMobile && isMobileInView;

  return (
    <div
      ref={stageRef}
      onClick={onClick}
      className={`perf-card-contain md:col-span-5 relative aspect-[16/11] sm:aspect-[16/9] md:aspect-[4/3] max-h-[340px] sm:max-h-[300px] md:max-h-none w-full rounded-2xl overflow-hidden bg-slate-950 cursor-pointer flex items-center justify-center p-4 border border-border/60 dark:border-white/10 ${
        active ? "shadow-2xl" : ""
      } group-hover:shadow-2xl transition-all ${!isEven ? "md:order-1" : "md:order-2"}`}
    >
      {/* Atmospheric Blurred Backdrop */}
      {project.coverImage ? (
        <img
          src={project.coverImage}
          alt={`${project.title} atmospheric background UI`}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover blur-[2px] opacity-65 ${
            active ? "scale-110" : "scale-105"
          } group-hover:scale-110 transition-transform duration-700 ease-out`}
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-tr ${project.gradient} opacity-20`} />
      )}
      <div className="absolute inset-0 bg-black/25" />

      {/* Foreground Device Chassis */}
      {project.deviceType === "browser" ? (
        /* Desktop Browser Mockup for Web Apps */
        <div
          className={`relative z-10 w-[94%] sm:max-w-[380px] md:max-w-none md:w-[92%] lg:w-[90%] rounded-xl overflow-hidden shadow-2xl border border-white/20 bg-slate-950 transform ${
            active ? "scale-105" : ""
          } group-hover:scale-105 transition-all duration-500 ease-out`}
        >
          <div className="h-6 sm:h-7 bg-slate-900/95 px-3 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-rose-500/80" />
              <div className="w-2 h-2 rounded-full bg-amber-500/80" />
              <div className="w-2 h-2 rounded-full bg-emerald-500/80" />
            </div>
            <span className="text-[10px] text-slate-400 font-mono truncate max-w-[180px]">
              {project.title.toLowerCase().replace(/\s+/g, "-")}.web
            </span>
            <div className="w-6" />
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
            <img
              src={project.previewScreen || project.coverImage}
              alt={`${project.title} live interface preview`}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      ) : (
        /* Sleek 3D Phone Chassis for Native Mobile Apps */
        <div
          className={`relative z-10 w-[134px] sm:w-[126px] md:w-[144px] lg:w-[175px] aspect-[9/18.5] rounded-[2rem] p-[5px] bg-gradient-to-b from-slate-600 via-slate-800 to-slate-950 shadow-2xl border border-white/20 transform ${
            active ? "rotate-0 scale-105" : isEven ? "-rotate-3" : "rotate-3"
          } group-hover:rotate-0 group-hover:scale-105 transition-all duration-500 ease-out`}
        >
          <div className="w-full h-full rounded-[1.7rem] overflow-hidden bg-black relative">
            <img
              src={project.previewScreen || project.coverImage}
              alt={`${project.title} live mobile application preview`}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent" />
          </div>
        </div>
      )}
    </div>
  );
}

function Projects() {
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [projectNavDir, setProjectNavDir] = useState<number>(0);
  // Modal renders into <body> so it stays viewport-fixed even when this section uses content-visibility containment
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => setPortalReady(true), []);

  const projects = [
    {
      title: "ApplyTrack",
      tag: "Career & Job Hunt Cache",
      platforms: ["android", "web"] as PlatformKey[],
      tagStyles: {
        bg: "bg-slate-600/10 dark:bg-slate-300/15",
        border: "border-slate-600/30 dark:border-slate-400/30",
        text: "text-slate-700 dark:text-slate-300",
        dot: "bg-slate-600 dark:bg-slate-300",
        titleHover: "hover:text-slate-600 dark:hover:text-slate-300",
        cardBorderHover: "hover:border-slate-500/50 dark:hover:border-slate-300/45",
        glowRgba: "rgba(148, 163, 184, 0.16)",
        lightGlowRgba: "rgba(51, 65, 85, 0.28)",
      },
      desc: "Offline-first career tracker with native Android and React+Vite web clients — local-first storage, background cloud sync, attachments, and an analytics dashboard.",
      desktopDesc: "An offline-first career application tracking ecosystem featuring dual clients: a native Kotlin & Jetpack Compose Android app and a React 19 + Vite web companion. Employs local-first persistence with zero-latency Room DB reads, background cloud sync via WorkManager to Firebase Firestore, Supabase Storage for resume and letter attachments, and an interactive conversion pipeline analytics dashboard.",
      recognition: {
        prefix: "Open-source recognition: Selected for the",
        linkText: "XERJ Corpus Hub",
        linkUrl: "https://hub.xerj.org/contributors/mudasirunar",
        suffix: "as a reference implementation for AI coding agents.",
      },
      tech: ["Kotlin", "Compose", "Supabase", "Firebase", "React", "Vite", "MVVM"],
      gradient: "from-blue-500 to-teal",
      githubLink: PROJECT_LINKS.applyTrack.github,
      apkLink: PROJECT_LINKS.applyTrack.apk,
      websiteLink: PROJECT_LINKS.applyTrack.website,
      images: applyTrackImages,
      longDesc: <ApplyTrackDesc />,
      coverImage: atCover,
      previewScreen: atDashboard1,
      deviceType: "phone",
    },
    {
      title: "SmartLedger",
      tag: "Finance & AI Analytics",
      platforms: ["android"] as PlatformKey[],
      tagStyles: {
        bg: "bg-teal-500/10 dark:bg-teal-500/15",
        border: "border-teal-500/30",
        text: "text-teal-700 dark:text-teal-400",
        dot: "bg-teal-500 dark:bg-teal-400",
        titleHover: "hover:text-teal-600 dark:hover:text-teal-400",
        cardBorderHover: "hover:border-teal-500/55 dark:hover:border-teal-400/50",
        glowRgba: "rgba(20, 184, 166, 0.15)",
      },
      desc: "AI-powered Android finance tracker with smart ledger management, analytics, budgeting, and predictive insights.",
      desktopDesc: "An intelligent personal finance and ledger tracking platform built with Kotlin and Room Database. Combines dynamic single, monthly, and custom date-range ledgers with Groq API AI models for predictive seasonal expense forecasting. Features multi-receipt photo attachments, smart reminders with quick-replies, interactive financial charts, automated Google Drive backups, and a 15-day safe-deletion trash bin.",
      tech: ["Kotlin", "XML Layouts", "Room DB", "AI", "Retrofit"],
      gradient: "from-primary to-purple",
      githubLink: PROJECT_LINKS.smartLedger.github,
      apkLink: PROJECT_LINKS.smartLedger.apk,
      images: smartLedgerImages,
      longDesc: <SmartLedgerDesc />,
      coverImage: slCover,
      previewScreen: slDashboard,
      deviceType: "phone",
    },
    {
      title: "Healthcare App",
      tag: "HealthTech & Telemedicine",
      platforms: ["flutter"] as PlatformKey[],
      tagStyles: {
        bg: "bg-[#0A66C2]/10 dark:bg-[#0A66C2]/20",
        border: "border-[#0A66C2]/30 dark:border-[#3898EC]/35",
        text: "text-[#0A66C2] dark:text-[#60A5FA]",
        dot: "bg-[#0A66C2] dark:bg-[#60A5FA]",
        titleHover: "hover:text-[#0A66C2] dark:hover:text-[#60A5FA]",
        cardBorderHover: "hover:border-[#0A66C2]/55 dark:hover:border-[#60A5FA]/50",
        glowRgba: "rgba(10, 102, 194, 0.17)",
      },
      desc: "Multi-portal Flutter telemedicine and clinic management app unifying Patient, Doctor, and Admin workflows with atomic slot-locking, real-time consultation chat, and Cloud Functions FCM alerts.",
      desktopDesc: "A role-based Flutter telemedicine platform built with Clean Architecture, Riverpod 2, and 28+ GoRouter routes across Patient, Doctor, and Admin portals. Prevents double-booking via deterministic Firestore slot-lock transactions and a formal appointment state machine, while integrating real-time consultation chat, digital prescriptions, live presence tracking, and event-driven Firebase Cloud Functions push notifications.",
      tech: ["Flutter", "Riverpod", "GoRouter", "Cloud Functions", "FCM"],
      gradient: "from-[#0A66C2] to-[#0D9488]",
      githubLink: PROJECT_LINKS.healthcareApp.github,
      apkLink: PROJECT_LINKS.healthcareApp.apk,
      images: healthcareAppImages,
      longDesc: <HealthcareAppDesc />,
      coverImage: hcCover,
      previewScreen: hcHome,
      deviceType: "phone",
    },
    {
      title: "Shopping App",
      tag: "Mobile Commerce & Sync",
      platforms: ["flutter"] as PlatformKey[],
      tagStyles: {
        bg: "bg-[#1B3750]/10 dark:bg-[#6B93B8]/15",
        border: "border-[#1B3750]/30 dark:border-[#6B93B8]/35",
        text: "text-[#1B3750] dark:text-[#93B8D8]",
        dot: "bg-[#1B3750] dark:bg-[#93B8D8]",
        titleHover: "hover:text-[#1B3750] dark:hover:text-[#93B8D8]",
        cardBorderHover: "hover:border-[#1B3750]/55 dark:hover:border-[#93B8D8]/50",
        glowRgba: "rgba(75, 118, 158, 0.18)",
      },
      desc: "Cross-platform Flutter shopping app with a bundled 50-product catalog, guest-to-account Firestore sync, order deduplication, offline-resilient cancellations, and Vercel/Brevo OTP password resets.",
      desktopDesc: "A consumer Flutter shopping application built with Provider, Cloud Firestore, SharedPreferences, and Vercel Serverless Functions. Delivers a 50-item catalog with responsive grids, multi-address checkout with Pakistani phone validation, automatic guest-to-authenticated order migration, normalized order-ID deduplication, UID-scoped Firestore security rules, and 14 automated unit and widget test suites.",
      tech: ["Flutter", "Provider", "Firestore", "Firebase Auth", "Vercel", "Brevo"],
      gradient: "from-[#1B3750] to-[#334E68]",
      githubLink: PROJECT_LINKS.shoppingApp.github,
      apkLink: PROJECT_LINKS.shoppingApp.apk,
      images: shoppingAppImages,
      longDesc: <ShoppingAppDesc />,
      coverImage: shCover,
      previewScreen: shHome1,
      deviceType: "phone",
    },
    {
      title: "Trading App",
      tag: "FinTech & Market Terminal",
      platforms: ["flutter"] as PlatformKey[],
      tagStyles: {
        bg: "bg-[#2563EB]/10 dark:bg-[#2F68F6]/15",
        border: "border-[#2563EB]/30 dark:border-[#2F68F6]/35",
        text: "text-[#2563EB] dark:text-[#6094FF]",
        dot: "bg-[#2563EB] dark:bg-[#2F68F6]",
        titleHover: "hover:text-[#2563EB] dark:hover:text-[#6094FF]",
        cardBorderHover: "hover:border-[#2563EB]/55 dark:hover:border-[#6094FF]/50",
        glowRgba: "rgba(47, 104, 246, 0.17)",
      },
      desc: "Real-time Flutter paper-trading terminal featuring custom Canvas candlestick charts, Market/Limit/Stop-Loss order matching, live price alerts, and native iOS UIKit controls built with BLoC architecture.",
      desktopDesc: "A zero-dependency-charting Flutter market terminal powered by a Geometric Brownian Motion price engine and a reactive multi-BLoC pipeline. Supports Market, Limit, and Stop-Loss trading with cash escrow, cost-basis P&L tracking, live price alerts, custom Canvas OHLCV charts with touch-scrubbing crosshairs, and native Swift UiKitView navigation alongside 19 automated test suites.",
      tech: ["Flutter", "Dart", "BLoC", "CustomPaint", "Swift UIKit", "SharedPreferences"],
      gradient: "from-[#2F68F6] to-[#1E4FD9]",
      githubLink: PROJECT_LINKS.tradingApp.github,
      apkLink: PROJECT_LINKS.tradingApp.apk,
      images: tradingAppImages,
      longDesc: <TradingAppDesc />,
      coverImage: trCover,
      previewScreen: trDetail1,
      deviceType: "phone",
    },
    {
      title: "PulseGrid",
      tag: "Offline-First & Field Ops",
      platforms: ["flutter"] as PlatformKey[],
      tagStyles: {
        bg: "bg-[#CA8A04]/10 dark:bg-[#CA8A04]/20",
        border: "border-[#CA8A04]/30 dark:border-[#EAB308]/35",
        text: "text-[#A16207] dark:text-[#FACC15]",
        dot: "bg-[#CA8A04] dark:bg-[#FACC15]",
        titleHover: "hover:text-[#CA8A04] dark:hover:text-[#FACC15]",
        cardBorderHover: "hover:border-[#CA8A04]/55 dark:hover:border-[#FACC15]/50",
        glowRgba: "rgba(202, 138, 4, 0.16)",
      },
      desc: "Offline-first Flutter emergency incident coordination app with a relational SQLite store, bi-directional Firestore sync, conflict tombstones, GPS geocoding, and role-based responder dispatch.",
      desktopDesc: "An offline-first Flutter coordination platform architected with Feature-First Clean Architecture, BLoC/Cubit, GetIt, and a 5-table SQLite single source of truth. Synchronizes field incidents, GPS-tagged photos, and resource logs with Cloud Firestore using exponential backoff, Delete-Always-Wins tombstones, Last-Write-Wins tie-breaking, and a formal RBAC state machine verified by 33 test suites.",
      tech: ["Flutter", "BLoC", "GetIt", "SQLite", "Firestore", "Offline-First"],
      gradient: "from-[#CA8A04] to-[#374134]",
      githubLink: PROJECT_LINKS.pulseGrid.github,
      apkLink: PROJECT_LINKS.pulseGrid.apk,
      images: pulseGridImages,
      longDesc: <PulseGridDesc />,
      coverImage: pgCover,
      previewScreen: pgHome,
      deviceType: "phone",
    },
    {
      title: "AI Bill Optimizer",
      tag: "Energy Intelligence · FYP",
      platforms: ["web"] as PlatformKey[],
      tagStyles: {
        bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
        border: "border-emerald-500/30",
        text: "text-emerald-700 dark:text-emerald-400",
        dot: "bg-emerald-500 dark:bg-emerald-400",
        titleHover: "hover:text-emerald-600 dark:hover:text-emerald-400",
        cardBorderHover: "hover:border-emerald-500/55 dark:hover:border-emerald-400/50",
        glowRgba: "rgba(16, 185, 129, 0.15)",
      },
      desc: "AI-powered electricity bill optimizer using PRECON dataset — Seasonal bill prediction with Random Forest & 24-hour load forecasting with Bi-LSTM.",
      desktopDesc: "A Final Year Project (FYP at SSUET) energy intelligence system developed to combat Pakistan's slab tariff bill shock using the real-world PRECON residential dataset. Combines Random Forest regression with KNN 'Energy Twin' archetype matching for long-term seasonal forecasting, a Bidirectional LSTM neural network for 24-hour load forecasting, and a digital twin consumption simulator with NEPRA tariff logic.",
      tech: ["Python", "Flask", "TensorFlow", "Bi-LSTM", "Firebase"],
      gradient: "from-emerald-500 to-teal-700",
      githubLink: PROJECT_LINKS.billOptimizer.github,
      websiteLink: PROJECT_LINKS.billOptimizer.website,
      images: aiBillOptimizerImages,
      longDesc: <AiBillOptimizerDesc />,
      coverImage: aboCover,
      previewScreen: aboHome1,
      deviceType: "browser",
      landscapeImages: true,
    },
  ];

  const renderProjectActions = (p: any) => (
    <div className="flex flex-wrap items-center gap-2.5 pt-2">
      {/* Button Style 1: Primary Action (APK / Live Demo / Website) */}
      {/* Features Micro-Lift, Shimmer Sweep, and Dynamic Icon Movement */}
      {p.title === "ApplyTrack" ? (
        <>
          {p.apkLink && (
            <a
              href={p.apkLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => logAnalyticsEvent("project_click", { project_title: p.title, link_type: "apk" })}
            >
              <Button
                size="sm"
                className="relative overflow-hidden group/primary rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_4px_20px_rgba(59,130,246,0.35)]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/primary:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
                <Download className="w-3.5 h-3.5 mr-1.5 transition-transform duration-200 group-hover/primary:translate-y-0.5" /> APK
              </Button>
            </a>
          )}
          {p.websiteLink && (
            <a
              href={p.websiteLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => logAnalyticsEvent("project_click", { project_title: p.title, link_type: "live_demo" })}
            >
              <Button
                size="sm"
                className="relative overflow-hidden group/primary rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_4px_20px_rgba(59,130,246,0.35)]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/primary:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
                <ExternalLink className="w-3.5 h-3.5 mr-1.5 transition-transform duration-200 group-hover/primary:-translate-y-0.5 group-hover/primary:translate-x-0.5" /> Website
              </Button>
            </a>
          )}
        </>
      ) : (
        <>
          {p.websiteLink && (
            <a
              href={p.websiteLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => logAnalyticsEvent("project_click", { project_title: p.title, link_type: "live_demo" })}
            >
              <Button
                size="sm"
                className="relative overflow-hidden group/primary rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_4px_20px_rgba(59,130,246,0.35)]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/primary:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
                <ExternalLink className="w-3.5 h-3.5 mr-1.5 transition-transform duration-200 group-hover/primary:-translate-y-0.5 group-hover/primary:translate-x-0.5" /> Live Demo
              </Button>
            </a>
          )}
          {p.apkLink && (
            <a
              href={p.apkLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => logAnalyticsEvent("project_click", { project_title: p.title, link_type: "apk" })}
            >
              <Button
                size="sm"
                className="relative overflow-hidden group/primary rounded-full shadow-glow bg-primary hover:bg-primary/95 text-primary-foreground font-medium transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_4px_20px_rgba(59,130,246,0.35)]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/primary:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out" />
                <Download className="w-3.5 h-3.5 mr-1.5 transition-transform duration-200 group-hover/primary:translate-y-0.5" /> APK
              </Button>
            </a>
          )}
        </>
      )}

      {/* Button Style 2: Secondary Developer Action (Code / GitHub) */}
      {/* Features Luminous Border Glow, Micro-Lift, and GitHub Icon Tilt */}
      {p.githubLink && (
        <a
          href={p.githubLink}
          target="_blank"
          rel="noreferrer"
          onClick={() => logAnalyticsEvent("project_click", { project_title: p.title, link_type: "code" })}
        >
          <Button
            size="sm"
            variant="outline"
            className="relative rounded-full border border-border/80 dark:border-white/15 bg-secondary/30 hover:bg-primary/10 text-foreground hover:text-primary hover:border-primary/50 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[0_0_15px_rgba(59,130,246,0.2)] group/code font-medium"
          >
            <Github className="w-3.5 h-3.5 mr-1.5 transition-transform duration-300 ease-out group-hover/code:rotate-12 group-hover/code:scale-110" /> Code
          </Button>
        </a>
      )}

      {/* Button Style 3: Tertiary Exploration Action (Details / Deep Dive) */}
      {/* Features Framed Pill Slide, Micro-Lift, and Kinetic Arrow Spring */}
      <Button
        size="sm"
        variant="ghost"
        className="relative rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/70 dark:hover:bg-white/10 border border-transparent hover:border-border/60 dark:hover:border-white/10 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 group/details font-medium"
        onClick={() => {
          setProjectNavDir(0);
          setSelectedProject(p);
          logAnalyticsEvent("project_click", { project_title: p.title, link_type: "details" });
        }}
      >
        <span>Details</span>
        <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform duration-300 ease-out group-hover/details:translate-x-1.5" />
      </Button>
    </div>
  );

  return (
    <section id="projects" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <SectionHeader
            eyebrow="Projects"
            title="Selected Work"
            subtitle="A curated showcase of high-performance mobile apps, AI integrations, and full-stack systems."
          />
        </div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={stagger}
          className="space-y-8 sm:space-y-10"
        >
          {projects.map((p, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <motion.div key={p.title} variants={fadeUp}>
                <ProjectSpotlightCard
                  className="p-6 sm:p-8 lg:p-10"
                  glowColor={p.tagStyles?.glowRgba}
                  lightGlowColor={(p.tagStyles as any)?.lightGlowRgba}
                  hoverBorderClass={p.tagStyles?.cardBorderHover}
                  onMouseEnter={() => {
                    if (p.images && p.images.length > 0) {
                      p.images.slice(0, 3).forEach((src: string) => {
                        const img = new Image();
                        img.src = src;
                      });
                    }
                  }}
                >
                  <div className="grid md:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
                    {/* Story / Details Column */}
                    <div
                      className={`md:col-span-7 flex flex-col justify-center space-y-5 ${
                        !isEven ? "md:order-2" : "md:order-1"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-4 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                                p.tagStyles?.bg || "bg-primary/10"
                              } ${p.tagStyles?.text || "text-primary"} ${
                                p.tagStyles?.border || "border-primary/20"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                                  p.tagStyles?.dot || "bg-primary"
                                }`}
                              />
                              {p.tag}
                            </span>
                          </div>

                          <h3
                            onClick={() => {
                              setProjectNavDir(0);
                              setSelectedProject(p);
                              logAnalyticsEvent("project_click", { project_title: p.title, link_type: "details" });
                            }}
                            className={`text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground ${
                              p.tagStyles?.titleHover || "hover:text-primary"
                            } cursor-pointer transition-colors`}
                          >
                            {p.title}
                          </h3>
                        </div>

                        {p.platforms && p.platforms.length > 0 && (
                          <div className="flex items-center gap-3 sm:gap-3.5 pt-1 pr-1 shrink-0">
                            {p.platforms.map((platformKey, pIdx) => (
                              <PlatformLogoIcon
                                key={platformKey}
                                platformKey={platformKey}
                                index={pIdx}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="-mt-2">
                        {/* Mobile concise description (< lg screens) */}
                        <p className="mt-3 text-muted-foreground text-sm sm:text-base leading-relaxed lg:hidden">
                          {p.desc}
                        </p>
                        {/* Desktop rich expanded description (lg+ screens) to fill space */}
                        <p className="mt-3 text-muted-foreground text-sm lg:text-[15px] leading-relaxed hidden lg:block">
                          {p.desktopDesc || p.desc}
                        </p>
                        {p.recognition && (
                          <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] dark:bg-blue-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                            <Award className="w-4 h-4 text-blue-500 dark:text-blue-400 shrink-0 mt-0.5" />
                            <span>
                              {p.recognition.prefix}{" "}
                              <a
                                href={p.recognition.linkUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => logAnalyticsEvent("project_click", { project_title: p.title, link_type: "recognition" })}
                                className="font-semibold text-blue-600 dark:text-blue-400 underline decoration-blue-500/40 underline-offset-2 hover:text-blue-500 dark:hover:text-blue-300 hover:decoration-blue-400 transition-colors inline-flex items-center gap-0.5"
                              >
                                {p.recognition.linkText}
                                <ArrowUpRight className="w-3.5 h-3.5 inline" />
                              </a>{" "}
                              {p.recognition.suffix}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {p.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded-full text-xs font-medium px-3 py-1 border border-foreground/10 dark:border-white/10 bg-foreground/[0.05] dark:bg-white/[0.06] text-foreground/80 dark:text-foreground/85"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="pt-2">
                        {renderProjectActions(p)}
                      </div>
                    </div>

                    {/* 3D Depth Visual Showcase Stage */}
                    <ProjectVisualStage
                      project={p}
                      isEven={isEven}
                      onClick={() => {
                        setProjectNavDir(0);
                        setSelectedProject(p);
                        logAnalyticsEvent("project_click", { project_title: p.title, link_type: "details" });
                      }}
                    />
                  </div>
                </ProjectSpotlightCard>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
      {portalReady &&
        createPortal(
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            key="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            onClick={() => {
              setSelectedProject(null);
              setProjectNavDir(0);
            }}
            className="fixed inset-0 h-[100dvh] z-[100] bg-black/40 backdrop-blur-sm"
          />
        )}
        {selectedProject && (
          <motion.div
            key="project-modal-wrapper"
            initial={{ opacity: 0, y: 44, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.95 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: "transform, opacity" }}
            className="fixed inset-0 h-[100dvh] z-[101] flex items-center justify-center p-4 sm:p-6 md:p-12 overflow-hidden overscroll-none pointer-events-none"
          >
            <ProjectModal
              project={selectedProject}
              navDirection={projectNavDir}
              onClose={() => {
                setSelectedProject(null);
                setProjectNavDir(0);
              }}
              onNavigate={(dir) => {
                const dirVal = dir === 'next' ? 1 : -1;
                setProjectNavDir(dirVal);
                const idx = projects.findIndex(p => p.title === selectedProject.title);
                if (dir === 'next') setSelectedProject(projects[(idx + 1) % projects.length]);
                else setSelectedProject(projects[(idx - 1 + projects.length) % projects.length]);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}
    </section>
  );
}

function ShimmerPreviewImage({
  src,
  alt,
  aspectClass = "aspect-[16/9]",
  width = 1200,
  height = 675,
  imgClassName = "",
}: {
  src: string;
  alt: string;
  aspectClass?: string;
  width?: number;
  height?: number;
  imgClassName?: string;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <div
      className={`relative w-full overflow-hidden bg-muted/60 dark:bg-white/[0.04] ${aspectClass}`}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="shimmer-skeleton absolute inset-0"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-all duration-500 ${
          loaded ? "opacity-100 scale-100" : "opacity-0 scale-[1.01]"
        } ${imgClassName}`}
      />
    </div>
  );
}

function Writing() {
  const categories = [
    { label: "AI & Agents", url: "https://tensorvale.dev/ai" },
    { label: "Web & Dev", url: "https://tensorvale.dev/dev" },
    { label: "Cloud & DevOps", url: "https://tensorvale.dev/cloud" },
    { label: "Data & Databases", url: "https://tensorvale.dev/data" },
    { label: "Security", url: "https://tensorvale.dev/security" },
    { label: "Hardware", url: "https://tensorvale.dev/hardware" },
    { label: "Tools & Stacks", url: "https://tensorvale.dev/tools" },
    { label: "Cheat Sheets", url: "https://tensorvale.dev/cheatsheets" },
  ];

  const techStack = [
    "Next.js 16 (Static Export)",
    "TypeScript",
    "Tailwind CSS v4",
    "MDX",
    "Cloud Firestore",
    "Cloudflare Pages",
  ];

  const featuredGuides = [
    {
      title: "How AI Agents Work: Tools, Memory, and Planning Explained",
      category: "AI & Agents",
      categoryColor:
        "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      description:
        "How AI agents combine LLM reasoning, JSON tool calling, short- and long-term memory, and ReAct loops to complete multi-step tasks safely.",
      url: "https://tensorvale.dev/ai/how-ai-agents-work",
      image: tvAiAgentsImg,
      alt: "How AI Agents Work — Tools, Memory, and Planning architecture diagram on TensorVale",
    },
    {
      title: "Next.js vs. React + Vite: Which Should You Choose?",
      category: "Web & Dev",
      categoryColor:
        "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
      description:
        "Compare Next.js and React + Vite across SEO, SSR vs. CSR, static export hosting, performance, and architecture fit.",
      url: "https://tensorvale.dev/dev/nextjs-vs-react-vite",
      image: tvNextVsViteImg,
      alt: "Next.js vs. React (Vite) architecture comparison diagram on TensorVale",
    },
    {
      title:
        "Best Free AI Coding Assistants in 2026: Copilot, Cursor, Antigravity & Local AI",
      category: "Tools & Stacks",
      categoryColor:
        "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
      description:
        "Compare the best free AI coding assistants including GitHub Copilot, Cursor, Google Antigravity, Continue, and local LLM workflows.",
      url: "https://tensorvale.dev/tools/best-free-ai-coding-assistants",
      image: tvAiAssistantsImg,
      alt: "Claude, ChatGPT, and Gemini AI coding assistants comparison illustration on TensorVale",
    },
  ];

  return (
    <section id="writing" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          eyebrow="Writing & Publication"
          title="Independent Tech & AI Publishing"
          subtitle="Sharing evergreen engineering architecture guides, verified benchmarks, and visual developer cheat sheets."
        />

        {/* Main TensorVale Publication Showcase Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <Card className="perf-card-contain group relative rounded-3xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-[0_24px_55px_-15px_rgba(0,0,0,0.18)] dark:hover:shadow-[0_28px_65px_-15px_rgba(0,0,0,0.75)] hover:border-primary/40 transition-all duration-300 overflow-hidden p-5 sm:p-7 lg:p-8">
            <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Left: TensorVale Preview Image with Shimmer */}
              <a
                href="https://tensorvale.dev"
                target="_blank"
                rel="noopener"
                aria-label="Visit TensorVale — Independent Tech, AI & Software Guides"
                onClick={() =>
                  logAnalyticsEvent("tensorvale_click", {
                    target: "publication_preview",
                  })
                }
                className="lg:col-span-5 block rounded-2xl overflow-hidden border border-border/70 dark:border-white/10 shadow-md group/preview focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <ShimmerPreviewImage
                  src={tensorvaleOg}
                  alt="TensorVale — Independent Tech, AI & Software Guides (tensorvale.dev)"
                  aspectClass="aspect-[1200/630]"
                  width={1200}
                  height={630}
                  imgClassName="group-hover/preview:scale-[1.03]"
                />
              </a>

              {/* Right: Editorial Bio, Topics, Stack & DoFollow CTA */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border border-primary/25 bg-primary/10 text-primary">
                    <BookOpen className="w-3.5 h-3.5" />
                    Creator &amp; Author
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground px-2.5 py-1 rounded-full border border-border/70 bg-background/50">
                    tensorvale.dev
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    <a
                      href="https://tensorvale.dev"
                      target="_blank"
                      rel="noopener"
                      onClick={() =>
                        logAnalyticsEvent("tensorvale_click", {
                          target: "publication_heading",
                        })
                      }
                      className="hover:text-primary transition-colors inline-flex items-center gap-2 group/title"
                    >
                      <span>TensorVale — Tech &amp; AI Engineering Publication</span>
                      <ArrowUpRight className="w-5 h-5 text-primary/80 shrink-0 transition-transform duration-200 group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5" />
                    </a>
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                    <a
                      href="https://tensorvale.dev"
                      target="_blank"
                      rel="noopener"
                      onClick={() =>
                        logAnalyticsEvent("tensorvale_click", {
                          target: "publication_inline_bio",
                        })
                      }
                      className="text-foreground font-semibold underline decoration-primary/40 underline-offset-4 hover:text-primary hover:decoration-primary transition-colors"
                    >
                      TensorVale
                    </a>{" "}
                    is my independent Tech &amp; AI engineering publication featuring evergreen architecture guides, verified benchmarks, interactive tools, and visual cheat sheets across AI, web development, cloud, databases, security, and hardware.
                  </p>
                </div>

                {/* Clickable TensorVale Category Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <a
                      key={cat.url}
                      href={cat.url}
                      target="_blank"
                      rel="noopener"
                      onClick={() =>
                        logAnalyticsEvent("tensorvale_category_click", {
                          category: cat.label,
                          category_url: cat.url,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full text-xs font-medium px-2.5 py-1 border border-foreground/10 dark:border-white/10 bg-foreground/[0.04] dark:bg-white/[0.05] text-foreground/80 hover:border-primary/40 hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      <span>{cat.label}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-60" />
                    </a>
                  ))}
                </div>

                {/* Publication Tech Stack */}
                <div className="pt-1 text-xs text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-foreground/80">Built with:</span>{" "}
                  {techStack.join(" · ")}
                </div>

                {/* Primary & RSS Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button asChild size="sm" className="rounded-full px-5 shadow-sm group/cta">
                    <a
                      href="https://tensorvale.dev"
                      target="_blank"
                      rel="noopener"
                      onClick={() =>
                        logAnalyticsEvent("tensorvale_click", {
                          target: "publication_cta",
                        })
                      }
                    >
                      <span>Explore TensorVale Guides</span>
                      <ArrowUpRight className="w-4 h-4 ml-1.5 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                    </a>
                  </Button>
                  <a
                    href="https://tensorvale.dev/feed.xml"
                    target="_blank"
                    rel="noopener"
                    onClick={() =>
                      logAnalyticsEvent("tensorvale_click", {
                        target: "publication_rss",
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground px-3 py-2 rounded-full border border-border/70 bg-background/40 hover:bg-background/80 transition-colors"
                  >
                    <Rss className="w-3.5 h-3.5 text-primary" />
                    <span>RSS Feed</span>
                  </a>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Featured Guides Sub-Row */}
        <div className="mt-10">
          <div className="flex items-center justify-between gap-4 mb-5 px-1">
            <h3 className="text-sm uppercase tracking-wider font-semibold text-muted-foreground">
              Featured Guides on TensorVale
            </h3>
            <a
              href="https://tensorvale.dev/contents"
              target="_blank"
              rel="noopener"
              onClick={() =>
                logAnalyticsEvent("tensorvale_click", {
                  target: "all_guides_link",
                })
              }
              className="text-xs sm:text-sm font-medium text-primary hover:underline underline-offset-4 inline-flex items-center gap-1"
            >
              <span>Browse all guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {featuredGuides.map((guide) => (
              <motion.a
                key={guide.url}
                variants={fadeUp}
                href={guide.url}
                target="_blank"
                rel="noopener"
                onClick={() =>
                  logAnalyticsEvent("tensorvale_guide_click", {
                    guide_title: guide.title,
                    guide_url: guide.url,
                  })
                }
                className="perf-card-contain group flex flex-col rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:-translate-y-1.5 hover:border-primary/40 transition-all duration-300 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="border-b border-border/60 dark:border-white/10">
                  <ShimmerPreviewImage
                    src={guide.image}
                    alt={guide.alt}
                    aspectClass="aspect-[16/9]"
                    width={1200}
                    height={675}
                    imgClassName="group-hover:scale-[1.04]"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
                  <div>
                    <span
                      className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${guide.categoryColor}`}
                    >
                      {guide.category}
                    </span>
                    <h4 className="mt-2.5 text-base font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
                      {guide.title}
                    </h4>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      {guide.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs font-medium text-primary">
                    <span>Read guide on TensorVale</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Experience() {
  const items = [
    {
      type: "work", logo: anasLogo, title: "Flutter Developer Intern",
      org: "ANAS Technologies", date: "Sept 2026 – Nov 2026",
      category: "Internship",
      categoryColor: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
      location: undefined,
      points: [
        "Built 12 cross-platform Flutter apps using Clean Architecture, Riverpod, BLoC/Cubit, Provider, GetIt, and GoRouter",
        "Engineered offline-first SQLite and Hive persistence with bi-directional Firestore sync and conflict resolution",
        "Developed 5 Node.js/Express, Vercel serverless, and Firebase Cloud Functions backends for checkout, OTP, and FCM alerts",
        "Integrated biometric authentication, QR barcode scanning, GPS location services, and real-time notifications across mobile apps",
        "Built responsive multi-role UIs, interactive charts, and real-time dashboards across FinTech, healthcare, POS, and e-commerce apps",
      ],
    },
    {
      type: "work", logo: gitxolLogo, title: "Web Development Intern",
      org: "GitXol", date: "June 2026 – Present",
      category: "Internship",
      categoryColor: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
      location: undefined,
      points: [
        "Assisted in website development and UI improvements using modern web technologies",
        "Worked with Google Search Console to improve website indexing and search visibility",
        "Learned and implemented SEO best practices, including sitemap generation and optimization",
        "Contributed to content updates, page design improvements, and frontend development tasks",
        "Collaborated with the development team to enhance website performance and user experience",
      ],
    },
    {
      type: "cert", logo: ibmLogo, title: "IBM iOS and Android Mobile App Developer",
      org: "IBM · Coursera Professional Certificate", date: "August 2026",
      category: "Professional Certificate",
      categoryColor: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
      location: undefined,
      points: [
        "Completed professional specialization covering native and cross-platform mobile app development",
        "Built and deployed applications across Android (Kotlin/Java), iOS (Swift), Flutter & Dart, and React Native",
        "Applied Generative AI techniques and prompt engineering to accelerate mobile development workflows and code quality",
        "Implemented end-to-end SDLC workflows, responsive web interfaces with React, modern UI/UX design, and Git/GitHub",
        "Gained hands-on proficiency in mobile app databases, push notifications, API integration, and app publishing",
      ],
      certificateUrl: "https://www.coursera.org/account/accomplishments/specialization/D2BYZFQ9ADK7",
    },
    {
      type: "edu", logo: ssuetLogo, title: "Bachelor of Science in Software Engineering",
      org: "Sir Syed University of Engineering & Technology, Karachi", date: "Oct 2022 – July 2026",
      category: "Degree Program",
      categoryColor: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
      location: "Karachi, Pakistan",
      points: [],
    },
  ];
  return (
    <section id="experience" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <SectionHeader eyebrow="Journey" title="Experience & Education" />
        <div className="relative">
          {/* Luminous Gradient Spine */}
          <div className="absolute left-5 sm:left-6 top-3 bottom-3 w-0.5 bg-gradient-to-b from-primary via-primary/40 to-primary/10 rounded-full" />
          <div className="space-y-6 sm:space-y-8">
            {items.map((it, i) => (
              <motion.div
                key={`${it.title}-${it.org}`}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative pl-14 sm:pl-20 group"
              >
                {/* Node Logo Container */}
                <div className="absolute left-0 top-2 w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white p-2 flex items-center justify-center shadow-md border border-border/40 overflow-hidden ring-2 ring-primary/20 group-hover:ring-primary/50 group-hover:shadow-glow transition-all">
                  <img
                    src={it.logo}
                    alt={`${it.org} organization logo`}
                    loading="lazy"
                    decoding="async"
                    width={48}
                    height={48}
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Card Container */}
                <Card className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${it.categoryColor}`}>
                      {it.category}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium px-2.5 py-0.5 rounded-full border border-border/60 bg-muted/50">
                      {it.date}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold text-foreground mt-2">
                    {it.title}
                  </h3>

                  <div className="text-primary font-medium text-sm mt-0.5">{it.org}</div>
                  {it.location && (
                    <div className="text-muted-foreground text-xs sm:text-sm mt-0.5">{it.location}</div>
                  )}

                  {it.points.length > 0 && (
                    <ul className="mt-4 space-y-2 text-xs sm:text-sm text-muted-foreground">
                      {it.points.map((p) => (
                        <li key={p} className="flex gap-2.5 items-start">
                          <span className="text-primary mt-0.5 text-xs shrink-0">▹</span>
                          <span className="leading-relaxed">{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {it.certificateUrl && (
                    <div className="mt-5 pt-1">
                      <a
                        href={it.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex"
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full gap-1.5 text-xs font-medium border-border/70 text-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all"
                        >
                          <span>View Certificate</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      </a>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setIsSubmitting(true);
    setStatus("idle");
    try {
      await emailjs.send(
        "service_tuwxhq9",
        "template_absrp3z",
        {
          name: formData.name,
          from_name: formData.name,
          from_email: formData.email,
          message: formData.subject ? `Subject: ${formData.subject}\n\n${formData.message}` : formData.message,
          time: new Date().toLocaleString(),
        },
        "XZAxDwdVdaqy2V4oi"
      );
      setStatus("success");
      logAnalyticsEvent("contact_form_submit", { status: "success" });
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setStatus("idle"), 4000);
    } catch (error) {
      console.error(error);
      logAnalyticsEvent("contact_form_submit", { status: "failed", error: error instanceof Error ? error.message : String(error) });
      setStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const cards = [
    { icon: Mail, label: "Direct Email", value: "unarmudasir@gmail.com", href: "mailto:unarmudasir@gmail.com" },
    { icon: Phone, label: "Phone & WhatsApp", value: "+92 326 8920883", href: "tel:+923268920883" },
    { icon: Linkedin, label: "LinkedIn Profile", value: "in/mudasir-ali-442196261", href: "https://www.linkedin.com/in/mudasir-ali-442196261" },
    { icon: Github, label: "GitHub Profile", value: "github.com/mudasirunar", href: "https://github.com/mudasirunar" },
  ];

  return (
    <section id="contact" className="relative py-20 sm:py-24 px-4 sm:px-6 overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto">
        <SectionHeader
          eyebrow="Get In Touch"
          title="Let's Build Something Exceptional"
          subtitle="Open to full-time engineering roles, freelance opportunities, or technical collaboration."
        />

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Quick Contact Cards */}
          <div className="lg:col-span-2 space-y-3.5">
            {cards.map((c) => (
              <a key={c.label} href={c.href} target="_blank" rel="noreferrer" className="block group">
                <Card className="p-4 sm:p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-xs hover:shadow-card hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-105 transition-all duration-200 shrink-0">
                    <c.icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-muted-foreground font-medium">{c.label}</div>
                    <div className="font-semibold text-sm sm:text-base text-foreground truncate group-hover:text-primary transition-colors">{c.value}</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0" />
                </Card>
              </a>
            ))}

            <Card className="p-4 sm:p-5 rounded-2xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-xs flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-muted/60 border border-border/60 flex items-center justify-center text-muted-foreground shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground font-medium">Alternative Contact</div>
                <div className="font-medium text-sm sm:text-base text-foreground">+92 312 3842557</div>
              </div>
            </Card>
          </div>

          {/* Form Card */}
          <Card className="lg:col-span-3 p-6 sm:p-8 rounded-3xl border border-slate-400/70 dark:border-white/[0.15] ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] bg-card/60 dark:bg-card/55 shadow-card">
            <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-foreground">
                    Your Name <span className="text-primary">*</span>
                  </label>
                  <Input
                    required
                    className="mt-1.5 rounded-xl border-border/70 bg-background/50 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/60 transition-all text-sm"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-medium text-foreground">
                    Your Email <span className="text-primary">*</span>
                  </label>
                  <Input
                    required
                    type="email"
                    className="mt-1.5 rounded-xl border-border/70 bg-background/50 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/60 transition-all text-sm"
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs sm:text-sm font-medium text-foreground">
                  Subject / Topic
                </label>
                <Input
                  className="mt-1.5 rounded-xl border-border/70 bg-background/50 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/60 transition-all text-sm"
                  placeholder="Opportunity: Android Engineer / Project Consultation"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs sm:text-sm font-medium text-foreground">
                  Message <span className="text-primary">*</span>
                </label>
                <Textarea
                  required
                  className="mt-1.5 rounded-xl border-border/70 bg-background/50 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/60 transition-all min-h-32 text-sm resize-none"
                  placeholder="Describe your project, role scope, or question..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                size="lg"
                className="rounded-full w-full shadow-glow bg-primary hover:bg-primary/90 text-primary-foreground font-semibold cursor-pointer transition-all duration-200"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Message...
                  </span>
                ) : status === "success" ? (
                  <span className="flex items-center gap-2 text-white">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Message Delivered Successfully!
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Send Message
                    <Send className="w-4 h-4" />
                  </span>
                )}
              </Button>

              {status === "error" && (
                <p className="text-destructive text-xs sm:text-sm text-center pt-1">
                  Failed to send message. Please reach out directly to unarmudasir@gmail.com.
                </p>
              )}
            </form>
          </Card>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-border/70 py-12 px-4 sm:px-6 bg-card/40 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.history.replaceState(null, "", "/");
              document.title = "Mudasir Ali | Portfolio";
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="font-display font-bold text-lg tracking-tight text-foreground hover:text-primary transition-colors"
          >
            Mudasir.tech
          </a>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Engineering high-performance mobile &amp; web solutions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {[
            { icon: Github, href: "https://github.com/mudasirunar", label: "GitHub" },
            { icon: Linkedin, href: "https://www.linkedin.com/in/mudasir-ali-442196261", label: "LinkedIn" },
            { icon: Mail, href: "mailto:unarmudasir@gmail.com", label: "Email" },
          ].map((s, i) => (
            <a
              key={i}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              className="w-10 h-10 rounded-full border border-border/70 bg-card/60 backdrop-blur-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-primary/10 hover:shadow-glow hover:-translate-y-0.5 transition-all duration-200"
            >
              <s.icon className="w-4 h-4" />
            </a>
          ))}
        </div>

        <div className="text-xs sm:text-sm text-muted-foreground text-center md:text-right">
          © {new Date().getFullYear()} Mudasir Ali · All rights reserved.
        </div>
      </div>
    </footer>
  );
}

/**
 * Lets the browser skip style, layout & paint for below-the-fold sections that are off-screen
 * (content-visibility: auto). This is the big win for theme switching on old phones/laptops: toggling `.dark`
 * then only restyles what is actually on screen instead of the entire ~4,000-node page.
 *
 * Each section's placeholder size is its real measured height (after fonts load), so scroll length, the
 * scrollbar and #anchor navigation stay pixel-identical. Visuals are unchanged: on-screen content renders exactly as before.
 */
function useOffscreenRenderSkipping() {
  useEffect(() => {
    if (typeof CSS === "undefined" || !CSS.supports("content-visibility", "auto")) return;

    const SECTION_IDS = ["about", "skills", "services", "projects", "writing", "experience", "contact"];
    const getTargets = () =>
      [
        ...SECTION_IDS.map((id) => document.getElementById(id)),
        document.querySelector<HTMLElement>("body > div footer, footer"),
      ].filter((el): el is HTMLElement => !!el);

    let cancelled = false;
    let resizeTimer: number | null = null;
    let lastWidth = window.innerWidth;

    const apply = () => {
      if (cancelled) return;
      const els = getTargets();
      // Measure true rendered heights in one layout pass, then enable skipping with exact placeholders
      els.forEach((el) => {
        el.style.contentVisibility = "";
        el.style.containIntrinsicSize = "";
      });
      const heights = els.map((el) => el.offsetHeight);
      els.forEach((el, i) => {
        if (heights[i] > 0) {
          el.style.containIntrinsicSize = `auto ${heights[i]}px`;
          el.style.contentVisibility = "auto";
        }
      });
    };

    const schedule = () => {
      const idle = (window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      }).requestIdleCallback;
      if (idle) idle(apply, { timeout: 2000 });
      else window.setTimeout(apply, 600);
    };

    const start = () => {
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      fontsReady.then(schedule, schedule);
    };

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    // Section heights only change meaningfully when the width changes (ignore mobile URL-bar height changes)
    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(apply, 350);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
      window.removeEventListener("resize", onResize);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    };
  }, []);
}

export function Portfolio() {
  useOffscreenRenderSkipping();
  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/20 selection:text-foreground">
      <SiteBackground />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Services />
        <Projects />
        <Writing />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
