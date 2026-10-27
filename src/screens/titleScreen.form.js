import r from 'raylib'
import { textureLoader } from '../texture.js'

let blinkTimer = 0
let showStartPrompt = true

function draw(gameState, font) {
    //I loved the scrolling background so much I just had to make it the title screen
    textureLoader.drawVoyageBG("sky0")
    textureLoader.drawWater(0, 300)

    textureLoader.drawTitle(80, 80, 2.0)

    blinkTimer += r.GetFrameTime()
    if (blinkTimer >= 0.5) {
        showStartPrompt = !showStartPrompt
        blinkTimer = 0
    }



    // r.DrawTextEx(font, "PROJECT EAST DUTCH", { x: 118, y: 180 }, 20, 2, r.RAYWHITE)
    r.DrawTextEx(font, "SCURVY InDev", {x: 10, y: 460}, 10, 2, r.RAYWHITE)

    if (showStartPrompt) {
        r.DrawTextEx(font, "PRESS ENTER TO START", { x: 180, y: 340 }, 12, 2, r.RAYWHITE)
    }
}

export { draw }