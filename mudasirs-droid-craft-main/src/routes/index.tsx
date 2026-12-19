import { createFileRoute } from "@tanstack/react-router";
import { Portfolio } from "@/components/Portfolio";
import profileImg from "../assets/profile.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mudasir Ali | Portfolio" },
      { name: "description", content: "Mudasir Ali is a Software Engineer specializing in high-performance Android (Kotlin, Jetpack Compose), Flutter, and full-stack web apps in Karachi, Pakistan." },
      { name: "keywords", content: "Mudasir Ali, Mudasir, Software Engineer, Android Developer, Flutter Developer, iOS Developer, Mobile App Developer, Web Developer, Kotlin, Jetpack Compose, Swift, React, Vite, Karachi, Pakistan, mudasir.tech, Portfolio" },
      { name: "author", content: "Mudasir Ali" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "theme-color", content: "#090d16" },

      // Open Graph / Facebook / LinkedIn
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Mudasir Ali — Software Engineer" },
      { property: "og:locale", content: "en_US" },
      { property: "og:url", content: "https://mudasir.tech/" },
      { property: "og:title", content: "Mudasir Ali — Software Engineer | Android, Flutter & Web" },
      { property: "og:description", content: "Mudasir Ali is a Software Engineer specializing in high-performance Android (Kotlin, Jetpack Compose), Flutter, and full-stack web apps in Karachi, Pakistan." },
      { property: "og:image", content: "https://mudasir.tech/og-preview.jpg" },
      { property: "og:image:secure_url", content: "https://mudasir.tech/og-preview.jpg" },
      { property: "og:image:alt", content: "Mudasir Ali - Software Engineer Portfolio Preview" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:type", content: "image/jpeg" },

      // Twitter Cards
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Mudasir Ali — Software Engineer | Android, Flutter & Web" },
      { name: "twitter:description", content: "Mudasir Ali is a Software Engineer specializing in high-performance Android (Kotlin, Jetpack Compose), Flutter, and full-stack web apps in Karachi, Pakistan." },
      { name: "twitter:image", content: "https://mudasir.tech/og-preview.jpg" },
      { name: "twitter:image:alt", content: "Mudasir Ali - Software Engineer Portfolio Preview" },
    ],
    links: [
      { rel: "canonical", href: "https://mudasir.tech/" },
      { rel: "preload", as: "image", href: profileImg, type: "image/webp" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ProfilePage",
              "@id": "https://mudasir.tech/#profilepage",
              "url": "https://mudasir.tech/",
              "name": "Mudasir Ali — Software Engineer Portfolio",
              "isPartOf": {
                "@type": "WebSite",
                "@id": "https://mudasir.tech/#website",
                "url": "https://mudasir.tech/",
                "name": "Mudasir Ali — Software Engineer",
                "description": "Portfolio of Mudasir Ali — Software Engineer specializing in Android, Flutter, and Web Development.",
                "inLanguage": "en-US",
              },
              "mainEntity": {
                "@type": "Person",
                "@id": "https://mudasir.tech/#person",
                "name": "Mudasir Ali",
                "url": "https://mudasir.tech/",
                "image": `https://mudasir.tech${profileImg}`,
                "jobTitle": "Software Engineer",
                "description": "Software Engineer specializing in high-performance native & cross-platform mobile apps (Kotlin, Jetpack Compose, Flutter, iOS/Swift) and full-stack web solutions.",
                "alumniOf": {
                  "@type": "CollegeOrUniversity",
                  "name": "Sir Syed University of Engineering and Technology",
                },
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "Karachi",
                  "addressCountry": "PK",
                },
                "sameAs": [
                  "https://tensorvale.dev",
                  "https://github.com/mudasirunar",
                  "https://www.linkedin.com/in/mudasir-ali-442196261",
                ],
                "knowsAbout": [
                  "Android Development",
                  "Kotlin",
                  "Jetpack Compose",
                  "Flutter",
                  "Dart",
                  "iOS Development",
                  "Swift",
                  "React",
                  "TypeScript",
                  "Firebase",
                  "Supabase",
                  "Clean Architecture",
                  "MVVM",
                ],
              },
            },
            {
              "@type": "ItemList",
              "@id": "https://mudasir.tech/#projects",
              "name": "Featured Software Applications by Mudasir Ali",
              "itemListElement": [
                {
                  "@type": "SoftwareApplication",
                  "position": 1,
                  "name": "ApplyTrack",
                  "operatingSystem": "Android, Web",
                  "applicationCategory": "BusinessApplication",
                  "description": "Offline-first job application tracker featuring a native Jetpack Compose Android client and React 19 companion with Supabase Storage.",
                  "url": "https://applytrack.vercel.app/",
                },
                {
                  "@type": "SoftwareApplication",
                  "position": 2,
                  "name": "SmartLedger",
                  "operatingSystem": "Android",
                  "applicationCategory": "FinanceApplication",
                  "description": "Intelligent personal finance and ledger tracking application built with Kotlin, Room Database, and predictive analytics.",
                  "url": "https://github.com/mudasirunar/SmartLedger",
                },
                {
                  "@type": "SoftwareApplication",
                  "position": 3,
                  "name": "Healthcare App",
                  "operatingSystem": "Android, iOS",
                  "applicationCategory": "HealthApplication",
                  "description": "Cross-platform Flutter telemedicine and clinic management app unifying Patient, Doctor, and Admin portals with Riverpod, GoRouter, atomic Firestore slot-locking, and Firebase Cloud Functions push notifications.",
                  "url": "https://github.com/mudasirunar/Healthcare-And-Doctor-Appointment-Management-System",
                },
                {
                  "@type": "SoftwareApplication",
                  "position": 4,
                  "name": "Shopping App",
                  "operatingSystem": "Android, iOS",
                  "applicationCategory": "ShoppingApplication",
                  "description": "Cross-platform Flutter shopping application featuring a 50-product catalog, guest-to-authenticated Cloud Firestore synchronization, normalized order deduplication, UID-scoped security rules, and Vercel/Brevo OTP password resets.",
                  "url": "https://github.com/mudasirunar/Shopping-App-Flutter",
                },
                {
                  "@type": "SoftwareApplication",
                  "position": 5,
                  "name": "Trading App",
                  "operatingSystem": "Android, iOS",
                  "applicationCategory": "FinanceApplication",
                  "description": "Cross-platform Flutter paper-trading and stock market terminal featuring a Geometric Brownian Motion tick engine, Market/Limit/Stop-Loss order matching, custom Canvas candlestick charts, and native iOS UIKit controls.",
                  "url": "https://github.com/mudasirunar/trading-app-flutter",
                },
                {
                  "@type": "SoftwareApplication",
                  "position": 6,
                  "name": "PulseGrid",
                  "operatingSystem": "Android, iOS",
                  "applicationCategory": "UtilitiesApplication",
                  "description": "Offline-first Flutter emergency incident coordination app built with BLoC, GetIt, SQLite SSOT, bi-directional Cloud Firestore sync, tombstone conflict resolution, and GPS reverse geocoding.",
                  "url": "https://github.com/mudasirunar/pulsegrid",
                },
                {
                  "@type": "SoftwareApplication",
                  "position": 7,
                  "name": "AI Bill Optimizer (FYP)",
                  "operatingSystem": "Web, Python Backend",
                  "applicationCategory": "UtilitiesApplication",
                  "description": "AI-powered electricity bill optimizer and 24-hour load forecaster using Random Forest and Bi-LSTM neural networks.",
                  "url": "https://bill-optimizer.vercel.app/",
                },
              ],
            },
            {
              "@type": "Blog",
              "@id": "https://tensorvale.dev/#blog",
              "name": "TensorVale",
              "url": "https://tensorvale.dev",
              "description": "Independent Tech & AI engineering publication featuring evergreen architecture guides, verified benchmarks, interactive tools, and visual cheat sheets across AI, web development, cloud, databases, security, and hardware.",
              "inLanguage": "en-US",
              "author": {
                "@id": "https://mudasir.tech/#person",
              },
              "publisher": {
                "@id": "https://mudasir.tech/#person",
              },
              "blogPost": [
                {
                  "@type": "TechArticle",
                  "headline": "How AI Agents Work: Tools, Memory, and Planning Explained",
                  "url": "https://tensorvale.dev/ai/how-ai-agents-work",
                  "author": {
                    "@id": "https://mudasir.tech/#person",
                  },
                },
                {
                  "@type": "TechArticle",
                  "headline": "Next.js vs. React + Vite: Which Should You Choose?",
                  "url": "https://tensorvale.dev/dev/nextjs-vs-react-vite",
                  "author": {
                    "@id": "https://mudasir.tech/#person",
                  },
                },
                {
                  "@type": "TechArticle",
                  "headline": "Best Free AI Coding Assistants in 2026: Copilot, Cursor, Antigravity & Local AI",
                  "url": "https://tensorvale.dev/tools/best-free-ai-coding-assistants",
                  "author": {
                    "@id": "https://mudasir.tech/#person",
                  },
                },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: Portfolio,
});
