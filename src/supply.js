import { playerCurrent } from './player.js'

//NOTES:
//Module is dependent on player.js
//Othe than that, there's nothing else needed.


//============================================================================================
//Initialize Supply Shop
//============================================================================================
const supplyItemData = {
    item0:  { id: 0, name: "Food", unit: "kg",       cost: 2,  description: "Hardtack, dried meats, and all sorts. Enough to keep the crew satiated. Costs 2G per kilo" },
    item1:  { id: 1, name: "Water", unit: "gallon",   cost: 1,  description: "Fresh water, barrels sealed tight. A crew without it won't last a week. Costs a G per gallon" },
    item2:  { id: 2, name: "Rope", unit: "meter",    cost: 3,  description: "Coiled hemp rope. Repairs, rigging, securing cargo, you'll use more than you think. Costs 3Gs a metre" },
    item3:  { id: 3, name: "Wood", unit: "kg",       cost: 2,  description: "Timber planks for patching hulls and broken masts. Dead weight until you desperately need it. Costs 2Gs per kilo" },
    item4:  { id: 4, name: "Canvas", unit: "sq-meter", cost: 6,  description: "Sailcloth. When the wind tears your rigging apart, this is what stands between you and drifting. Costs 6G every square-metre" },
    item5:  { id: 5, name: "Rum", unit: "gallon", cost: 3, description: "Cheap, high-proof Caribbean liquor. Essential for masking the rot of stale water and keeping mutiny at bay. Costs 3G per gallon" },
    item6:  { id: 6, name: "Black Powder", unit: "kg",       cost: 12, description: "Black powder, kept bone dry. Expensive to stock, but your cannons are expensive ornaments without it. Costs 12Gs per kilo" },
    item7:  { id: 7, name: "Iron Shot", unit: "piece",    cost: 8,  description: "Cast iron cannonballs. Heavy, costly, and single-use, but nothing convinces an enemy ship to surrender faster. Costs 8G a piece" },
    item8:  { id: 8, name: "Medicine", unit: "crate",    cost: 25, description: "Laudanum, citrus fruits, and surgical tools. Scurvy and infection kill far more sailors than cannon fire. A crate of medicines costs 25G " },
    item9:  { id: 9, name: "Spices", unit: "kg",       cost: 18, description: "Nutmeg, cloves, and pepper. Highly valuable luxury goods. Perfect for smuggling or selling at a massive premium in civilised ports. Costs 18G per kilo" },
    item10: { id: 10, name: "Tobacco", unit: "crate",   cost: 15, description: "Dried leaf crates. A premium luxury that calms the nerves. Can be traded to other captains or rationed to drastically boost crew morale. Costs 15G per crate" },
    item11: { id: 11, name: "Instruments", unit: "set",   cost: 40, description: "Brass sextants and marine chronometers. Delicate, incredibly expensive precision tools. Without them, you are sailing completely blind. A set costs 40G" }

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
        for (const [key, value] of Object.entries(supplyItemData)) {
            this.shopList.push({name: value.name, description: value.description})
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
        const itemPurchasedName = itemData.name
        const itemPurchasedCost = itemData.cost
        const totalCostWhenPurchase = quantity * itemPurchasedCost

        if (totalCostWhenPurchase > playerCurrent.loadedPlayerData.money) {
            return "Not enough money!"
        }

        //Subtracts the player's money
        playerCurrent.loadedPlayerData.money -= totalCostWhenPurchase

        let itemPurchased = {}

        if (playerCurrent.loadedPlayerData.inventory[itemPurchasedName]) {
            playerCurrent.loadedPlayerData.inventory[itemPurchasedName] += quantity
        } else {
            playerCurrent.loadedPlayerData.inventory[itemPurchasedName] = quantity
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