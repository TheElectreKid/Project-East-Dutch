import { playerCurrent } from './player.js'

//============================================================================================
//Initialize Supply Shop
//============================================================================================
const supplyItemData = {
    Food:   { id: 0, unit: "kg",       cost: 2,  description: "Hardtack, dried meats, and all sorts. Enough to keep the crew satiated." },
    Water:  { id: 1, unit: "gallon",   cost: 1,  description: "Fresh water, barrels sealed tight. A crew without it won't last a week." },
    Rope:   { id: 2, unit: "meter",    cost: 3,  description: "Coiled hemp rope. Repairs, rigging, securing cargo — you'll use more than you think." },
    Wood:   { id: 3, unit: "kg",       cost: 2,  description: "Timber planks for patching hulls and broken masts. Dead weight until you desperately need it." },
    Canvas: { id: 4, unit: "sq-meter", cost: 6,  description: "Sailcloth. When the wind tears your rigging apart, this is what stands between you and drifting." },
    //Consider moving the data above to a .json file in a future refactor once it reaches more than ten items.
    //Move the method below somewhere else once you do.
}

const supplyShop = {
    shopList: [],

    //Use when you need the ID for item logic
    lookupItemID(item) {
        const itemData = supplyItemData[item]
        if (!itemData) return undefined
        return itemData.id
    },

    fillShopList() {
        this.shopList = []
        for (let itemName in supplyItemData) {
            if (supplyItemData.hasOwnProperty(itemName)) {
                this.shopList.push(itemName) 
            }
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

        //const itemID = supplyItemData.lookupItemID(item) <=== this piece of code was kind of useless. But I'll keep it here for now.
        const totalCostWhenPurchase = quantity * supplyItemData[item].cost

        if (totalCostWhenPurchase > playerCurrent.loadedPlayerData.money) {
            return "Not enough money!"
        }

        playerCurrent.loadedPlayerData.money -= totalCostWhenPurchase
        playerCurrent.loadedPlayerData[item] += quantity

        return "Purchase complete!"
    },

    sell(item, quantity) {
        if (!item) {
            return "No item selected!"
        }
        if (!quantity) {
            return "No quantity selected!"
        }
        if (playerCurrent.loadedPlayerData[item] < quantity) {
            return "You don't have the items!"
        }

        const totalProfitWhenSold = quantity * Math.round(supplyItemData[item].cost * 0.80)

        //May add a code to limit selling at some point by introducing limited money to the Supply Shop. But
        //for now, leave it at infinite selling

        playerCurrent.loadedPlayerData[item] -= quantity
        playerCurrent.loadedPlayerData.money += totalProfitWhenSold

        return "Item(s) sold!"

    },

}

export { supplyShop, supplyItemData }