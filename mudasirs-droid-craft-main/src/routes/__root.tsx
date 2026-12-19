import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { logAnalyticsEvent } from "../lib/firebase";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Mudasir Ali | Portfolio" },
      { name: "description", content: "Mudasir Ali is a Software Engineer specializing in high-performance Android (Kotlin, Jetpack Compose), Flutter, and full-stack web apps in Karachi, Pakistan." },
      { name: "author", content: "Mudasir Ali" },
      { name: "keywords", content: "Mudasir Ali, Software Engineer, Android Developer, Flutter Developer, iOS Developer, Mobile App Developer, Web Developer, Kotlin, Jetpack Compose, Swift, React, Vite, Karachi, Pakistan, mudasir.tech" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "theme-color", content: "#090d16" },
      { property: "og:site_name", content: "Mudasir Ali — Software Engineer" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://mudasir.tech/" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "icon",
        href: "/favicon.ico",
        sizes: "48x48",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "192x192",
        href: "/favicon.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "/apple-touch-icon.png",
      },
      {
        rel: "canonical",
        href: "https://mudasir.tech/",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var r=document.documentElement;if(t==='light'){r.classList.remove('dark');r.style.colorScheme='light';r.dataset.theme='light';}else if(t==='dark'){r.classList.add('dark');r.style.colorScheme='dark';r.dataset.theme='dark';}else{var d=r.classList.contains('dark');r.style.colorScheme=d?'dark':'light';r.dataset.theme=d?'dark':'light';}}catch(e){}})();`,
          }}
        />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const SECTION_TITLES: Record<string, string> = {
  home: "Mudasir Ali | Portfolio",
  hero: "Mudasir Ali | Portfolio",
  about: "About | Mudasir Ali",
  skills: "Skills | Mudasir Ali",
  services: "Services | Mudasir Ali",
  projects: "Projects | Mudasir Ali",
  writing: "Writing & TensorVale | Mudasir Ali",
  experience: "Experience | Mudasir Ali",
  contact: "Contact | Mudasir Ali",
};

function getTitleForHash(rawHash: string): string {
  const key = rawHash.replace(/^#/, "").trim().toLowerCase();
  if (!key) return "Mudasir Ali | Portfolio";
  if (SECTION_TITLES[key]) return SECTION_TITLES[key];
  const formatted = key
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return formatted ? `${formatted} | Mudasir Ali` : "Mudasir Ali | Portfolio";
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();

  useEffect(() => {
    const syncTitle = () => {
      document.title = getTitleForHash(window.location.hash);
    };
    syncTitle();
    window.addEventListener("hashchange", syncTitle);
    return () => window.removeEventListener("hashchange", syncTitle);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    logAnalyticsEvent("page_view", {
      page_path: location.pathname,
      page_title: typeof document !== "undefined" ? document.title : "Mudasir Ali | Portfolio",
    });
  }, [location.pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
