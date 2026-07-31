import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import { gameState } from "../gameState.js"
import { menuSelectIndex, prepMenuList } from './preparation.logic.js'

//==================================================================================
function draw(gameState, font) {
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
    textureLoader.drawBackground("bg1")
    r.DrawTextEx(font, "Move Sel: Arrow Keys", {x: 10, y: 430}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Select: Enter", {x: 10, y: 445}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Back: Esc", {x: 10, y: 460}, 10, 2, r.RAYWHITE)

    //Preperation Menu
    if (gameState.current === "PREPARATION") {
        guiComponents.drawMenuList(
            prepMenuList,
            menuSelectIndex, 300, 240, 24, font, {
                fontSize: 14,
                selectedColor: r.YELLOW,
                selector: ">"
            }
        )
    }

    //Tavern

    //Draw the rest of the form 
    
    //Menu List: 
        //Commissions List
            //Commissions Category: Cargo, Passenger
            //Difficulties: Novice, Journeyman, Expert
                //Supply Shop (So they don't miss buying shit lmao)
                    //Begin Journey

        //Supply Shop
            //Buy, Sell, 
            
        //Hire Crew (Taverns)
            //Crew Available List

        //Return to title

//==================================================================================
    //Prompt Handling
    if (guiComponents.isPromptActive()) {
        guiComponents.drawPrompt(font)
    }
}
//==================================================================================

export { draw }