import r from 'raylib'
import path from 'path'
import { FONTS } from './src/paths.js'
import { audioManager } from './src/audio.js'
import { startGame } from './src/main.js'

const screenWidth = 800
const screenHeight = 600
console.log("Project East Dutch ver 1.0.0.1 by J.Ramac")

r.InitWindow(screenWidth, screenHeight, "Project East Dutch")
r.SetExitKey(r.KEY_END)
r.SetTargetFPS(60)
r.InitAudioDevice()
r.IsAudioDeviceReady()
r.SetMasterVolume(100)
audioManager.initAudioManager()

const FONT_MAIN = r.LoadFont(path.join(FONTS, 'fontmain.ttf'))


startGame(FONT_MAIN)

r.CloseWindow()