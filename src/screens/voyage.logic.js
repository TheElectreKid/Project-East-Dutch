import { inputHandler } from "../input/inputHandler.js"
import { playerCurrent } from "../player.js"
import { gameState } from "../gameState.js"
import { guiComponents } from "../guiComponents.js"
import { audioManager } from "../audio.js"
import { randomIntwithRange } from "../utils.js"

import { voyage, voyageStates, weatherStates, supplyUseStates } from "../voyage.js"
import { eventID, eventManager, pirateEvent, weatherEvent, diseaseEvent } from "../events.js"

import { water } from "../water.js"

export const menuStates = Object.freeze({
    ACTION: 0,
    SUPPLY: 1,
    REPAIR: 2,
    STATUS: 3,
})

export let currentMenu = menuStates.ACTION

//ACTION MENU fields
export const ACTION_MENU = ['Hoist Sails', 'Supplies', 'Repair Ship', 'Status']
export let ACTION_MENU_INDEX = 0

//ACTION MENU = SUPPLIES fields
export const SUPPLY_MENU_A = ['Supply List', 'Change Rations']
export let SUPPLY_MENU_STATE = 0
export const SUPPLY_STATES = Object.freeze({SELECT: 1, SUPPLY_LIST: 2, MODE: 3})
export let SUPPLY_MENU_A_INDEX = 0

export let SUPPLY_LIST = voyage.invDisplayNames
export let SUPPLY_QTY_LIST = voyage.invDisplayQtys
export let SUPPLY_LIST_INDEX = 0

//ACTION MENU = REPAIR fields
export const REPAIR_STATES = Object.freeze({
    SELECT: 0,
    CONFIRM: 1,
})

export const REPAIR_MENU = ["Repair Hull", "Back"]
export let REPAIR_MENU_STATE = REPAIR_STATES.SELECT
export let REPAIR_MENU_INDEX = 0
export let REPAIR_STATUS_MSG = ""

//ACTION MENU = STATUS fields
export let STATUS_CREW_INDEX = 0

export let ITEM_SEL = null
export let ITEM_DESC = " "

export let STATUS_FEEDBACK = ""



//=================================================================================
//=================================================================================
function update(gameState) {
if (gameState.loadingScreen) {
    gameState.nowLoading()
    return 
}

    audioManager.playPirate4()
    audioManager.playSeaCalm()



// Notices block everything until read
if (voyage.notices.length > 0) {
    guiComponents.showPopUp(voyage.notices[0])
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        voyage.notices.shift()
        guiComponents.closePopUp()
    }
    return
}
if (checkVoyageEnd()) return

//=================================================================================
// Surface Game Logic
//=================================================================================
    // Menu Logic for currentState at TRAVELING OR DOCK =================================================================================
    if (voyage.currentState === voyageStates.TRAVELING || voyage.currentState === voyageStates.DOCK) {

        if (currentMenu === menuStates.ACTION) {
            ACTION_MENU[0] = (voyage.currentState === voyageStates.DOCK) ? 'Hoist Sails' : 'Lower Sails';

            if (inputHandler.isUp()) {
                audioManager.playSelectSound()
                ACTION_MENU_INDEX = Math.max(0, ACTION_MENU_INDEX - 1)
            }

            if (inputHandler.isDown()) {
                audioManager.playSelectSound()
                ACTION_MENU_INDEX = Math.min(ACTION_MENU.length - 1, ACTION_MENU_INDEX + 1)
            }

            switch (ACTION_MENU_INDEX) {
                    case 0: {
                        if (inputHandler.isConfirm()) {
                            if (voyage.currentState === voyageStates.TRAVELING) {
                                audioManager.playSelectSound()
                                voyage.currentState = voyageStates.DOCK
                            } else if (voyage.currentState === voyageStates.DOCK) {
                                audioManager.playSelectSound()
                                voyage.currentState = voyageStates.TRAVELING
                            }
                        }
                        break
                    }
                    case 1: {
                        if (inputHandler.isConfirm()) {
                            audioManager.playSelectSound()
                            currentMenu = menuStates.SUPPLY
                            SUPPLY_MENU_STATE = SUPPLY_STATES.SELECT
                            return
                        }
                        break
                    }
                    case 2: {
                        if (inputHandler.isConfirm()) {
                            audioManager.playSelectSound()
                            currentMenu = menuStates.REPAIR
                            REPAIR_MENU_STATE = REPAIR_STATES.SELECT
                            REPAIR_MENU_INDEX = 0
                            REPAIR_STATUS_MSG = ""
                        }
                        break
                    }
                    case 3: {
                        if (inputHandler.isConfirm()) {
                            audioManager.playSelectSound()
                            STATUS_CREW_INDEX = 0
                            currentMenu = menuStates.STATUS
                        }
                        break
                    }
                }
        }
        //=========================================================================
        // SUPPLY MENU LOGIC
        //=========================================================================
        if (currentMenu === menuStates.SUPPLY) {
            if (SUPPLY_MENU_STATE === SUPPLY_STATES.SELECT) {
                if (inputHandler.isBack()) {
                    audioManager.playCancelSound()
                    currentMenu = menuStates.ACTION
                }
                //=========================================================================
                if (inputHandler.isLeft()) {
                    audioManager.playSelectSound()
                    SUPPLY_MENU_A_INDEX = Math.max(0, SUPPLY_MENU_A_INDEX - 1)
                }

                if (inputHandler.isRight()) {
                    audioManager.playSelectSound()
                    SUPPLY_MENU_A_INDEX = Math.min(SUPPLY_MENU_A.length - 1, SUPPLY_MENU_A_INDEX + 1)
                }
                //==========================================================================
                // Supply Mode Selection
                //=========================================================================
                if (SUPPLY_MENU_A_INDEX === 0) {
                    if (inputHandler.isConfirm()) {
                        audioManager.playSelectSound()
                        SUPPLY_MENU_STATE = SUPPLY_STATES.SUPPLY_LIST
                        voyage.openSupplyList()
                        SUPPLY_LIST = voyage.invDisplayNames
                        SUPPLY_QTY_LIST = voyage.invDisplayQtys
                        SUPPLY_LIST_INDEX = 0
                    }
                } else if (SUPPLY_MENU_A_INDEX === 1) {
                    if (inputHandler.isConfirm()) {
                        audioManager.playSelectSound()
                        const state = voyage.supplyUse
                        switch (state) {
                            case supplyUseStates.BARELY: {
                                voyage.supplyUse = + voyage.supplyUse + 1
                                break
                            }
                            case supplyUseStates.MEAGER: {
                                voyage.supplyUse = + voyage.supplyUse + 1
                                break
                            }
                            case supplyUseStates.FILLING: {
                                voyage.supplyUse = supplyUseStates.BARELY
                                break
                            }
                        }
                    }
                }
            }
            if (SUPPLY_MENU_STATE === SUPPLY_STATES.SUPPLY_LIST) {
                ITEM_SEL = voyage.invDisplayList[SUPPLY_LIST_INDEX]
                ITEM_DESC = ITEM_SEL.description
                if (inputHandler.isBack()) {
                    audioManager.playCancelSound()
                    SUPPLY_MENU_STATE = SUPPLY_STATES.SELECT
                }

                if (inputHandler.isUp()) {
                    audioManager.playSelectSound()
                    SUPPLY_LIST_INDEX = Math.max(0, SUPPLY_LIST_INDEX - 1)
                }

                if (inputHandler.isDown()) {
                    audioManager.playSelectSound()
                    SUPPLY_LIST_INDEX = Math.min(SUPPLY_LIST.length - 1, SUPPLY_LIST_INDEX + 1)
                }
            }
        }
        // =========================================================================
        // REPAIR MENU LOGIC
        // =========================================================================
        if (currentMenu === menuStates.REPAIR) {
            if (REPAIR_MENU_STATE === REPAIR_STATES.SELECT) {
                if (inputHandler.isBack()) {
                    audioManager.playCancelSound()
                    REPAIR_STATUS_MSG = ""
                    currentMenu = menuStates.ACTION
                    return
                }

                if (inputHandler.isLeft() || inputHandler.isUp()) {
                    audioManager.playSelectSound()
                    REPAIR_MENU_INDEX = Math.max(0, REPAIR_MENU_INDEX - 1)
                }

                if (inputHandler.isRight() || inputHandler.isDown()) {
                    audioManager.playSelectSound()
                    REPAIR_MENU_INDEX = Math.min(REPAIR_MENU.length - 1, REPAIR_MENU_INDEX + 1)
                }

                if (inputHandler.isConfirm()) {
                    if (REPAIR_MENU_INDEX === 1) {
                        audioManager.playCancelSound()
                        REPAIR_STATUS_MSG = ""
                        currentMenu = menuStates.ACTION
                        return
                    }

                    if (REPAIR_MENU_INDEX === 0) {
                        if (voyage.shipDurability >= voyage.shipMaxDurability) {
                            audioManager.playCancelSound()
                            REPAIR_STATUS_MSG = "Hull is already at 100% durability."
                            return
                        }

                        if (!voyage.canRepairShip()) {
                            audioManager.playCancelSound()
                            REPAIR_STATUS_MSG = "Insufficient materials to repair hull."
                            return
                        }

                        audioManager.playConfirmSound()
                        REPAIR_STATUS_MSG = ""
                        REPAIR_MENU_STATE = REPAIR_STATES.CONFIRM
                    }
                }
                return
            }

            if (REPAIR_MENU_STATE === REPAIR_STATES.CONFIRM) {
                if (inputHandler.isBack()) {
                    audioManager.playCancelSound()
                    REPAIR_MENU_STATE = REPAIR_STATES.SELECT
                    return
                }

                if (inputHandler.isConfirm()) {
                    const result = voyage.repairShip()
                    if (result.ok) {
                        audioManager.playConfirmSound()
                        REPAIR_STATUS_MSG = `Hull repaired (${voyage.shipDurability}/${voyage.shipMaxDurability}).`
                    } else {
                        audioManager.playCancelSound()
                        REPAIR_STATUS_MSG = "Could not complete repair."
                    }
                    REPAIR_MENU_STATE = REPAIR_STATES.SELECT
                }
            }
        }
        // =========================================================================
        // STATUS MENU LOGIC
        // =========================================================================
        if (currentMenu === menuStates.STATUS) {
            const crewEntries = Object.entries(voyage.crewMates ?? {})

            if (inputHandler.isBack()) {
                audioManager.playCancelSound()
                STATUS_FEEDBACK = ""
                currentMenu = menuStates.ACTION
                return
            }

            if (crewEntries.length > 0) {
                if (inputHandler.isUp()) {
                    audioManager.playSelectSound()
                    STATUS_CREW_INDEX = Math.max(0, STATUS_CREW_INDEX - 1)
                    STATUS_FEEDBACK = ""
                }
                if (inputHandler.isDown()) {
                    audioManager.playSelectSound()
                    STATUS_CREW_INDEX = Math.min(crewEntries.length - 1, STATUS_CREW_INDEX + 1)
                    STATUS_FEEDBACK = ""
                }
                if (inputHandler.isConfirm()) {
                    const safeIdx = Math.max(0, Math.min(STATUS_CREW_INDEX, crewEntries.length - 1))
                    const [crewId] = crewEntries[safeIdx]
                    const result = voyage.treatCrewMate(crewId)
                    if (result.ok) {
                        audioManager.playConfirmSound()
                    } else {
                        audioManager.playCancelSound()
                    }
                    STATUS_FEEDBACK = result.message
                }
            } else {
                STATUS_CREW_INDEX = 0
            }
        }
    }


//===========================================================================================================================
    //  Menu logic Override during EVENT
    if (voyage.currentState === voyageStates.EVENT) {
        if (eventManager.currEvent === eventID.PIRATE_EVENT) {
            pirateEvent.update()
        } else if (eventManager.currEvent === eventID.WEATHER_EVENT) {
            weatherEvent.update()
        } else if (eventManager.currEvent === eventID.DISEASE_EVENT) {
            diseaseEvent.update()
        }
        return
    }


//=================================================================================

//=================================================================================
// Voyage run function. Which only runs when voyage.currentState is at DOCK or TRAVELING
    if (voyage.currentState === voyageStates.DOCK || voyage.currentState === voyageStates.TRAVELING) {
        voyage.updateVoyage()
    }
    
}

function checkVoyageEnd() {
    if (voyage.currentState === voyageStates.EVENT) return false
    let outcome = null, cause = ""
    if (voyage.shipDurability <= 0) { outcome = "LOST"; cause = "The ship broke apart and sank beneath the waves." }
    else if (Object.keys(voyage.crewMates).length === 0) { outcome = "LOST"; cause = "Every last soul aboard has perished." }
    else if (voyage.distanceTraveled >= voyage.distanceToCover) outcome = "ARRIVED"
    if (!outcome) return false
    currentMenu = menuStates.ACTION
    ACTION_MENU_INDEX = 0
    voyage.finishVoyage(outcome, cause)
    return true
}



export {
    update,
    water,
    voyage,
    voyageStates,
    weatherStates,
    supplyUseStates,
    eventID,
    eventManager,
    pirateEvent,
    weatherEvent,
    diseaseEvent,
}