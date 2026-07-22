import r from 'raylib'
import { newNameTyping, saveSelectIndex } from './saveSelect.logic.js'
import { guiComponents } from "../guiComponents.js"
import { inputHandler } from '../input/inputHandler.js'

const saveSlotList = ['SLOT 0', 'SLOT 1', 'SLOT 2'] //We might change this to implement a used slot system in the gui where it displays a name and date of last save

function draw(gameState, font) {
    r.DrawTextEx(font, "SAVE SELECT", { x: 170, y: 220 }, 18, 2, r.RAYWHITE)

    guiComponents.drawPanel(170, 275, 450, 110, {
        borderThickness: 3,
    })

    guiComponents.drawMenuList(saveSlotList, saveSelectIndex, 200, 300, 24, font, {
        fontSize: 14,
        selectedColor: r.YELLOW,
        selector: ">>>"
    })

    if (newNameTyping) {
        guiComponents.drawPanel(250, 240, 300, 78, { borderThickness: 3 })
        r.DrawTextEx(font, "ENTER NAME:", { x: 262, y: 255 }, 12, 2, r.RAYWHITE)
        const displayedText = inputHandler.textBuffer.substring(0, 14)

        r.DrawTextEx(font, displayedText, { x: 262, y: 290 }, 18, 0, r.RAYWHITE)
    }


    if (guiComponents.isPromptActive()) {
        guiComponents.drawPrompt(font)
    }

    if (gameState.saveIsLoading) {
        guiComponents.drawPanel(250, 260, 300, 60, { borderThickness: 3 })
        r.DrawTextEx(font, "LOADING...", { x: 270, y: 280 }, 12, 2, r.RAYWHITE)
    }
}

export { draw }