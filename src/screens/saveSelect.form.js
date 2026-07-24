import r from 'raylib'
import { newNameTyping, saveSelectIndex } from './saveSelect.logic.js'
import { guiComponents } from "../guiComponents.js"
import { inputHandler } from '../input/inputHandler.js'

const saveSlotList = ['SLOT 0', 'SLOT 1', 'SLOT 2'] //We might change this to implement a used slot system in the gui where it displays a name and date of last save

function draw(gameState, font) {
    r.DrawTextEx(font, "SAVE SELECT", { x: 100, y: 160 }, 16, 2, r.RAYWHITE)

    guiComponents.drawPanel(80, 200, 480, 110, {
        borderThickness: 3,
    })

    guiComponents.drawMenuList(saveSlotList, saveSelectIndex, 110, 220, 24, font, {
        fontSize: 16,
        selectedColor: r.YELLOW,
        selector: ">>>"
    })

    if (newNameTyping) {
        guiComponents.drawPanel(160, 175, 300, 78, { borderThickness: 2 })
        r.DrawTextEx(font, "ENTER NAME:", { x: 172, y: 190 }, 12, 2, r.RAYWHITE)
        const displayedText = inputHandler.textBuffer.substring(0, 14)

        r.DrawTextEx(font, displayedText, { x: 172, y: 220 }, 18, 0, r.RAYWHITE)
    }


    if (guiComponents.isPromptActive()) {
        guiComponents.drawPrompt(font)
    }

    if (gameState.saveIsLoading) {
        guiComponents.drawPanel(160, 195, 300, 60, { borderThickness: 3 })
        r.DrawTextEx(font, "LOADING...", { x: 180, y: 215 }, 12, 2, r.RAYWHITE)
    }
}

export { draw }