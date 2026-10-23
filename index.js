import path from 'path'
import { FONTS, ASSETS } from './src/paths.js'
import { audioManager } from './src/audio.js'
import { textureLoader } from './src/texture.js'
import { startGame } from './src/main.js'
import { guiComponents } from './src/guiComponents.js'

import r from 'raylib'
const { FLAG_VSYNC_HINT, LoadRenderTexture, TEXTURE_FILTER_POINT } = r


//===============================================================================
const glyphs = {
  S: [" ▄█████▄", "██▀   ▀█", "▀██▄▄   ", "  ▀▀██▄ ", "█▄   ▀██", " ▀█████▀"],
  C: [" ▄█████▄", "██▀   ▀▀", "██      ", "██      ", "██▄   ▄▄", " ▀█████▀"],
  U: ["██▄  ▄██", "██    ██", "██    ██", "██    ██", "▀██▄▄██▀", "  ▀▀▀▀  "],
  R: ["██████▄ ", "██   ▀██", "██▄▄▄██▀", "██▀▀██▄ ", "██  ▀██▄", "▀▀    ▀▀"],
  V: ["██▄  ▄██", "▀██  ██▀", " ██▄▄██ ", " ▀████▀ ", "  ▀██▀  ", "   ▀▀   "],
  Y: ["██▄  ▄██", "▀██▄▄██▀", "  ▀██▀  ", "   ██   ", "   ██   ", "  ▄██▄  "],
};

const word = "SCURVY";
const colors = [220, 214, 208, 202, 196, 160]; // gold down to blood red
const reset = "\x1b[0m";

console.log();
for (let row = 0; row < 6; row++) {
  const line = [...word].map((ch) => glyphs[ch][row]).join(" ");
  console.log(`  \x1b[38;5;${colors[row]}m${line}${reset}`);
}
console.log(`\x1b[2m  ❖ ${"─".repeat(45)} ❖${reset}\n`);
console.log("SCURVY InDev by J.Ramac")

//===============================================================================

const screenWidth = 1152
const screenHeight = 864

r.SetConfigFlags(FLAG_VSYNC_HINT)
r.InitWindow(screenWidth, screenHeight, "SCURVY Indev")
textureLoader.initTextureManager()

const icon = r.LoadImage(path.join(ASSETS, "textures/icon.png"))
r.SetWindowIcon(icon)
r.UnloadImage(icon)

r.SetWindowMinSize(800, 600)

const gameScreenWidth = 640
const gameScreenHeight = 480

let target = LoadRenderTexture(gameScreenWidth, gameScreenHeight)
r.SetTextureFilter(target.texture, TEXTURE_FILTER_POINT)

r.SetTargetFPS(60)
r.InitAudioDevice()
r.IsAudioDeviceReady()
r.SetMasterVolume(100)
audioManager.initAudioManager()
r.SetExitKey(r.KEY_END)

const FONT_MAIN = r.LoadFont(path.join(FONTS, 'fontmain.ttf'))

guiComponents.init(gameScreenWidth, gameScreenHeight)

startGame(FONT_MAIN, target, gameScreenWidth, gameScreenHeight)

r.UnloadRenderTexture(target)
r.CloseWindow()