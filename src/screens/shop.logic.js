import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { guiComponents } from '../guiComponents.js'
import { playerCurrent } from '../player.js'
import { gameState } from '../gameState.js'

import { supplyItemData, supplyShop } from '../supply.js'

playerCurrent.readPlayerSave(0)
let playerMoney = playerCurrent.loadedPlayerData.money
console.log(playerMoney)

let shopMode = null
let shopModeSelect = ["Buy", "Sell"]
let shopModeSelectIndex = 0

let shopList = []
let shopListIndex = 0



function update(gameState) {
//=================================================================================
//Loading Screen
if (gameState.loadingScreen) {
    gameState.nowLoading()
}
//=================================================================================

//==================================================================================
//Input Handling at shopMode === null
//==================================================================================
if (shopMode === null) {
    if (inputHandler.isLeft()) {
    shopModeSelectIndex = Math.max(0,shopModeSelectIndex - 1)
        audioManager.playSelectSound()
    }
    if (inputHandler.isRight()) {
    shopModeSelectIndex = Math.min(1,shopModeSelectIndex + 1)
        audioManager.playSelectSound()
    }
    if (inputHandler.isBack()) {
        gameState.resetLoadingScreen()
        audioManager.playConfirmSound()
        transitionStateTo(gameState, "PREPARATION")
    }
    if (shopModeSelectIndex === 0) {
        if (inputHandler.isConfirm()) {
            audioManager.playConfirmSound()
            shopMode = "BUY_MODE"
            shopListIndex = 0
        }
    }
    if (shopModeSelectIndex === 1) {
        if (inputHandler.isConfirm()) {
            audioManager.playConfirmSound()
            shopMode = "SELL_MODE" 
            shopListIndex = 0
        }    
    }
}

if (shopMode === "BUY_MODE") {
    shopList = supplyShop.fillShopList()
    //==================================================================================
    //Input Handling at shopMode === BUY_MODE
    //==================================================================================
    if (inputHandler.isBack())  {
        audioManager.playCancelSound() 
        shopMode = null
    }
    if(inputHandler.isUp()) {
        audioManager.playSelectSound()
        shopListIndex = Math.max(0, shopListIndex - 1)
    }
    if(inputHandler.isDown()) {
        audioManager.playSelectSound()
        shopListIndex = Math.min(shopList.length - 1, shopListIndex + 1)
    }
    //==================================================================================



}

if (shopMode === "SELL_MODE") {
    //==================================================================================
    //Input Handling at shopMode === SELL_MODE
    //==================================================================================
    if (inputHandler.isBack())  {
        audioManager.playCancelSound()
        shopMode = null
    }

}
//==================================================================================
}

export { update, shopModeSelect, shopModeSelectIndex, shopMode, shopList, playerMoney, shopListIndex}