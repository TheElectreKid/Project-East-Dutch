import { inputHandler } from '../input/inputHandler.js'
import { audioManager } from '../audio.js'
import { transitionStateTo } from '../gameState.js'
import { guiComponents } from '../guiComponents.js'
import { playerCurrent } from '../player.js'
import { gameState } from '../gameState.js'

import { supplyItemData, supplyShop, playerInventory } from '../supply.js'

const masterTable = supplyShop.readMasterTable()

let playerMoney = null

let prevShopMode = null
let shopMode = null
let shopModeSelect = ["Buy", "Sell"]
let shopModeSelectIndex = 0

let shopList = supplyShop.fillShopList()
let shopNameList = shopList.map(item => item.name)
let shopPriceList = shopList.map(item => String(item.cost))
let shopListIndex = 0

let sellList = []
let sellNameList = []
let sellQtyList = []
let sellListIndex = 0

let itemSel = null
let itemCurDesc = ""

let numSel = 0

//=================================================================================
function refreshSellInventory() {
    //Initialize Inventory for selling after loading the screen
    supplyShop.fillInventoryList()    
    sellList = Object.entries(playerCurrent.loadedPlayerData.inventory).map(([id, quantity]) => {
        const found = Object.values(masterTable).find(entry => entry.id === parseInt(id))
        if (found) {
            return {
                name: found.name,
                description: found.description,
                quantity: quantity
            }
        }
        return "Unknown"
    })
    
    sellNameList = sellList.map(item => item.name)
    sellQtyList = sellList.map(item => String(item.quantity))

}
//=================================================================================



//=================================================================================
//=================================================================================
function update(gameState) {
//=================================================================================
//Loading Screen
if (gameState.loadingScreen) {
    gameState.nowLoading()
} else if (shopMode === null) {
    shopMode = "NONE"
    playerMoney = playerCurrent.loadedPlayerData.money
}
//==================================================================================
//Input Handling at shopMode === null
//==================================================================================
if (shopMode === "NONE") {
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
        shopModeSelectIndex = 0
        shopMode = null
        transitionStateTo(gameState, "PREPARATION")
    }
    if (shopModeSelectIndex === 0) {
        if (inputHandler.isConfirm()) {
            audioManager.playConfirmSound()
            shopMode = "BUY_MODE"
            shopListIndex = 0
            return
        }
    }
    if (shopModeSelectIndex === 1) {
        if (inputHandler.isConfirm()) {
            audioManager.playConfirmSound()
            refreshSellInventory()

            if (sellList.length === 0) {
                    guiComponents.showPopUp("Your inventory is empty!")
                    audioManager.playCancelSound()
                    shopMode = "INVENTORY_EMPTY"
                    return
                }

            shopMode = "SELL_MODE" 
            sellListIndex = 0
            return
        }    
    }
}
//==================================================================================
if (shopMode === "BUY_MODE") {
    itemSel = shopList[shopListIndex]
    itemCurDesc = itemSel.description

    //==================================================================================
    //Input Handling at shopMode === BUY_MODE
    //==================================================================================
    if (inputHandler.isBack())  {
        audioManager.playCancelSound() 
        shopMode = "NONE"
        shopListIndex = 0
    }
    if (inputHandler.isUp()) {
        audioManager.playSelectSound()
        shopListIndex = Math.max(0, shopListIndex - 1)
    }
    if (inputHandler.isDown()) {
        audioManager.playSelectSound()
        shopListIndex = Math.min(shopList.length - 1, shopListIndex + 1)
    }
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        prevShopMode = "BUY_MODE"
        shopMode = "BUY_PROMPT"
        return
    }

}
//==================================================================================
if (shopMode === "SELL_MODE") {
    if (sellList.length === 0) {
        guiComponents.showPopUp("Your inventory is empty!")
        audioManager.playCancelSound()
        shopMode = "INVENTORY_EMPTY"
    }

    itemSel = sellList[sellListIndex]
    itemCurDesc = itemSel.description 

    //==================================================================================
    //Input Handling at shopMode === SELL_MODE
    //==================================================================================
    if (inputHandler.isBack())  {
        audioManager.playCancelSound()
        shopMode = "NONE"
        sellListIndex = 0
    }
    if (inputHandler.isUp()) {
        audioManager.playSelectSound()
        sellListIndex = Math.max(0, sellListIndex - 1)
    }
    if (inputHandler.isDown()) {
        audioManager.playSelectSound()
        sellListIndex = Math.min(sellList.length - 1, sellListIndex + 1)
    }
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        prevShopMode = "SELL_MODE"
        shopMode = "SELL_PROMPT"
        return
    }
}


//=================================================================================
if (shopMode === "BUY_PROMPT") {
    if (inputHandler.isBack()) {
        audioManager.playCancelSound()
        numSel = 0
        shopMode = prevShopMode
    }

    if (inputHandler.isLeft()) {
        audioManager.playSelectSound()
        numSel = numSel - 1
        if (numSel < 0) {
            numSel = 99
        }
   
    }

    if (inputHandler.isRight()) {
        audioManager.playSelectSound()
        numSel = numSel + 1
        if (numSel > 99) {
            numSel = 0
        }
    }

    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        shopMode = "POST_BUY"
        guiComponents.showPrompt(`Are you sure?`)
        return
    }
}  
//=================================================================================
if (shopMode === "SELL_PROMPT") {
    if (inputHandler.isBack()) {
        audioManager.playCancelSound()
        numSel = 0
        shopMode = prevShopMode
    }
    if (inputHandler.isLeft()) {
        audioManager.playSelectSound()
        numSel = numSel - 1
        if (numSel < 0) {
            numSel = sellList[sellListIndex].quantity
        }
    }
    if (inputHandler.isRight()) {
        audioManager.playSelectSound()
        numSel = numSel + 1
        if (numSel > sellList[sellListIndex].quantity) {
            numSel = sellList[sellListIndex].quantity
        }
    }
    if (inputHandler.isConfirm()) {
        audioManager.playConfirmSound()
        shopMode = "POST_SELL"
        guiComponents.showPrompt(`Are you sure?`)
        return
    }
}
//==================================================================================
if (shopMode === "POST_BUY") {
    const answer = guiComponents.updatePrompt()
    if (guiComponents.isPromptActive) {
        if (answer === "yes") {
            supplyShop.purchase(shopNameList[shopListIndex], numSel)
            playerMoney = playerCurrent.loadedPlayerData.money
            playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
            shopMode = "BUY_MODE"
            numSel = 0
            audioManager.playCoinSound()
            guiComponents.closePrompt()
        }
        if (answer === "no" || inputHandler.isBack()) {
            audioManager.playCancelSound()
            shopMode = "BUY_MODE"
            numSel = 0
            guiComponents.closePrompt()
        }
    }
}
//==================================================================================
if (shopMode === "POST_SELL") {
    const answer = guiComponents.updatePrompt()
    if (answer === "yes") {
        supplyShop.sell(sellNameList[sellListIndex], numSel)
        refreshSellInventory()
        sellListIndex = Math.min(sellListIndex, sellList.length - 1)
        playerMoney = playerCurrent.loadedPlayerData.money
        playerCurrent.writePlayerSave(gameState.selectedSaveSlot)
        if (Object.keys(playerCurrent.loadedPlayerData.inventory).length === 0) {
            itemSel = null
            itemCurDesc = ""
            guiComponents.showPopUp("All items are sold")
            numSel = 0
            audioManager.playCoinSound()
            shopMode = "INVENTORY_EMPTY"
            guiComponents.closePrompt()
            return
        }
        shopMode = "SELL_MODE"
        numSel = 0
        audioManager.playCoinSound()
        guiComponents.closePrompt()
    }   
    if (answer === "no" || inputHandler.isBack()) {
        audioManager.playCancelSound()
        shopMode = "SELL_MODE"
        numSel = 0
        guiComponents.closePrompt()
    }
}
//==================================================================================
//==================================================================================
if (shopMode === "INVENTORY_EMPTY") {
    if (inputHandler.isConfirm() || inputHandler.isBack()) {
        guiComponents.closePopUp()
        audioManager.playConfirmSound()
        shopMode = "NONE"
    }
}



}

export { update, shopModeSelect, shopModeSelectIndex, shopMode, shopNameList, sellNameList, 
    sellQtyList, shopPriceList, playerMoney, shopListIndex, sellListIndex, itemCurDesc, numSel}