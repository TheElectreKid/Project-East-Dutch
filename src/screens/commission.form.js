import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import {
    listMode,
    difficultyList,
    difficultyListIndex,
    activeDifficulty,
    commissionTitleList,
    commissionListIndex,
    infoTitle,
    infoStats,
    infoDescription
} from './commission.logic.js'

function draw (gameState, font) {
//Loading Screen Drawing! Use as boilerplate. NEEDS gameState object!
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

//==================================================================================
// Text helpers. They measure with the game font, so they can't drift from what is really drawn.
//==================================================================================
function measure(font, text, fontSize, spacing) {
    return r.MeasureTextEx(font, text, fontSize, spacing).x
}

//Cuts text with ".." so it fits maxWidth
function fitText(font, text, fontSize, spacing, maxWidth) {
    if (measure(font, text, fontSize, spacing) <= maxWidth) return text
    let cut = text
    while (cut.length > 0 && measure(font, cut + "...", fontSize, spacing) > maxWidth) {
        cut = cut.slice(0, -1)
    }
    return cut.trimEnd() + "..."
}

//Word wrap into lines that fit maxWidth
function wrapText(font, text, fontSize, spacing, maxWidth) {
    const lines = []
    let line = ""
    for (const word of text.split(" ")) {
        const attempt = line === "" ? word : `${line} ${word}`
        if (line !== "" && measure(font, attempt, fontSize, spacing) > maxWidth) {
            lines.push(line)
            line = word
        } else {
            line = attempt
        }
    }
    if (line !== "") lines.push(line)
    return lines
}

//==================================================================================
function mainFormRender(font) {
    textureLoader.drawBackground("bg5")

//==================================================================================
// Title Holder
    guiComponents.drawPanel(30, 34, 280, 60)
    const titleWidth = measure(font, "Commissions", 14, 2)
    r.DrawTextEx(font, "Commissions", { x: 30 + (280 - titleWidth) / 2, y: 57 }, 14, 2, r.RAYWHITE)

//==================================================================================
    guiComponents.drawPanel(50, 80, 300, 340)  //List Box
    guiComponents.drawPanel(360, 80, 240, 340) //Description Box

//==================================================================================
// Front list: Difficulty
if (listMode === "DIFFICULTY_SELECT") {
    r.DrawTextEx(font, "Difficulty:", { x: 80, y: 100 }, 14, 2, r.RAYWHITE)

    guiComponents.drawMenuList(difficultyList, difficultyListIndex, 60, 120, 20, font, {
        fontSize: 14,
        selectedColor: r.YELLOW,
        selector: ">"
    })
}
//==================================================================================
// Commissions of the chosen difficulty
if (listMode === "COMMISSION_LIST") {
    r.DrawTextEx(font, `${activeDifficulty}:`, { x: 80, y: 100 }, 14, 2, r.RAYWHITE)

    //Titles are long. Cut them to the list box, the description box shows the full title.
    const listX = 60
    const textStart = listX + measure(font, ">", 10, 2) + 8
    const maxTitleWidth = (350 - 12) - textStart
    const fittedTitles = commissionTitleList.map(title => fitText(font, title, 10, 2, maxTitleWidth))

    guiComponents.drawMenuList(fittedTitles, commissionListIndex, listX, 120, 20, font, {
        fontSize: 10,
        selectedColor: r.YELLOW,
        selector: ">"
    })
}
//==================================================================================
// Description Box
if (listMode === "DIFFICULTY_SELECT" || listMode === "COMMISSION_LIST") {
    const boxX = 380
    const boxWidth = 208
    let y = 100

    for (const line of wrapText(font, infoTitle, 10, 2, boxWidth)) {
        r.DrawTextEx(font, line, { x: boxX, y }, 10, 2, r.RAYWHITE)
        y += 14
    }
    y += 8

    for (const stat of infoStats) {
        r.DrawTextEx(font, stat, { x: boxX, y }, 10, 2, r.WHITE)
        y += 14
    }

    if (infoDescription !== "") {
        y += 8
        for (const line of wrapText(font, infoDescription, 10, 2, boxWidth)) {
            r.DrawTextEx(font, line, { x: boxX, y }, 10, 2, r.WHITE)
            y += 14
        }
    }
}
//==================================================================================
if (guiComponents.isPopUpActive()) {
    guiComponents.drawPopUp(font, {
        fontSize: 13,
        textColor: r.WHITE,
        borderThickness: 3
    });
}
//==================================================================================
    r.DrawTextEx(font, "Move Sel: Arrow Keys", {x: 10, y: 430}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Select: Enter", {x: 10, y: 445}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Back: Esc", {x: 10, y: 460}, 10, 2, r.RAYWHITE)
}

export { draw }