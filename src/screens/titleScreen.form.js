import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from '../guiComponents.js'
import { DEV_MODE } from '../debug.js'

let blinkTimer = 0
let showStartPrompt = true

function draw(gameState, font) {
    //I loved the scrolling background so much I just had to make it the title screen
    textureLoader.drawVoyageBG("sky0")
    textureLoader.drawTitle(80, 50, 2.0)
    // textureLoader.drawFloatingShip('ship0', 180, 1.2);
    textureLoader.drawShip('Sloop', 180, 0, 1.2, undefined, true)
    textureLoader.drawWater()

    

    blinkTimer += r.GetFrameTime()
    if (blinkTimer >= 0.5) {
        showStartPrompt = !showStartPrompt
        blinkTimer = 0
    }



    // r.DrawTextEx(font, "PROJECT EAST DUTCH", { x: 118, y: 180 }, 20, 2, r.RAYWHITE)
    r.DrawTextEx(font, "SCURVY InDev", {x: 10, y: 460}, 10, 2, r.RAYWHITE)
    if (DEV_MODE) {
        r.DrawTextEx(font, "PRESS F2 to DEBUG GAMEPLAY!", {x: 10, y: 440}, 10, 2, r.RAYWHITE)
    }

    if (showStartPrompt) {
        r.DrawTextEx(font, "PRESS ENTER TO START", { x: 180, y: 340 }, 12, 2, r.RAYWHITE)
    }
}

export { draw }