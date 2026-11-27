import { inputHandler } from "../input/inputHandler.js"
import { playerCurrent } from "../player.js"
import { gameState } from "../gameState.js"
import { guiComponents } from "../guiComponents.js"
import { audioManager } from "../audio.js"
import { randomIntwithRange } from "../utils.js"

import { voyage, voyageStates, weatherStates, supplyUseStates } from "../voyage.js"
import { water } from "../water.js"

export const menuStates = Object.freeze({
    ACTION: 0,
    SUPPLY: 1,
    REPAIR: 2,
    STATUS: 3,
})

export let currentMenu = menuStates.ACTION

export const ACTION_MENU = ['Hoist Sails', 'Supplies', 'Repair Ship', 'Status']
export let ACTION_MENU_INDEX = 0

export const SUPPLY_MENU_A = ['Supply List', 'Change Rations']
export let SUPPLY_MENU_STATE = 0
export const SUPPLY_STATES = Object.freeze({SELECT: 1, SUPPLY_LIST: 2, MODE: 3})
export let SUPPLY_MENU_A_INDEX = 0

export let SUPPLY_LIST = voyage.invDisplayNames
export let SUPPLY_QTY_LIST = voyage.invDisplayQtys
export let SUPPLY_LIST_INDEX = 0


export let ITEM_SEL = null
export let ITEM_DESC = " "

//=================================================================================
//=================================================================================
function update(gameState) {
if (gameState.loadingScreen) {
    gameState.nowLoading()
    return 
} else 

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
                        }
                        break
                    }
                    case 3: {
                        if (inputHandler.isConfirm()) {
                            audioManager.playSelectSound()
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
        //=========================================================================
        // REPAIR MENU LOGIC  
        //=========================================================================
        if (currentMenu === menuStates.REPAIR) {

        }
        //=========================================================================
    }


    //===========================================================================================================================
    //  Menu logic for currentState at PIRATE_RAID
    if (voyage.currentState === voyageStates.PIRATE_RAID) {

    }
    //===========================================================================================================================
    //  Menu logic for currentState at DISEASE_EVENT
    if (voyage.currentState === voyageStates.DISEASE_EVENT) {

    }
    //===========================================================================================================================
    //  Menu logic for currentState at WEATHER_EVENT
    if (voyage.currentState === voyageStates.WEATHER_EVENT) {

    }
    //===========================================================================================================================


//=================================================================================

//=================================================================================

voyage.updateVoyage()


}

export { update, water, voyage, voyageStates, weatherStates}