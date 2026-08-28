import fs from 'fs'
import { GAME_DATA } from './paths.js'
import { playerCurrent } from './player.js'

//NOTES:
//Module is dependent on player.js and GAME_DATA
//Othe than that, there's nothing else needed.
//

const supplyItemData = {}

let playerInventory = {}
//Set to playerCurrent.loadedPlayerData.inventory when a save is loaded

const supplyShop = {
    shopList: [],  
    inventoryList: [], 

    readMasterTable() {
        try {
            const masterTableRead = fs.readFileSync(`${GAME_DATA}/itemmastertable.json`, 'utf-8')
            const masterTable = JSON.parse(masterTableRead)
            return masterTable
        } catch (error) {
            console.log ("ERROR! Unable to load master table!")
        }
    },

    fillSupplyItemData() {
        const masterTable = this.readMasterTable()
        for (const [key, value] of Object.entries(masterTable)) {
            if (value.shopItem) {
                supplyItemData[key] = value
            }
        }
    },

    //Use when you need the ID for item logic
    lookupItemID(item) {
        const itemData = supplyItemData[item]
        if (!itemData) return undefined
        return itemData.id
    },

    fillInventoryList() {
        playerInventory = playerCurrent.loadedPlayerData.inventory
        this.inventoryList = []
        for (const [key, value] of Object.entries(playerInventory)) {
            this.inventoryList.push({id: value.id, quantity: value.quantity})
        }
        return this.inventoryList

    },

    fillShopList() {
        this.shopList = []
        this.fillSupplyItemData()
        for (const [key, value] of Object.entries(supplyItemData)) {
            this.shopList.push({name: value.name, description: value.description, cost: value.cost})
        }
        return this.shopList
    },

    purchase(item, quantity) {
        if (!item) {
            return "No item selected!"
        }
        if (!quantity || quantity <= 0) {
            return "No quantity selected!"
        }

        const itemData = Object.values(supplyItemData).find(objItem => objItem.name === item)
        const itemPurchasedID = itemData.id
        const itemPurchasedCost = itemData.cost
        const totalCostWhenPurchase = quantity * itemPurchasedCost

        if (totalCostWhenPurchase > playerCurrent.loadedPlayerData.money) {
            return "Not enough money!"
        }

        //Subtracts the player's money
        playerCurrent.loadedPlayerData.money -= totalCostWhenPurchase

        if (playerCurrent.loadedPlayerData.inventory[itemPurchasedID]) {
            playerCurrent.loadedPlayerData.inventory[itemPurchasedID] += quantity
        } else {
            playerCurrent.loadedPlayerData.inventory[itemPurchasedID] = quantity
        }
        
        return "Purchase complete!"
    },

    sell(item, quantity) {
        if (!item) {
            return "No item selected!"
        }
        if (!quantity) {
            return "No quantity selected!"
        }

        const itemData = Object.values(supplyItemData).find(objItem => objItem.name === item)

        const itemSellID = itemData.id
        const itemSellCost = Math.floor(itemData.cost * 0.80)
        const totalProfitWhenSold = quantity * itemSellCost     

        if (playerCurrent.loadedPlayerData.inventory[itemSellID] <= quantity) {
            delete playerCurrent.loadedPlayerData.inventory[itemSellID]
        } else {
            playerCurrent.loadedPlayerData.inventory[itemSellID] -= quantity
        }

        

        playerCurrent.loadedPlayerData.money += totalProfitWhenSold

        return "Item(s) sold!"
    },

}

export { supplyShop, supplyItemData, playerInventory }