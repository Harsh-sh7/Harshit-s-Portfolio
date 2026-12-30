"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
    isDarkMode: false,
    toggleTheme: () => { },
});

export const useTheme = () => useContext(ThemeContext);

// The inline script in layout.js sets the `dark` class before paint, so this
// provider only mirrors that state. It always renders its children: returning
// null here used to make the server send an empty page.
export const ThemeProvider = ({ children }) => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the class the inline script set
        setIsDarkMode(document.documentElement.classList.contains("dark"));
    }, []);

    const apply = (dark) => {
        document.documentElement.classList.toggle("dark", dark);
        try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { }
        setIsDarkMode(dark);
    };

    // origin: the point the new theme grows from, usually the toggle button
    const toggleTheme = (origin) => {
        const root = document.documentElement;
        const next = !root.classList.contains("dark");
        const reduce = !root.classList.contains("motion");
        if (!document.startViewTransition || reduce) return apply(next);

        const x = origin?.x ?? window.innerWidth;
        const y = origin?.y ?? 0;
        const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        root.style.setProperty("--vt-x", `${x}px`);
        root.style.setProperty("--vt-y", `${y}px`);
        root.style.setProperty("--vt-r", `${r}px`);
        document.startViewTransition(() => apply(next));
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
