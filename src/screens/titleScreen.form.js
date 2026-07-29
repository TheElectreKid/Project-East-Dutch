import r from 'raylib'
import { textureLoader } from '../texture.js'

let blinkTimer = 0
let showStartPrompt = true

function draw(gameState, font) {
    textureLoader.drawBackground("bg0")

    blinkTimer += r.GetFrameTime()
    if (blinkTimer >= 0.5) {
        showStartPrompt = !showStartPrompt
        blinkTimer = 0
    }



    r.DrawTextEx(font, "PROJECT EAST DUTCH", { x: 118, y: 180 }, 20, 2, r.RAYWHITE)
    r.DrawTextEx(font, "SCURVY InDev", {x: 10, y: 460}, 10, 2, r.RAYWHITE)

    if (showStartPrompt) {
        r.DrawTextEx(font, "PRESS ENTER TO START", { x: 180, y: 350 }, 12, 2, r.RAYWHITE)
    }
}

export { draw }