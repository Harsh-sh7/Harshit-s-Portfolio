"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getPortfolioData } from "@/lib/dataCache";

const PortfolioContext = createContext({});

/**
 * Starts from the server-rendered data (instant, indexable), then refreshes
 * from the API so admin edits show up without waiting for revalidation.
 */
export function PortfolioDataProvider({ initial, children }) {
  const [data, setData] = useState(initial || {});

  useEffect(() => {
    let cancelled = false;
    getPortfolioData()
      .then((fresh) => {
        if (cancelled || !fresh) return;
        setData((prev) => ({
          ...prev,
          profile: fresh.profile ?? prev.profile,
          experiences: fresh.experiences ?? prev.experiences,
          projects: fresh.projects ?? prev.projects,
          // Fetch finished: anything still missing is genuinely unavailable
          settled: true,
        }));
      })
      .catch(() => !cancelled && setData((prev) => ({ ...prev, settled: true })));
    return () => { cancelled = true; };
  }, []);

  return <PortfolioContext.Provider value={data}>{children}</PortfolioContext.Provider>;
}

export const usePortfolio = () => useContext(PortfolioContext);
