import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { guiComponents } from '../guiComponents.js'
import { playerCurrent } from '../player.js'
import { gameState } from '../gameState.js'

let promptState = null
let menuSelectIndex = 0
let prepMenuList = ["Commission List", "Supply Shop", "Ship Builder", "Tavern", "Save", "Quit"]

//=================================================================================
// Prompt State handling
//==================================================================================
function handlePromptInput() {
    if (promptState === "QUIT_GAME?") {
        const answer = guiComponents.updatePrompt()
        if (answer === "yes") {
            promptState = null
            menuSelectIndex = 0
            gameState.preparationStep = null
            audioManager.playConfirmSound()
            guiComponents.closePrompt()
            gameState.clearGlobalGameState()
            transitionStateTo(gameState, "TITLE_SCREEN")
        }
        if (answer === "no") {
            promptState = null
            audioManager.playCancelSound()
            guiComponents.closePrompt()
        }
    }

    if (promptState === "SAVE_GAME?") {
        const answer = guiComponents.updatePrompt()
        if (answer === "yes") {
            promptState = "SAVED"
            playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
            audioManager.playChimeSound()
            guiComponents.closePrompt()
            guiComponents.showPopUp("Game saved")
            return
        }
        if (answer === "no") {
            promptState = null
            audioManager.playCancelSound()
            guiComponents.closePrompt()
        }
    }

    if (promptState === "SAVED") {
        if (inputHandler.isConfirm()) {
            promptState = null
            guiComponents.closePopUp()
            audioManager.playConfirmSound()
        }
    }
}
//=======================================================================================================
function update(gameState) {
//=================================================================================
if (promptState) {
    handlePromptInput()
    return
}
//=================================================================================
//Loading Screen
if (gameState.loadingScreen) {
    gameState.nowLoading()
    return
}
//==================================================================================
//Input Handling
//==================================================================================
if (inputHandler.isUp()) {
    menuSelectIndex = Math.max(0, menuSelectIndex - 1)
    audioManager.playSelectSound()
}

if (inputHandler.isDown()) {
    menuSelectIndex = Math.min(5, menuSelectIndex + 1)
    audioManager.playSelectSound()
}

//==================================================================================
//MENU SELECT
//==================================================================================

//OPEN COMMISSION LIST
if (menuSelectIndex === 0) {
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        gameState.resetLoadingScreen()
        transitionStateTo(gameState, "COMMISSION_SELECT")
    }
}

//OPEN SUPPLY SHOP
if (menuSelectIndex === 1) {
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        gameState.resetLoadingScreen()
        transitionStateTo(gameState, "SUPPLY_SHOP")
    }
}

//OPEN SHIP BUILDER
if (menuSelectIndex === 2) {
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        gameState.resetLoadingScreen()
        transitionStateTo(gameState, "SHIP_BUILDER")
    }

}

//OPEN TAVERN
if (menuSelectIndex === 3) {
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound() 
        gameState.resetLoadingScreen()
        transitionStateTo(gameState, "TAVERN")
    }

}

if (menuSelectIndex === 4) {
    if (inputHandler.isConfirm()) {
        promptState = "SAVE_GAME?"
        guiComponents.showPrompt("Would you like to save?")
        audioManager.playConfirmSound()
    }


}

//QUIT TO MAIN MENU (Prompt handling is at the top)
if (menuSelectIndex === 5) {
    if (inputHandler.isConfirm()) {
        promptState = "QUIT_GAME?"
        guiComponents.showPrompt("Are you sure you want to quit?")
        audioManager.playConfirmSound()
    }
}

//==================================================================================



}
//=======================================================================================================



export { update, menuSelectIndex, prepMenuList}