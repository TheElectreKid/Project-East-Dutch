import r from 'raylib'
import { guiComponents } from "../guiComponents.js"

//Kept mostly empty on purpose, the menu design goes here by hand.
//No background tile of its own yet, bg5 belongs to the commission screen.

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
    //TODO: departure screen UI goes here.

    if (guiComponents.isPromptActive()) {
        guiComponents.drawPromptEx(font, 600, 110)
    }
}

export { draw }