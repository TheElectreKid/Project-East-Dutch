import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import { resultData } from '../voyage.js'

const RATING_COLORS = { S: r.GOLD, A: r.GREEN, B: r.SKYBLUE, C: r.WHITE, D: r.ORANGE, E: r.RED }

function textWidth(font, text, size) {
    const m = guiComponents.measureText(font, text, size, 2)
    return typeof m === 'number' ? m : (m?.x ?? m?.width ?? 0)
}

export function draw(gameState, font) {
    textureLoader.drawVoyageBG("sky0")
    textureLoader.drawWater()
    const d = resultData
    if (!d.commission) return
    guiComponents.drawPanel(60, 30, 520, 410)

    const title = "VOYAGE COMPLETE"
    r.DrawTextEx(font, title, { x: 320 - textWidth(font, title, 20) / 2, y: 46 }, 20, 2, r.GOLD)
    r.DrawTextEx(font, String(d.commission.title ?? ""), { x: 90, y: 82 }, 12, 2, r.RAYWHITE)

    r.DrawTextEx(font, "RATING", { x: 440, y: 110 }, 12, 2, r.RAYWHITE)
    r.DrawTextEx(font, d.rating ?? "-", { x: 460, y: 130 }, 60, 2, RATING_COLORS[d.rating] ?? r.WHITE)

    const rows = [
        `Days at sea:   ${d.voyage.daysElapsed}`,
        `Cargo kept:    ${d.crew.cargo}/${d.crew.cargoStart}`,
        `Crew alive:    ${d.crew.survivingCount}/${d.crew.totalInitial}`,
        `Crew health:   ${Math.round(d.crew.meanHealth)}%`,
        `Ship hull:     ${d.ship.durabilityPct}%`,
    ]
    rows.forEach((t, i) => r.DrawTextEx(font, t, { x: 90, y: 120 + i * 24 }, 12, 2, r.RAYWHITE))

    const money = [
        `Payout:        ${d.commission.payout}C`,
        `Rating bonus:  x${d.multiplier}  =  ${d.reward}C`,
        `Crew wages:   -${d.wages}C`,
        `NET:           ${d.net >= 0 ? "+" : ""}${d.net}C`,
    ]
    money.forEach((t, i) => r.DrawTextEx(font, t, { x: 90, y: 270 + i * 24 }, 12, 2, i === 3 ? r.GOLD : r.RAYWHITE))

    const prompt = "PRESS ENTER TO COLLECT AND RETURN TO PORT"
    r.DrawTextEx(font, prompt, { x: 320 - textWidth(font, prompt, 10) / 2, y: 405 }, 10, 2, r.RAYWHITE)
}
