import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import { crewManage } from '../crew.js'
import { shipManage } from '../ships.js'
import {
    menuMode,
    MODE,
    mainMenuIndex,
    MENU_ITEMS,
    currentShipName,
    currentShipSpeed,
    currentShipDurability,
    crewCount,
    crewCapacity,
    activeCommissionTitle,
    activeCommissionDescription,
    activeCommissionStats
} from './departure.logic.js'

function draw (gameState, font) {
if (gameState.loadingScreen) {
    r.ClearBackground(r.BLACK)
        switch (gameState.loadingIndex % 4) {
            case 0: r.DrawTextEx(font, "NOW LOADING   ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 1: r.DrawTextEx(font, "NOW LOADING.  ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 2: r.DrawTextEx(font, "NOW LOADING.. ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 3: r.DrawTextEx(font, "NOW LOADING...", { x: 300, y: 440 }, 20, 2, r.WHITE); break
        }
}
else if (!gameState.loadingScreen) {
    r.ClearBackground(r.WHITE)
    mainFormRender(font)
}
}

function mainFormRender(font) {
    textureLoader.drawBackground("bg1")
// Controls
    r.DrawTextEx(font, "Move Sel: Arrow Keys", {x: 10, y: 430}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Select: Enter", {x: 10, y: 445}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Back: Esc", {x: 10, y: 460}, 10, 2, r.RAYWHITE)
//==================================================================================
// Title Holder
    guiComponents.drawPanel(30, 34, 280, 60)
    const titleWidth = guiComponents.measureText(font, "Departure", 14, 2)
    r.DrawTextEx(font, "Departure", { x: 30 + (280 - titleWidth) / 2, y: 57 }, 14, 2, r.RAYWHITE)

//==================================================================================
// Main Menu
    guiComponents.drawPanel(50, 80, 300, 150)
    guiComponents.drawMenuList(MENU_ITEMS, mainMenuIndex, 70, 100, 24, font, {
        fontSize: 14,
        selectedColor: r.YELLOW,
        selector: ">"
    })

//==================================================================================
// Ship Status
    guiComponents.drawPanel(50, 250, 300, 170)
    r.DrawTextEx(font, `Ship: ${currentShipName}`, { x: 70, y: 270 }, 12, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Status:", { x: 70, y: 292 }, 12, 2, r.RAYWHITE)
    r.DrawTextEx(font, `Speed: ${currentShipSpeed}`, { x: 90, y: 314 }, 11, 2, r.WHITE)
    r.DrawTextEx(font, `Durability: ${currentShipDurability}`, { x: 90, y: 334 }, 11, 2, r.WHITE)
    r.DrawTextEx(font, `Crew: ${crewCount}/${crewCapacity}`, { x: 90, y: 354 }, 11, 2, r.WHITE)

//==================================================================================
// Commission Info
    guiComponents.drawPanel(360, 80, 240, 340)
    {
        const boxX = 380
        const boxWidth = 208
        let y = 100

        for (const line of guiComponents.wrapText(font, activeCommissionTitle, 11, 2, boxWidth)) {
            r.DrawTextEx(font, line, { x: boxX, y }, 11, 2, r.RAYWHITE)
            y += 15
        }
        y += 10
        for (const line of guiComponents.wrapText(font, activeCommissionDescription, 10, 2, boxWidth)) {
            r.DrawTextEx(font, line, { x: boxX, y }, 10, 2, r.WHITE)
            y += 14
        }
    }

//==================================================================================
    //This block must not draw while crewManage or shipManage are open: both of
    //them check the same shared prompt state and draw it themselves (at their
    //own size/position), so drawing it here too would double it on screen.
    if (guiComponents.isPromptActive() && !crewManage.active && !shipManage.active) {
        guiComponents.drawPromptEx(font, 600, 110)
    }
    if (guiComponents.isPopUpActive()) {
        guiComponents.drawPopUp(font)
    }

    crewManage.draw(font)
    shipManage.draw(font)


    drawReviewCommission(font)

//==================================================================================
}

//==================================================================================
// Review Commission overlay: darkened backdrop, one centered panel, full detail.
// Self-contained like crewManage.draw()/shipManage.draw(), no-ops when closed.
//==================================================================================
function drawReviewCommission(font) {
    if (menuMode !== MODE.REVIEW_COMMISSION) return

    guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
        borderEnabled: false,
        fillColor: r.BLACK,
        opacity: 0.45,
    })

    const panelX = 70, panelY = 40, panelW = 500, panelH = 400
    guiComponents.drawPanel(panelX, panelY, panelW, panelH, { borderThickness: 3 })

    const textX = panelX + 24
    const textWidth = panelW - 48
    let y = panelY + 18

    for (const line of guiComponents.wrapText(font, activeCommissionTitle, 14, 2, textWidth)) {
        r.DrawTextEx(font, line, { x: textX, y }, 14, 2, r.RAYWHITE)
        y += 20
    }
    y += 10

    for (const stat of activeCommissionStats) {
        r.DrawTextEx(font, stat, { x: textX, y }, 11, 2, r.WHITE)
        y += 17
    }
    y += 10

    for (const line of guiComponents.wrapText(font, activeCommissionDescription, 10, 2, textWidth)) {
        r.DrawTextEx(font, line, { x: textX, y }, 10, 2, r.WHITE)
        y += 14
    }

    r.DrawTextEx(font, "Back: Esc", { x: textX, y: panelY + panelH - 24 }, 10, 2, r.RAYWHITE)
}

export { draw }