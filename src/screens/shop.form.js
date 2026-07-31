import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import { gameState } from "../gameState.js"
import { shopModeSelect, shopModeSelectIndex, shopMode, shopList, playerMoney, shopListIndex} from './shop.logic.js'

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
function mainFormRender(font) {
    textureLoader.drawBackground("bg2")

//==================================================================================
    guiComponents.drawPanel(320, 34, 220, 60)
    guiComponents.drawPanel(30, 34, 280, 60)
    r.DrawTextEx(font, `${String(playerMoney)}G`, {x: 340, y: 53}, 14, 2, r.RAYWHITE)

    guiComponents.drawMenuListRow(shopModeSelect, shopModeSelectIndex, 
                130, 50, 50, 20, 60, font, {
                fontSize: 14,
                selectedColor: r.YELLOW,
                selector: ">"
    })


//==================================================================================
    //BUY MENU
if (shopMode === "BUY_MODE") {
    guiComponents.drawPanel(50, 80, 300, 340)
    guiComponents.drawPanel(360, 320, 240, 100)
    guiComponents.drawPanel(360, 80, 240, 228)


    guiComponents.drawParagraphBox("This is a paragraph, it's a miracle I even managed to even make this work even though its mostly fuck around and find out.", 
        380,       
        100,        
        80,          
        font,  
        {
            fontSize: 12,
            spacing: 2,
            textColor: r.WHITE
        }
    )


    guiComponents.drawMenuList(shopList, shopListIndex, 60, 100, 20, font, { 
            fontSize: 14,
            selectedColor: r.YELLOW,
            selector: ">"
        }
    )
}

//==================================================================================
    //SELL MENU
if (shopMode === "SELL_MODE") {
    guiComponents.drawPanel(50, 80, 300, 340)
    guiComponents.drawPanel(360, 320, 240, 100)
    guiComponents.drawPanel(360, 80, 240, 228)


}
//==================================================================================
    r.DrawTextEx(font, "Move Sel: Arrow Keys", {x: 10, y: 430}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Select: Enter", {x: 10, y: 445}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Back: Esc", {x: 10, y: 460}, 10, 2, r.RAYWHITE)
}

export { draw }