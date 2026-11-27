import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import { gameState } from "../gameState.js"
import { shopModeSelect, shopModeSelectIndex, shopMode, shopNameList, sellNameList, 
    sellQtyList, shopPriceList, playerMoney, shopListIndex, sellListIndex, itemCurDesc, numSel} from './shop.logic.js'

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
if (shopMode === "BUY_MODE" || shopMode === "BUY_PROMPT" || shopMode === "POST_BUY") {
    guiComponents.drawPanel(50, 80, 300, 340) //List Box
    guiComponents.drawPanel(360, 80, 240, 340) //Description Box

    guiComponents.drawParagraphBox(itemCurDesc, 
        380,       
        100,        
        80,          
        font,  
        {
            fontSize: 10,
            spacing: 2,
            textColor: r.WHITE
        }
    )

    r.DrawTextEx(font, "Item:", {x:80, y:100}, 14, 2, r.RAYWHITE)

    r.DrawTextEx(font, "Cost:", {x:260, y:100}, 14, 2, r.RAYWHITE)

    guiComponents.drawDynamicList(shopNameList, shopListIndex, 60, 120, 280, 260, font, {
            lineHeight: 20,
            fontSize: 14,
            selectedColor: r.YELLOW,
            spacing: 2,
            selector: ">",
        }
    )

    guiComponents.drawDynamicList(shopPriceList, shopListIndex, 280, 120, 65, 260, font, {
            lineHeight: 20,
            fontSize: 14,
            selectedColor: r.YELLOW,
            spacing: 2,
            selector: "",
        }
    )
}
//==================================================================================
if (shopMode === "BUY_PROMPT" || shopMode === "POST_BUY") {
    guiComponents.drawPanel(380, 200, 200, 100)
    r.DrawTextEx(font, "How many?", {x: 410, y: 220}, 14, 2, r.RAYWHITE)

    if (numSel > 9) {
        r.DrawTextEx(font, String(numSel), {x: 460, y: 260}, 16, 2, r.RAYWHITE)
    }
    else {
        r.DrawTextEx(font, String(numSel), {x: 470, y: 260}, 16, 2, r.RAYWHITE)
    }
    
}
//==================================================================================
    //SELL MENU
if (shopMode === "SELL_MODE" || shopMode === "SELL_PROMPT" || shopMode === "POST_SELL") {
    guiComponents.drawPanel(50, 80, 300, 340) //List Box
    guiComponents.drawPanel(360, 80, 240, 340) //Description Box

    guiComponents.drawParagraphBox(itemCurDesc, 
        380,       
        100,        
        80,          
        font,  
        {
            fontSize: 10,
            spacing: 2,
            textColor: r.WHITE
        }
    )

    r.DrawTextEx(font, "Item:", {x:80, y:100}, 14, 2, r.RAYWHITE)

    r.DrawTextEx(font, "Qty:", {x:270, y:100}, 14, 2, r.RAYWHITE)

    guiComponents.drawDynamicList(sellNameList, sellListIndex, 60, 120, 280, 320, font, {
            lineHeight: 20,
            fontSize: 14,
            selectedColor: r.YELLOW,
            spacing: 2,
            selector: ">",
        }
    )

    guiComponents.drawDynamicList(sellQtyList, sellListIndex, 280, 120, 65, 320, font, {
            lineHeight: 20,
            fontSize: 14,
            selectedColor: r.YELLOW,
            spacing: 2,
            selector: "",
        }
    )

}
//==================================================================================
if (shopMode === "SELL_PROMPT" || shopMode === "POST_SELL") {
    guiComponents.drawPanel(380, 200, 200, 100)
    r.DrawTextEx(font, "How many?", {x: 410, y: 220}, 14, 2, r.RAYWHITE)

    if (numSel > 9) {
        r.DrawTextEx(font, String(numSel), {x: 460, y: 260}, 16, 2, r.RAYWHITE)
    }
    else {
        r.DrawTextEx(font, String(numSel), {x: 470, y: 260}, 16, 2, r.RAYWHITE)
    }
    
}
//==================================================================================
if (shopMode === "POST_BUY" || shopMode === "POST_SELL") {
    if (guiComponents.isPromptActive()) {
        guiComponents.drawPromptEx(font, 280, 110, {x: 340, y: 320})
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