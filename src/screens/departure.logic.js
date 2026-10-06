import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { guiComponents } from '../guiComponents.js'
import { playerCurrent } from '../player.js'
import { crewHiring, crewManage } from '../crew.js'
import { shipManage } from '../ships.js'

//Final prep before a taken commission's voyage. The menu itself is just four
//items; "Change Ship" and "Manage Crew" both defer entirely to their own
//shared overlays (shipManage / crewManage) rather than Departure owning any
//of that logic itself.

const MODE = Object.freeze({ MAIN: 0, CONFIRM_CANCEL: 1 })
const MENU_ITEMS = ["Back", "Change Ship", "Manage Crew", "Depart!"]

let menuMode = null
let mainMenuIndex = 0

//Display-only, recomputed whenever the ship/crew/commission might have changed.
//Form reads these directly, same pattern as commission.logic.js's infoTitle/infoStats.
let currentShipName = "None"
let currentShipSpeed = 0
let currentShipDurability = 0
let crewCount = 0
let crewCapacity = 0
let activeCommissionTitle = ""
let activeCommissionDescription = ""

function refreshShipStatus() {
    const ship = playerCurrent.loadedPlayerData?.currentShip
    const hasShip = ship && Object.keys(ship).length > 0
    currentShipName = hasShip ? ship.name : "None"
    currentShipSpeed = hasShip ? ship.speed : 0
    currentShipDurability = hasShip ? ship.durability : 0
    crewCount = crewHiring.getCrewCount()
    crewCapacity = crewHiring.getCrewCapacity()
}

function refreshCommissionInfo(gameState) {
    activeCommissionTitle = gameState.activeCommission?.title ?? ""
    activeCommissionDescription = gameState.activeCommission?.description ?? ""
}

function openCancelPrompt() {
    audioManager.playConfirmSound()
    guiComponents.showPrompt("Are you sure to cancel this commission?")
    menuMode = MODE.CONFIRM_CANCEL
}

function update(gameState) {
if (gameState.loadingScreen) {
    gameState.nowLoading()
    return
}

//Both overlays own their own input handling entirely; Departure just steps
//aside while either is open and refreshes its own display state once it isn't.
if (crewManage.active) {
    crewManage.update(gameState)
    if (!crewManage.active) refreshShipStatus() //crew count may have changed
    return
}
if (shipManage.active) {
    shipManage.update()
    if (!shipManage.active) refreshShipStatus() //ship (and its crew capacity) may have changed
    return
}

if (menuMode === null) {
    mainMenuIndex = 0
    refreshShipStatus()
    refreshCommissionInfo(gameState)
    menuMode = MODE.MAIN
}

//==================================================================================
if (menuMode === MODE.MAIN) {
    if (inputHandler.isBack()) {
        openCancelPrompt()
        return
    }

    if (inputHandler.isUp()) {
        audioManager.playSelectSound()
        mainMenuIndex = Math.max(0, mainMenuIndex - 1)
    }

    if (inputHandler.isDown()) {
        audioManager.playSelectSound()
        mainMenuIndex = Math.min(MENU_ITEMS.length - 1, mainMenuIndex + 1)
    }

    if (inputHandler.isConfirm()) {
        const selected = MENU_ITEMS[mainMenuIndex]

        if (selected === "Back") {
            openCancelPrompt()
            return
        }

        if (selected === "Change Ship") {
            const result = shipManage.open()
            if (result === 1) {
                audioManager.playCancelSound()
                //No owned ships at all yet (shouldn't normally happen by the time
                //a commission's been taken, but nothing stops a player from
                //skipping the Ship Builder entirely).
                guiComponents.showPopUp("You don't own any ships!")
            } else {
                audioManager.playConfirmSound()
            }
            return
        }

        if (selected === "Manage Crew") {
            const result = crewManage.open()
            if (result === 1) {
                audioManager.playCancelSound()
                guiComponents.showPopUp("You do not have a crew!")
            } else {
                audioManager.playConfirmSound()
            }
            return
        }

        if (selected === "Depart!") {
            //TODO: starting the voyage goes here.
            audioManager.playCancelSound()
            return
        }
    }

    return
}
//==================================================================================
//Confirm cancelling the commission and leaving
//==================================================================================
if (menuMode === MODE.CONFIRM_CANCEL) {
    if (inputHandler.isBack()) {
        audioManager.playCancelSound()
        guiComponents.closePrompt()
        menuMode = MODE.MAIN
        return
    }

    const answer = guiComponents.updatePrompt()

    if (answer === "yes") {
        guiComponents.closePrompt()
        gameState.activeCommission = {}
        menuMode = null
        gameState.resetLoadingScreen()
        audioManager.playConfirmSound()
        transitionStateTo(gameState, "COMMISSION_SELECT")
        return
    }

    if (answer === "no") {
        audioManager.playCancelSound()
        guiComponents.closePrompt()
        menuMode = MODE.MAIN
    }
}

}

export {
    update,
    menuMode,
    MODE,
    mainMenuIndex,
    MENU_ITEMS,
    currentShipName,
    currentShipSpeed,
    currentShipDurability,
    crewCount,
    crewCapacity,
    activeCommissionTitle,
    activeCommissionDescription
}