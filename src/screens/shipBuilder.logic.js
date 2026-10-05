import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { playerCurrent } from '../player.js'
import { shipBuilder, shipManage } from '../ships.js'
import { guiComponents } from '../guiComponents.js'

let playerMoney = 0

let shipList = shipBuilder.fillShipList()
let shipNameList = shipList.map(ship => ship.name)
let shipPriceList = shipList.map(ship => String(ship.cost))

let shipListIndex = 0

let shipCargo = 0
let shipPassengerSlots = 0
let shipCrewSlots = 0
let shipSpeed = 0
let shipDurability = 0

let menuMode = null

//Its not bad, but the generated code didn't implemented the YES or NO prompt and it also lacks pop ups
//It also lacks some certain things like preventing repeat purchases of the same ship and indicating that the ship was already owned and bought.
//BUG: Inputs also run even when the loading screen is active.

//I was thinking of implementing a materials feature, where you have to gather materials to actually buy the ships. 
//But while it sounds cool, it complicates the game further and can get distracting fast from the original intent of the game design.

function update(gameState) {
if (gameState.loadingScreen) {
    gameState.nowLoading()
    return
} else if (menuMode === null) {
    menuMode = 0 
    playerMoney = playerCurrent.loadedPlayerData.money
}




//==================================================================================
const shipSel = shipList[shipListIndex]

if (shipSel) {
    shipCargo = shipSel.cargo
    shipPassengerSlots = shipSel.passengerSlots
    shipCrewSlots = shipSel.crewSlots
    shipSpeed = shipSel.speed
    shipDurability = shipSel.durability
}
//==================================================================================
if (menuMode === 0) {
    if (inputHandler.isBack()) {
        gameState.resetLoadingScreen()
        audioManager.playConfirmSound()
        transitionStateTo(gameState, "PREPARATION")
        return
    }

    if (inputHandler.isUp()) {
        audioManager.playSelectSound()
        shipListIndex = Math.max(0, shipListIndex - 1)
    }

    if (inputHandler.isDown()) {
        audioManager.playSelectSound()
        shipListIndex = Math.min(shipList.length - 1, shipListIndex + 1)
    }

    if (inputHandler.isConfirm()) {
        //Check ownership, prevent purchase if ship is already owned.
        if (shipBuilder.checkOwnership(shipList[shipListIndex].id)) {
            audioManager.playCancelSound()
            guiComponents.showPopUp("You already have this ship!")
            menuMode = 2
            return       
        }
        audioManager.playConfirmSound()
        menuMode = 1
        guiComponents.showPrompt("Are you sure to purchase this ship?")
        return
    }

    if (inputHandler.isTab()) {
        const response = shipManage.open()
        if (response === 1) {
            audioManager.playCancelSound()
            guiComponents.showPopUp("You do not have a ship!")
            menuMode = 2
        } else {
            audioManager.playConfirmSound()
            menuMode = 3
        }
        return
    }
}
//==================================================================================
//Prompt handling for purchase of shop
if (menuMode === 1) {
    if (inputHandler.isBack()) {
        menuMode = 0
        guiComponents.closePrompt()
    }
    const answer = guiComponents.updatePrompt() 
        if (answer === "yes") {
            const result = shipBuilder.purchase(
                shipNameList[shipListIndex]
            )
            //Not enough money!
            if (result === -1) {
                audioManager.playCancelSound()
                guiComponents.closePrompt()
                guiComponents.showPopUp("Not enough money!")
                menuMode = 2
                return
            }
            //Purchase complete!
            if (result === 0) {
                playerMoney = playerCurrent.loadedPlayerData.money
                playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
                audioManager.playCoinSound()
            }

            //After purchase, check ownership again.

            menuMode = 0
            guiComponents.closePrompt()
        }
        if (answer === "no" || inputHandler.isBack()) {
            menuMode = 0
            audioManager.playCancelSound()
            guiComponents.closePrompt()
        }    
}
if (menuMode === 2) {
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        guiComponents.closePopUp()
        menuMode = 0
        return
    }
    if (inputHandler.isBack()) {
        audioManager.playConfirmSound()
        guiComponents.closePopUp()
        menuMode = 0
        return
    }
}

if (menuMode === 3) {
    shipManage.update()
    if (!shipManage.active) {
        menuMode = 0
    }


}
 
}

export {
    update,
    playerMoney,
    shipList,
    shipNameList,
    shipPriceList,
    shipListIndex,
    shipCargo,
    shipPassengerSlots,
    shipCrewSlots,
    shipSpeed,
    shipDurability,
    menuMode,
    shipManage
}