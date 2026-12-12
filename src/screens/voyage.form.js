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
    ITEM_DESC,
    REPAIR_STATES,
    REPAIR_MENU,
    REPAIR_MENU_STATE,
    REPAIR_MENU_INDEX,
    REPAIR_STATUS_MSG,
    STATUS_CREW_INDEX,
    STATUS_FEEDBACK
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
            
            guiComponents.drawPanel(30, 34, 580, 260) //Supply List Panel
            
            guiComponents.drawPanel(16, 320, 604, 140) //Description List Panel
            
            r.DrawTextEx(font, "Item:", {x: 60, y: 50}, 12, 2, r.RAYWHITE)
            r.DrawTextEx(font, "Qty:", {x: 250, y: 50}, 12, 2, r.RAYWHITE)
            
            //Supply List Text
            guiComponents.drawDynamicList(SUPPLY_LIST, SUPPLY_LIST_INDEX, 40, 70, 190, 220, font, { 
                lineHeight: 20,
                fontSize: 12,
                selectedColor: r.YELLOW,
                selector: ">"
            })
            //Qty List Text
            guiComponents.drawDynamicList(SUPPLY_QTY_LIST, SUPPLY_LIST_INDEX, 250, 70, 65, 220, font, { 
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
        const pct = voyage.shipMaxDurability > 0
            ? Math.floor((voyage.shipDurability / voyage.shipMaxDurability) * 100)
            : 100
        const costs = voyage.getRepairCost()

        // Dim backdrop + main repair panel
        guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
            fillColor: r.BLACK,
            opacity: 0.3,
            borderEnabled: false,
            gradient: false,
        })

        guiComponents.drawPanel(30, 34, 580, 260)
        r.DrawTextEx(font, `SHIP REPAIR - ${voyage.shipName || "Vessel"}`, { x: 50, y: 50 }, 14, 2, r.RAYWHITE)
        r.DrawTextEx(
            font,
            `Durability: ${voyage.shipDurability}/${voyage.shipMaxDurability} (${pct}%)`,
            { x: 50, y: 74 },
            12,
            2,
            r.WHITE
        )

        r.DrawTextEx(font, "Required Materials:", { x: 50, y: 104 }, 12, 2, r.RAYWHITE)
        if (costs.length === 0) {
            r.DrawTextEx(font, "No repairs needed.", { x: 65, y: 126 }, 12, 2, r.GREEN)
        } else {
            costs.forEach((mat, idx) => {
                const enough = mat.owned >= mat.required
                const color = enough ? r.WHITE : r.RED
                const line = `${mat.name}: ${mat.owned} / ${mat.required}`
                r.DrawTextEx(font, line, { x: 65, y: 126 + idx * 20 }, 12, 2, color)
            })
        }

        if (REPAIR_MENU_STATE === REPAIR_STATES.SELECT) {
            guiComponents.drawMenuListRow(
                REPAIR_MENU,
                REPAIR_MENU_INDEX,
                120,
                245,
                160,
                20,
                40,
                font,
                {
                    fontSize: 13,
                    selectedColor: r.YELLOW,
                    selector: ">",
                }
            )
        } else if (REPAIR_MENU_STATE === REPAIR_STATES.CONFIRM) {
            r.DrawTextEx(
                font,
                "Confirm repair? [Enter: Confirm | Esc: Cancel]",
                { x: 50, y: 248 },
                12,
                2,
                r.YELLOW
            )
        }

        // Bottom info / feedback panel
        guiComponents.drawPanel(16, 320, 604, 140)
        const statusText = REPAIR_STATUS_MSG || voyage.messageLog || "Select Repair Hull to spend materials and restore durability."
        r.DrawTextEx(font, statusText, { x: 32, y: 340 }, 12, 2, r.RAYWHITE)
    }
    //=================================================================================
    // Full Status Menu Display
    //=================================================================================
    if (currentMenu === menuStates.STATUS) {
        const crewArray = Object.values(voyage.crewMates ?? {})
        const safeIdx = Math.max(0, Math.min(STATUS_CREW_INDEX, Math.max(0, crewArray.length - 1)))
        const selectedCrew = crewArray[safeIdx] ?? null
        const crewNames = crewArray.map(c => c.name ?? "Crewmate")
        const medInfo = voyage.getMedicineItemInfo()
        const medEffect = selectedCrew ? voyage.getMedicineEffect(selectedCrew) : null

        guiComponents.drawPanel(0, 0, guiComponents.screenWidth, guiComponents.screenHeight, {
            fillColor: r.BLACK,
            opacity: 0.35,
            borderEnabled: false,
            gradient: false,
        })

        // Left panel: Crew roster
        guiComponents.drawPanel(30, 34, 230, 260)
        r.DrawTextEx(font, "CREW ROSTER", { x: 44, y: 46 }, 11, 1, r.RAYWHITE)

        if (crewNames.length > 0) {
            guiComponents.drawDynamicList(crewNames, safeIdx, 44, 70, 200, 205, font, {
                lineHeight: 20,
                fontSize: 10,
                selectedColor: r.YELLOW,
                selector: ">",
            })
        } else {
            r.DrawTextEx(font, "No crew aboard.", { x: 44, y: 72 }, 10, 1, r.GRAY)
        }

        // Right panel: Selected crewman + medicine & voyage summary
        guiComponents.drawPanel(272, 34, 338, 260)
        r.DrawTextEx(font, "CREW & VOYAGE STATUS", { x: 286, y: 46 }, 11, 1, r.RAYWHITE)

        if (selectedCrew) {
            const illnessLabel = voyage.getCrewDisease(selectedCrew) ?? "None"
            r.DrawTextEx(font, `Name: ${selectedCrew.name ?? "Unknown"}`, { x: 286, y: 66 }, 10, 1, r.WHITE)
            r.DrawTextEx(font, `HP: ${selectedCrew.health ?? 0}/100`, { x: 286, y: 82 }, 10, 1, r.WHITE)
            r.DrawTextEx(font, `Morale: ${selectedCrew.morale ?? "N/A"}`, { x: 455, y: 66 }, 10, 1, r.WHITE)
            r.DrawTextEx(font, `Wage: ${selectedCrew.wage ?? 0}`, { x: 455, y: 82 }, 10, 1, r.WHITE)
            r.DrawTextEx(font, `Disease: ${illnessLabel}`, { x: 286, y: 98 }, 10, 1, illnessLabel === "None" ? r.WHITE : r.YELLOW)

            const medColor = medInfo.hasMedicine ? r.GREEN : r.RED
            r.DrawTextEx(font, `${medInfo.name}: ${medInfo.qty} ${medInfo.unit}(s)`, { x: 286, y: 116 }, 10, 1, medColor)

            if (medEffect?.canTreat) {
                r.DrawTextEx(
                    font,
                    `Cure (${medEffect.severity}): +${medEffect.healAmount} HP (-${medEffect.cratesNeeded} ${medInfo.unit})`,
                    { x: 286, y: 132 },
                    10,
                    1,
                    r.RAYWHITE
                )
            }
        } else {
            r.DrawTextEx(font, "No crewmate selected.", { x: 286, y: 68 }, 10, 1, r.GRAY)
        }

        // Voyage & Ship summary
        r.DrawTextEx(font, `Ship: ${voyage.shipName || "Vessel"}`, { x: 286, y: 156 }, 10, 1, r.RAYWHITE)
        r.DrawTextEx(
            font,
            `Durability: ${Math.round(voyage.shipDurability)}/${voyage.shipMaxDurability}`,
            { x: 286, y: 172 },
            10,
            1,
            r.WHITE
        )
        r.DrawTextEx(font, `Speed: ${voyage.shipSpeed}`, { x: 286, y: 188 }, 10, 1, r.WHITE)
        r.DrawTextEx(font, `Cargo: ${voyage.currCargo ?? 0}/${voyage.maxCargo ?? 0}`, { x: 286, y: 204 }, 10, 1, r.WHITE)
        r.DrawTextEx(font, `Day: ${voyage.daysElapsed}`, { x: 286, y: 220 }, 10, 1, r.WHITE)
        r.DrawTextEx(
            font,
            `Dist: ${Math.floor(voyage.distanceTraveled)}/${voyage.distanceToCover ?? 0}`,
            { x: 430, y: 220 },
            10,
            1,
            r.WHITE
        )
        r.DrawTextEx(font, `Avg Crew HP: ${voyage.getMeanHealth()}`, { x: 286, y: 236 }, 10, 1, r.WHITE)
        r.DrawTextEx(font, `Passengers: ${voyage.currPassengers ?? 0}/${voyage.maxPassengers ?? 0}`, { x: 286, y: 252 }, 10, 1, r.WHITE)

        // Bottom panel: Controls & feedback
        guiComponents.drawPanel(16, 320, 604, 140)
        const statusText = STATUS_FEEDBACK || voyage.messageLog || "Select a crewmate and press Enter to use Medicine."
        guiComponents.drawParagraphBox(statusText, 32, 340, 260, font, { fontSize: 11, spacing: 1.6, textColor: r.RAYWHITE })
        r.DrawTextEx(font, "Up/Down: Select   Enter: Use Medicine   Back: Esc", { x: 32, y: 425 }, 10, 1, r.RAYWHITE)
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