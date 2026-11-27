import r from 'raylib'
import { gameState } from '../gameState.js';
import { textureLoader } from '../texture.js';
import { guiComponents } from '../guiComponents.js';
import { 
    water, 
    voyage, 
    voyageStates, 
    weatherStates,
    menuStates,
    currentMenu,
    ACTION_MENU,
    ACTION_MENU_INDEX,
    SUPPLY_MENU_A,
    SUPPLY_MENU_A_INDEX,
    SUPPLY_MENU_STATE,
    SUPPLY_STATES,
    SUPPLY_LIST,
    SUPPLY_QTY_LIST,
    SUPPLY_LIST_INDEX,
    ITEM_DESC
} from './voyage.logic.js'



function draw(gameState, font) {
if (gameState.loadingScreen) {
    r.ClearBackground(r.WHITE)
        switch (gameState.loadingIndex % 4) {
            case 0: r.DrawTextEx(font, "NOW LOADING   ", { x: 300, y: 440 }, 20, 2, r.BLACK); break
            case 1: r.DrawTextEx(font, "NOW LOADING.  ", { x: 300, y: 440 }, 20, 2, r.BLACK); break
            case 2: r.DrawTextEx(font, "NOW LOADING.. ", { x: 300, y: 440 }, 20, 2, r.BLACK); break
            case 3: r.DrawTextEx(font, "NOW LOADING...", { x: 300, y: 440 }, 20, 2, r.BLACK); break
        }
}
else if (!gameState.loadingScreen) {
    r.ClearBackground(r.BLACK)
    mainFormRender(font)
}
//=================================================================================
function mainFormRender(font) {
switch (voyage.currentWeather) {
    case weatherStates.FAIR_WINDS:
        textureLoader.drawVoyageBG('sky0')
        break
    case weatherStates.CALM_DOLDRUMS:
        textureLoader.drawVoyageBG('sky0')
        break
    case weatherStates.TROPICAL_TORRENT:
        textureLoader.drawVoyageBG('sky1')
        break
    case weatherStates.GALE_FORCE_WINDS:
        textureLoader.drawVoyageBG('sky3')
        break
    case weatherStates.ROUGH_SWELLS:
        textureLoader.drawVoyageBG('sky3')
        break
    case weatherStates.SALINE_FOG:
        textureLoader.drawVoyageBG('sky2')
        break
    case weatherStates.TEMPEST:
        textureLoader.drawVoyageBG('sky3')
        break
}
//===========================================================================================================================
    textureLoader.drawShip(voyage.shipName, 180, 0, 1.2, undefined, true)
    textureLoader.drawWater()
//===========================================================================================================================

//===========================================================================================================================
if (voyage.currentState === voyageStates.TRAVELING || voyage.currentState === voyageStates.DOCK) {
    //Change scroll speed based on current state
    if (voyage.currentState === voyageStates.DOCK) {
        textureLoader.bgScrollSpeed(0.05)
    } else if (voyage.currentState === voyageStates.TRAVELING) {
        textureLoader.bgScrollSpeed(voyage.shipSpeed)
    }

    guiComponents.drawPanel(16, 320, 240, 140)
    guiComponents.drawMenuList(ACTION_MENU, ACTION_MENU_INDEX, 26, 340, 24, font, {
                fontSize: 14,
                selectedColor: r.YELLOW,
                selector: ">"
    })

    //=================================================================================
    //Small Status Display
    //=================================================================================
    guiComponents.drawPanel(260, 320, 360, 140)
    
    //Ship Durability & Speed (Two-column split)
    r.DrawTextEx(font, `Ship Durability:`, {x: 280, y: 330}, 10, 2, r.WHITE)
    r.DrawTextEx(font, `${voyage.shipDurability}/${voyage.shipMaxDurability}`, {x: 280, y: 346}, 10, 2, r.WHITE)
    
    r.DrawTextEx(font, `Ship Speed:`, {x: 480, y: 330}, 10, 2, r.WHITE)
    r.DrawTextEx(font, `${voyage.shipSpeed}`, {x: 480, y: 346}, 10, 2, r.WHITE)
    
    //Overall Crew Health
    r.DrawTextEx(font, `Overall Crew Health: ${voyage.getMeanHealth()}`, {x: 280, y: 362}, 10, 2, r.WHITE)
    
    //Weather & Supply Use (Meager, Filling, Barebones)
    r.DrawTextEx(font, `Weather: ${voyage.displayWeather()}`, {x: 280, y: 378}, 10, 2, r.WHITE)
    r.DrawTextEx(font, `Rations: ${voyage.displaySupplyUse()}`, {x: 280, y: 394}, 10, 2, r.WHITE)
    
    
    r.DrawTextEx(font, `Day: ${voyage.daysElapsed}`, {x: 280, y: 410}, 10, 2, r.WHITE)
    r.DrawTextEx(font, `Distance: ${voyage.distanceTraveled}/${voyage.distanceToCover}`, {x: 380, y: 410}, 10, 2, r.WHITE)
    
    r.DrawTextEx(font, `Next Supply: Placeholder`, {x: 280, y: 426}, 10, 2, r.WHITE)
    
    //=================================================================================
    // Supply Menu display
    //=================================================================================
    if (currentMenu === menuStates.SUPPLY) {
        if (SUPPLY_MENU_STATE === SUPPLY_STATES.SELECT) {
            guiComponents.drawPanel(30, 34, 580, 60)
            guiComponents.drawMenuListRow(SUPPLY_MENU_A, SUPPLY_MENU_A_INDEX, 
                    280, 50, 50, 20, 60, font, {
                    fontSize: 14,
                    selectedColor: r.YELLOW,
                    selector: ">"
            })
        }

        if (SUPPLY_MENU_STATE === SUPPLY_STATES.SUPPLY_LIST) {
            //Background Color
            guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, 
                {fillColor: r.BLACK, opacity: 0.3, borderEnabled: false, gradient: false}
            )
            
            guiComponents.drawPanel(50, 40, 540, 220) //Supply List Panel
            
            guiComponents.drawPanel(16, 320, 610, 140) //Description List Panel
            
            r.DrawTextEx(font, "Item:", {x: 80, y: 50}, 12, 2, r.RAYWHITE)
            r.DrawTextEx(font, "Qty:", {x: 270, y: 50}, 12, 2, r.RAYWHITE)
            
            //Supply List Text
            guiComponents.drawDynamicList(SUPPLY_LIST, SUPPLY_LIST_INDEX, 60, 70, 190, 220, font, { 
                lineHeight: 20,
                fontSize: 12,
                selectedColor: r.YELLOW,
                selector: ">"
            })
            //Qty List Text
            guiComponents.drawDynamicList(SUPPLY_QTY_LIST, SUPPLY_LIST_INDEX, 270, 70, 65, 220, font, { 
                lineHeight: 20,
                fontSize: 12,
                selectedColor: r.YELLOW,
                selector: ""
            })
            
            guiComponents.drawParagraphBox(ITEM_DESC, 36, 340, 200, font)
        }
    }
    //=================================================================================
    // Repair Menu Display
    //=================================================================================
    if (currentMenu === menuStates.REPAIR) {
        //Though not really yet implemented, the items required and how much is based on ship type and durability level
        //Ex: Schooner at 50% Durability only needs wood and sail cloth, but a brig needs wood, sail cloth and other items
    }
    //=================================================================================
    // Full Status Menu Display
    //=================================================================================
    if (currentMenu === menuStates.STATUS) {
        //Opens the status screen that displays the status of the crew with more detail
        //Medicine can be used here to cure illnesses, but does not heal crew entirely

    }
}


//===========================================================================================================================
//Event Screens
//Displays on top of all other menus and backgrounds
//===========================================================================================================================

//===========================================================================================================================
//  Menu Display for currentState at PIRATE_RAID
if (voyage.currentState === voyageStates.PIRATE_RAID) {

}
//===========================================================================================================================
//  Menu Display for currentState at DISEASE_EVENT
if (voyage.currentState === voyageStates.DISEASE_EVENT) {

}
//===========================================================================================================================
//  Menu Display for currentState at WEATHER_EVENT
if (voyage.currentState === voyageStates.WEATHER_EVENT) {

}
//===========================================================================================================================



//=================================================================================
    
}

}

export { draw }