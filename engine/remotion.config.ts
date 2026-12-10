import fs from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setEntryPoint("src/index.ts");
// videos read images / sounds / voice from the project's 3-assets folder
Config.setPublicDir("../3-assets");

const browserCandidates = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
];

const localBrowser = browserCandidates.find((p) => fs.existsSync(p));
if (localBrowser) {
  Config.setBrowserExecutable(localBrowser);
  Config.setChromeMode("chrome-for-testing");
}
