import puppeteer from "puppeteer";

const base = "http://localhost:5173";
const browser = await puppeteer.launch({
  headless: "new",
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--enable-webgl",
  ],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push("console: " + m.text());
});

await page.goto(base, { waitUntil: "networkidle2", timeout: 30000 });
await new Promise((r) => setTimeout(r, 4500)); // let textures load
await page.screenshot({ path: "diag-gl.png" });

// move mouse over the scene center to trigger hover + parallax
await page.mouse.move(620, 420);
await new Promise((r) => setTimeout(r, 400));
await page.mouse.move(720, 460);
await new Promise((r) => setTimeout(r, 900));
await page.screenshot({ path: "diag-gl-hover.png" });

const info = await page.evaluate(() => {
  const cv = document.querySelector(".spiralgl canvas");
  const gl = cv && (cv.getContext("webgl2") || cv.getContext("webgl"));
  return {
    hasCanvas: !!cv,
    w: cv?.width,
    h: cv?.height,
    glLost: gl ? gl.isContextLost() : "no-gl",
  };
});
console.log("info:", JSON.stringify(info));
console.log("errors:", errors.length ? errors.join("\n") : "none");
await browser.close();
