import r from 'raylib'
import { textureLoader } from '../texture.js'

let blinkTimer = 0
let showPrompt = true

function draw(gameState, font) {
    textureLoader.drawBackground0()

    blinkTimer += r.GetFrameTime()
    if (blinkTimer >= 0.5) {
        showPrompt = !showPrompt
        blinkTimer = 0
    }


    r.DrawTextEx(font, "PROJECT EAST DUTCH", { x: 118, y: 180 }, 20, 2, r.RAYWHITE)

    if (showPrompt) {
        r.DrawTextEx(font, "PRESS ENTER TO START", { x: 180, y: 350 }, 12, 2, r.RAYWHITE)
    }
}

export { draw }