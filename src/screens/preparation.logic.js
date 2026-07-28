import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { guiComponents } from '../guiComponents.js'
import { playerCurrent } from '../player.js'
import { gameState } from '../gameState.js'

let promptState = null
let menuSelectIndex = 0
let prepMenuList = ["Commissions List", "Supply Shop", "Tavern", "Return to Title"]

//=================================================================================
// Prompt State handling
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
}

//=================================================================================
if (inputHandler.isUp()) {
    menuSelectIndex = Math.max(0, menuSelectIndex - 1)
    audioManager.playSelectSound()
}

if (inputHandler.isDown()) {
    menuSelectIndex = Math.min(3, menuSelectIndex + 1)
    audioManager.playSelectSound()
}
//==================================================================================
//PREP MAIN MENU
if (gameState.preparationStep === "PREP_MENU_SELECT") {
    if (menuSelectIndex === 3) {
        if (inputHandler.isConfirm()) {
            promptState = "QUIT_GAME?"
            guiComponents.showPrompt("Are you sure you want to quit?")
            audioManager.playConfirmSound()
        }
    }

    // if (inputHandler.isBack()) {
    //     audioManager.playCancelSound()
    // }
    
}
//==================================================================================



}
//=======================================================================================================



export { update, menuSelectIndex, prepMenuList}