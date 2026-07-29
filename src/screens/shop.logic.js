import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { guiComponents } from '../guiComponents.js'
import { playerCurrent } from '../player.js'
import { gameState } from '../gameState.js'

import { supplyItemData, supplyShop } from '../supply.js'

let shopModeSelect = ["Buy", "Sell"]
let shopModeSelectIndex = 0
let shopMode = null


function update(gameState) {
//=================================================================================
//Loading Screen
if (gameState.loadingScreen) {
    gameState.nowLoading()
}
//==================================================================================
//Input Handling at shopMode === null
//==================================================================================
if (shopMode === null) {
    if (inputHandler.isLeft()) {
    shopModeSelectIndex = Math.max(0,shopModeSelectIndex - 1)
        audioManager.playSelectSound()
    }
    if (inputHandler.isRight()) {
    shopModeSelectIndex = Math.min(3,shopModeSelectIndex + 1)
        audioManager.playSelectSound()
    }
    if (inputHandler.isBack()) {
        gameState.resetLoadingScreen()
        audioManager.playConfirmSound()
        transitionStateTo(gameState, "PREPARATION")
    }
    if (shopModeSelectIndex === 0) {
        if (inputHandler.isConfirm()) {
            shopMode = "BUY_MODE"
        }
    }
    if (shopModeSelectIndex === 1) {
        if (inputHandler.isConfirm()) {
            shopMode = "SELL_MODE" 
        }    
    }
}
//==================================================================================
//Input Handling at shopMode === BUY_MODE
//==================================================================================
if (shopMode = "BUY_MODE") {



}
//==================================================================================
//Input Handling at shopMode === SELL_MODE
//==================================================================================
if (shopMode = "SELl_MODE") {



}
//==================================================================================
}

export { update, shopModeSelect, shopModeSelectIndex }