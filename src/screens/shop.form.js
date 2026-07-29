import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import { gameState } from "../gameState.js"
import { shopModeSelect, shopModeSelectIndex } from './shop.logic.js'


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
//==================================================================================
function mainFormRender() {
    textureLoader.drawBackground("bg2")
    guiComponents.drawPanel(50, 34, 280, 60)
    guiComponents.drawMenuListRow(shopModeSelect, shopModeSelectIndex, 
                150, 50, 50, 20, 60, font, {
                fontSize: 14,
                selectedColor: r.YELLOW,
                selector: ">"
    })
    


}
//==================================================================================

}

export { draw }