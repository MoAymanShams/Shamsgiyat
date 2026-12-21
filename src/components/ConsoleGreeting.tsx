"use client";

import { useEffect } from "react";

let greeted = false;

export function ConsoleGreeting() {
  useEffect(() => {
    if (greeted) return;
    greeted = true;

    console.info(
      "%c☀ Shamsgiyat — الشمس للبرمجيات%c\nBuilt with architectural clarity & warm human craft.\nVerify releases: /verify · Source: https://github.com/MoAymanShams/Shamsgiyat",
      "color:#DC6B41;font-family:Georgia,serif;font-size:15px;font-weight:600;padding:4px 0;",
      "color:#7A4C3C;font-family:monospace;font-size:11px;line-height:1.7;"
    );
  }, []);

  return null;
}
