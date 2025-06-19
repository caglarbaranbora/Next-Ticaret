"use client";

import { useState, useEffect } from "react";

type AdminTheme = "light" | "dark";

export function useAdminTheme() {
  const [theme, setTheme] = useState<AdminTheme>("light");

  useEffect(() => {
    // Local storage'dan tema tercihi oku
    const savedTheme = localStorage.getItem("admin-theme") as AdminTheme;
    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    }
  }, []);

  const applyTheme = (newTheme: AdminTheme) => {
    const adminRoot = document.querySelector("[data-admin-theme]");
    if (adminRoot) {
      adminRoot.setAttribute("data-admin-theme", newTheme);
    } else {
      // Admin layout'a tema attribute'u ekle
      document.documentElement.setAttribute("data-admin-theme", newTheme);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
    applyTheme(newTheme);
  };

  const setSpecificTheme = (newTheme: AdminTheme) => {
    setTheme(newTheme);
    localStorage.setItem("admin-theme", newTheme);
    applyTheme(newTheme);
  };

  return {
    theme,
    toggleTheme,
    setTheme: setSpecificTheme,
    isDark: theme === "dark",
  };
}
