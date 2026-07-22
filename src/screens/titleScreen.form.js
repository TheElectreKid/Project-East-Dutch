import r from 'raylib'

let blinkTimer = 0
let showPrompt = true

function draw(gameState, font) {
    blinkTimer += r.GetFrameTime()
    if (blinkTimer >= 0.5) {
        showPrompt = !showPrompt
        blinkTimer = 0
    }

    r.DrawTextEx(font, "PROJECT EAST DUTCH", { x: 170, y: 220 }, 24, 2, r.RAYWHITE)

    if (showPrompt) {
        r.DrawTextEx(font, "PRESS ENTER TO START", { x: 260, y: 320 }, 12, 2, r.RAYWHITE)
    }
}

export { draw }