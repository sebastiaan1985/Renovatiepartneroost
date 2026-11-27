import { Config } from "@remotion/cli/config";

// In deze omgeving staat een headless Chromium klaar; lokaal kun je deze regel weglaten.
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
