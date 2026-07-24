import path from 'path'
import { FONTS } from './src/paths.js'
import { audioManager } from './src/audio.js'
import { textureLoader } from './src/texture.js'
import { startGame } from './src/main.js'
import { guiComponents } from './src/guiComponents.js'

import r from 'raylib'
const { FLAG_VSYNC_HINT, LoadRenderTexture, TEXTURE_FILTER_POINT } = r

console.log("Project East Dutch ver 1.0.0.1 by J.Ramac")

const screenWidth = 960
const screenHeight = 720

r.SetConfigFlags(FLAG_VSYNC_HINT)
r.InitWindow(screenWidth, screenHeight, "Project East Dutch")
textureLoader.initTextureManager()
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