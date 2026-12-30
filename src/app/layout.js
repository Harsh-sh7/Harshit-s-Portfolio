import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../context/ThemeContext";
import { PortfolioDataProvider } from "../context/PortfolioData";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LayoutWrapper } from "@/components/layout-wrapper";
import ScrollToHash from "@/components/scroll-to-hash";
import { getServerPortfolioData } from "@/lib/server-data";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

// Rebuild the server-rendered HTML at most once a minute
export const revalidate = 60;

const SITE_URL = "https://harshit-shakya-portfolio.vercel.app";
const DESCRIPTION =
  "Harshit Shakya builds web apps with TypeScript, React and Next.js, and puts agentic AI inside them with LangChain and LangGraph. Projects, experience and contact.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Harshit Shakya — Full-stack developer & AI engineer",
    template: "%s · Harshit Shakya",
  },
  description: DESCRIPTION,
  authors: [{ name: "Harshit Shakya", url: SITE_URL }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Harshit Shakya",
    title: "Harshit Shakya — Full-stack developer & AI engineer",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Harshit Shakya — Full-stack developer & AI engineer",
    description: DESCRIPTION,
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

// Applies the saved or system theme before first paint, so there is no flash
const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;var h=document.documentElement;if(d)h.classList.add('dark');var m=localStorage.getItem('motion');if(m?m==='on':!window.matchMedia('(prefers-reduced-motion: reduce)').matches){h.classList.add('motion');setTimeout(function(){if(!window.__motion)h.classList.remove('motion')},4000)}}catch(e){}})()`;

export default async function RootLayout({ children }) {
  const initial = await getServerPortfolioData();

  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <PortfolioDataProvider initial={initial}>
            <TooltipProvider delayDuration={0}>
              <LayoutWrapper>{children}</LayoutWrapper>
            </TooltipProvider>
          </PortfolioDataProvider>
        </ThemeProvider>
        <ScrollToHash />
      </body>
    </html>
  );
}
