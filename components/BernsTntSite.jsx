"use client";

import { useEffect } from "react";
import SiteMarkup from "./SiteMarkup";
import IMG from "../lib/images";
import SITE_CONFIG from "../lib/site-config";
import { runSite } from "../lib/run-site";

export default function BernsTntSite() {
  useEffect(() => {
    window.IMG = IMG;
    window.SITE_CONFIG = SITE_CONFIG;
    if (window.__BERNS_TNT_BOOTED__) return;
    window.__BERNS_TNT_BOOTED__ = true;
    runSite();
  }, []);

  return <SiteMarkup />;
}
