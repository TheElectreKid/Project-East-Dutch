import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import { resultData } from '../voyage.js'

let blink = 0
let showPrompt = true

function textWidth(font, text, size) {
    const m = guiComponents.measureText(font, text, size, 2)
    return typeof m === 'number' ? m : (m?.x ?? m?.width ?? 0)
}

function centered(font, text, y, size, color) {
    r.DrawTextEx(font, text, { x: 320 - textWidth(font, text, size) / 2, y }, size, 2, color)
}

export function draw(gameState, font) {
    textureLoader.drawVoyageBG("sky0")
    textureLoader.drawWater()
    r.DrawRectangle(0, 0, 640, 480, { r: 0, g: 0, b: 0, a: 170 })

    centered(font, "GAME OVER", 100, 40, r.RED)
    centered(font, resultData.cause || "Your voyage ended in tragedy.", 170, 12, r.RAYWHITE)

    if (resultData.voyage) {
        const d = resultData
        centered(font, d.commission.title ?? "", 220, 12, r.GRAY)
        centered(font, `Survived ${d.voyage.daysElapsed} days  |  ${Math.floor(d.commission.completionPct)}% of the route`, 245, 12, r.GRAY)
    }

    blink += r.GetFrameTime()
    if (blink >= 0.5) { showPrompt = !showPrompt; blink = 0 }
    if (showPrompt) centered(font, "PRESS ENTER TO RETURN TO TITLE", 340, 12, r.RAYWHITE)
    centered(font, "Your last save is untouched.", 370, 10, r.GRAY)
}
