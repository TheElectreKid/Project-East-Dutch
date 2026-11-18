import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import { gameState } from "../gameState.js"
import {
    shipNameList,
    shipPriceList,
    playerMoney,
    shipListIndex,
    shipCargo,
    shipPassengerSlots,
    shipCrewSlots,
    shipSpeed,
    shipDurability,
    menuMode,
    shipManage
} from './shipBuilder.logic.js'

//This file is mostly A.I generated, I couldn't be bothered to hand code everything lmao. 
//Still, the replicated UI looked like trash so I had to alter it anyways
//Update: I just altered it, looks much better now. 

function draw(gameState, font) {
    if (gameState.loadingScreen) {
        r.ClearBackground(r.BLACK)
        switch (gameState.loadingIndex % 4) {
            case 0: r.DrawTextEx(font, "NOW LOADING   ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 1: r.DrawTextEx(font, "NOW LOADING.  ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 2: r.DrawTextEx(font, "NOW LOADING.. ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 3: r.DrawTextEx(font, "NOW LOADING...", { x: 300, y: 440 }, 20, 2, r.WHITE); break
        }
    } else {
        r.ClearBackground(r.WHITE)
        mainFormRender(font)
    }
}


//==================================================================================
function mainFormRender(font) {
    textureLoader.drawBackground("bg4")
//==================================================================================
// Money
    guiComponents.drawPanel(30, 34, 220, 60)
    r.DrawTextEx(font, `${String(playerMoney)}G`, { x: 50, y: 53 }, 14, 2, r.RAYWHITE)
//==================================================================================
// Ship List
    guiComponents.drawPanel(50, 80, 540, 280)

    r.DrawTextEx(font, "Ship:", { x: 80, y: 100 }, 14, 2, r.RAYWHITE);
    r.DrawTextEx(font, "Cost:", { x: 260, y: 100 }, 14, 2, r.RAYWHITE);

    guiComponents.drawDynamicList(shipNameList, shipListIndex, 60, 120, 520, 260, font, {fontSize: 14, selectedColor: r.YELLOW, selector: ">"})

    guiComponents.drawDynamicList(shipPriceList, shipListIndex, 280, 120, 100, 260, font, {fontSize: 14, selectedColor: r.YELLOW, selector: ""})

//==================================================================================
// Ship Information
    guiComponents.drawPanel(30, 200, 580, 200)

    r.DrawTextEx(font, "SHIP INFORMATION", { x: 50, y: 215 }, 13, 2, r.RAYWHITE)
    r.DrawTextEx(font, `Cargo: ${shipCargo}`,           { x: 50, y: 240 }, 12, 2, r.WHITE)
    r.DrawTextEx(font, `Passengers: ${shipPassengerSlots}`, { x: 50, y: 260 }, 12, 2, r.WHITE)
    r.DrawTextEx(font, `Crew: ${shipCrewSlots}`,        { x: 50, y: 280 }, 12, 2, r.WHITE)
    r.DrawTextEx(font, `Speed: ${shipSpeed}`,           { x: 300, y: 240 }, 12, 2, r.WHITE)
    r.DrawTextEx(font, `Durability: ${shipDurability}`, { x: 300, y: 260 }, 12, 2, r.WHITE)
//==================================================================================
    if (guiComponents.isPromptActive() && menuMode !== 3) {
        guiComponents.drawPromptEx(font, 600, 110)
    }
    if (guiComponents.isPopUpActive() && menuMode !== 3) {
        guiComponents.drawPopUp(font)
    }
//==================================================================================
// Controls
    r.DrawTextEx(font, "Manage Ships: Tab", {x: 10, y: 415}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Move Sel: Arrow Keys", {x: 10, y: 430}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Select: Enter", {x: 10, y: 445}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Back: Esc", {x: 10, y: 460}, 10, 2, r.RAYWHITE)
//==================================================================================
if (menuMode === 3) {
    shipManage.draw(font)

}
}
//==================================================================================

export { draw }