import r from 'raylib'
import { newNameTyping, saveSelectIndex, saveDisplay} from './saveSelect.logic.js'
import { guiComponents } from "../guiComponents.js"
import { inputHandler } from '../input/inputHandler.js'
import { textureLoader } from '../texture.js'

saveDisplay.handleSaveDataNames()

function draw(gameState, font) {
    textureLoader.drawVoyageBG("sky0")
    // textureLoader.drawFloatingShip('ship0', 180, 1.2);
    textureLoader.drawShip('Sloop', 180, 0, 1.2, undefined, true)
    textureLoader.drawWater()
    
    guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
        borderEnabled: false,
        fillColor: r.BLACK,
        opacity: 0.45,
        rounded: false,
        gradient: false
    })

    r.DrawTextEx(font, "SAVE SELECT", { x: 100, y: 160 }, 16, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Move Sel: Arrow Keys", {x: 10, y: 430}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Select: Enter", {x: 10, y: 445}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Back: Esc", {x: 10, y: 460}, 10, 2, r.RAYWHITE)
    
    guiComponents.drawPanel(80, 200, 480, 110, {
        borderThickness: 3,
    })

    guiComponents.drawMenuList(saveDisplay.slotList, saveSelectIndex, 110, 220, 24, font, {
        fontSize: 15,
        selectedColor: r.YELLOW,
        selector: ">"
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

    if (guiComponents.isPopUpActive()) {
        guiComponents.drawPopUp(font)
    }

    if (gameState.saveIsLoading) {
        guiComponents.drawPanel(160, 195, 300, 60, { borderThickness: 3 })
        r.DrawTextEx(font, "LOADING...", { x: 180, y: 215 }, 12, 2, r.RAYWHITE)
    }
}

export { draw }