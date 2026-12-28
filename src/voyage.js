import { GAME_DATA } from "./paths.js"
import r from 'raylib'
import fs from 'fs'
import { eventManager, evntChcRolls} from "./events.js"
import { gameState , transitionStateTo} from "./gameState.js"
import { playerCurrent } from "./player.js"
import { randomIntwithRange, randomNumwithRange, calculateMean, getPercentage} from "./utils.js"
import { supplyShop, supplyItemData } from "./supply.js"


const resultData = {}

const voyageStates = Object.freeze({
    DOCK: 0,
    TRAVELING: 1,
    EVENT: 2,
    NOTICE: 3
})

//Low risk
    // * Calm Doldrums:
        // • Effect: 0 durability lost. Reduces ship speed to 0.5 for the next 2 days.
        // • Resource Impact: Crew consumes double water over distance. 
    // * Tropical Torrent:
        // • Effect: 0 durability lost. 0 crew health lost.
        // • Resource Impact: Heavy downpour allows rainwater collection; restores a flat amount of water.
//Medium Risk
    // * Gale Force Winds:
        // • Effect: Lose 5 durability. Dynamically increases speed stat by +0.3 for the day.
        // • Resource Impact: Normal water usage.
    // * Rough Swells:
        // • Effect: Lose 10 to 15 durability.
        // • Resource Impact: Normal water usage.
//High Risk
    // * Saline Fog:
        // • Effect: Lose 5 durability. Corrosion makes navigation difficult.
        // • Resource Impact: Mist spoils barrels; lose 20% of current water resources.
    // * The Perfect Tempest (Rare Severe Storm):
        // • Effect: Lose 30 to 45 durability.
        // • RNG Exception: If current durability is below 40, a random crewmate takes 20 damage from being swept across the deck.
        // • Resource Impact: Ruptures storage; lose 30% of current water resources.

//NOTE: Risk factors doesn't isolate weather events, it simply "unlocks" which weather events are available when weather rolls

const weatherStates = Object.freeze({
    //Low risk weather events
    FAIR_WINDS: 0,
    CALM_DOLDRUMS: 1, 
    TROPICAL_TORRENT: 2,
    //Medium risk weather events
    GALE_FORCE_WINDS: 3,
    ROUGH_SWELLS: 4,
    //High risk weather events
    SALINE_FOG: 5,
    TEMPEST: 6
})

const supplyUseStates = Object.freeze({
    BARELY: 0,
    MEAGER: 1,
    FILLING: 2
})

const shipTypes = Object.freeze({
    NONE: -1,
    SLOOP: 0,
    SCHOONER: 1,
    BRIG: 2
})

const diseaseTypes = Object.freeze({
    SCURVY: 0,
    TYPHUS: 1,
    YELLOW_FEVER: 2,
    DYSENTERY: 3,
    SMALLPOX: 4,
})

//#region Voyage Object
const voyage = {
    //Commission fields
    commissionTitle: "",
    type: "",
    difficulty: "",
    payout: 0,
    risk: "",
    description: "",
    distanceToCover: 0, //Mutable must be in numbers though
    distanceTraveled: 0,
    stormFrequency: 0.0,
    supplyFrequency: 0.0,
    piracyRisk: 0.0,

    //Player fields
    inventory: {},
    shipName: "",
    shipType: shipTypes.NONE,
    shipDefaultSpeed: 0,
    shipSpeed: 0,
    shipMaxDurability: 0,
    shipDurability: 0,
    crewMates: {},
    maxCargo: 0, 
    maxPassengers: 0,
    currCargo: 0,
    currPassengers: 0,

    //Voyage State fields
    currentState: voyageStates.TRAVELING,
    prevCurrState: -1,
    currentWeather: weatherStates.FAIR_WINDS, 
    supplyUse: supplyUseStates.FILLING,
    gameSecs: 0,
    eventTrigger: false,
    lastDaysElapsed: 0,
    daysElapsed: 0,
    distanceCovered: 0,

    //Voyage Display fields
    invDisplayList: [],
    invDisplayNames: [],
    invDisplayQtys: [], 
    noticeMsg: "",
    notices: [],
    startCrew: 0,
    startCargo: 0,
    outcome: null,

    initVoyage() {
        // --- Guard Clauses ---
    
        // 1. Validate game state and active commission
        if (!gameState?.activeCommission) {
            console.error("Initialization aborted: No active commission found in game state.");
            return false;
        }

        // 2. Validate route data within the commission
        if (!gameState.activeCommission.route) {
            console.error("Initialization aborted: Active commission is missing route data.");
            return false;
        }

        // 3. Validate player data and current ship information
        if (!playerCurrent?.loadedPlayerData || !playerCurrent?.loadedPlayerData.currentShip) {
            console.error("Initialization aborted: Player data or current ship information is missing.");
            return false;
        }

        // --- Voyage Initialization ---
        this.clearVoyageStates() //fresh start every voyage
        this.commissionTitle = gameState.activeCommission.title
        this.type = gameState.activeCommission.type
        this.difficulty = gameState.activeCommission.difficulty
        this.payout = gameState.activeCommission.payout

        const riskLevels = { "low": 0, "medium": 1, "high": 2, "very high": 3 };
        this.risk = riskLevels[gameState.activeCommission.risk] ?? 0;

        this.description = gameState.activeCommission.description
        this.currCargo = gameState.activeCommission.cargo
        this.currPassengers = gameState.activeCommission.passengers

        const route = gameState.activeCommission.route
        this.distanceToCover = route.distance
        this.stormFrequency = route.stormFrequency
        this.supplyFrequency = route.supplyFrequency
        this.piracyRisk = route.piracyRisk

        // Ship data
        
        this.inventory = playerCurrent.loadedPlayerData.inventory
        this.crewMates = playerCurrent.loadedPlayerData.crewMates
        this.shipName = playerCurrent.loadedPlayerData.currentShip.name
        
        const shipID = playerCurrent.loadedPlayerData.currentShip.id
        switch (shipID) {
            case 0:
                this.shipType = shipTypes.SLOOP
                break
            case 1:
                this.shipType = shipTypes.SCHOONER
                break
            case 2:
                this.shipType = shipTypes.BRIG
                break
            default: 
                this.shipType = shipTypes.NONE
        }


        this.shipDefaultSpeed = playerCurrent.loadedPlayerData.currentShip.speed
        this.shipSpeed = this.shipDefaultSpeed
        this.shipMaxDurability = playerCurrent.loadedPlayerData.currentShip.durability
        this.shipDurability = this.shipMaxDurability
        this.maxCargo = playerCurrent.loadedPlayerData.currentShip.cargo
        this.maxPassengers = playerCurrent.loadedPlayerData.currentShip.passengers
        this.startCrew = Object.keys(this.crewMates).length
        this.startCargo = this.currCargo ?? 0

        return 0;
    },

    updateVoyage() {
        const lastSec = Math.floor(this.gameSecs)
        let newDay = false

        //Set gameSecs as the primary tracker for time
        this.gameSecs += r.GetFrameTime()

        //Even when not moving, time must still pass. 
        //Every twenty-four seconds, a day will have passed
        if (this.gameSecs >= 6) {
            this.gameSecs = 0
            this.lastDaysElapsed = this.daysElapsed
            this.daysElapsed++
            newDay = true
        }

        //Update distance travelled ONLY during TRAVELING state
        if (voyage.currentState === voyageStates.TRAVELING) {
            //During travel state, add the distance travelled from the ship's speed. The math is 1:1!
            if (Math.floor(this.gameSecs) > lastSec) {
                this.distanceTraveled = this.distanceTraveled + this.shipSpeed
            }
            //If a day has passed during the travel state, set eventTrigger to true
            if (this.lastDaysElapsed < this.daysElapsed) { 
                this.eventTrigger = true
                this.lastDaysElapsed = this.daysElapsed
            }
        }

        //Once per day: eat, drink, heal
        if (newDay) this.newDay()
        //Event Trigger ===============================================================================
        if (this.eventTrigger) {
            this.eventTrigger = false
            const eventID = eventManager.eventRoll()
            const chanceRoll = evntChcRolls[eventID]    //Retrieve the chance roll method of the selected event from evntChcRolls
                                                        //and store it inside const 'chanceRoll'

            //If retrieve is successful, call the stored method through chanceRoll's name
            if (chanceRoll) {
                chanceRoll() //If you're wonderng where the function definition is... It's above
                return
            } else {
                console.log(`No roll() method for event flag: ${eventID}`)
            }
        }

    },

    getResultData() {
        const crewEntries = Object.values(this.crewMates ?? {})
        const survivingCrew = crewEntries.filter(crew => Number(crew?.health ?? 0) > 0)
        const deadCrewCount = Math.max(0, this.startCrew - survivingCrew.length)

        const durabilityPct = this.shipMaxDurability > 0
            ? Math.round((this.shipDurability / this.shipMaxDurability) * 100)
            : 0

        const completionPct = this.distanceToCover > 0
            ? Math.min(100, Math.round((this.distanceTraveled / this.distanceToCover) * 100))
            : 0

        return {
            commission: {
                title: this.commissionTitle,
                type: this.type,
                difficulty: this.difficulty,
                risk: this.risk,
                payout: this.payout,
                distanceToCover: this.distanceToCover,
                distanceTraveled: this.distanceTraveled,
                completionPct,
            },
            ship: {
                name: this.shipName,
                type: this.shipType,
                durability: this.shipDurability,
                maxDurability: this.shipMaxDurability,
                durabilityPct,
            },
            crew: {
                totalInitial: this.startCrew,
                survivingCount: survivingCrew.length,
                deadCount: deadCrewCount,
                meanHealth: this.getMeanHealth(),
                passengers: this.currPassengers,
                cargo: this.currCargo,
                cargoStart: this.startCargo,
            },
            voyage: {
                daysElapsed: this.daysElapsed,
                finalState: this.currentState,
                finalWeather: this.currentWeather,
                supplyUse: this.supplyUse,
                remainingInventory: { ...this.inventory },
                lastNotice: this.noticeMsg,
            },
        }
    },

    //Called by voyage.logic when the voyage ends. outcome: "ARRIVED" -> RESULT screen, "LOST" -> GAME_OVER screen
    finishVoyage(outcome, cause = "") {
        for (const k of Object.keys(resultData)) delete resultData[k]
        Object.assign(resultData, this.getResultData(), { outcome, cause })
        if (outcome === "ARRIVED") {
            const d = resultData
            const cargoPct = d.crew.cargoStart ? d.crew.cargo / d.crew.cargoStart : 1
            const crewPct = d.crew.totalInitial ? d.crew.survivingCount / d.crew.totalInitial : 1
            const score = cargoPct * 30 + crewPct * 30 + d.ship.durabilityPct * 0.2 + d.crew.meanHealth * 0.2
            const table = [[90, "S", 1.2], [75, "A", 1.0], [60, "B", 0.85], [45, "C", 0.7], [30, "D", 0.5], [0, "E", 0.3]]
            const [, rating, mult] = table.find(t => score >= t[0])
            d.score = Math.round(score)
            d.rating = rating
            d.multiplier = mult
            d.reward = Math.round(this.payout * mult)
            d.wages = Object.values(this.crewMates).reduce((sum, c) => sum + (c.wage ?? 0), 0)
            d.net = d.reward - d.wages
        }
        this.clearVoyageStates()
        transitionStateTo(gameState, outcome === "ARRIVED" ? "RESULT" : "GAME_OVER")
    },

    //=========================================================================================================================
    //Messages queue up and are dismissed one at a time (see voyage.logic.js)
    log(text) {
        console.log(text)
        this.notices.push(text)
    },
    //==========================================================================================================================


    //============================================================================================================================
    // The following methods in this section of the object are for display purposes. 
    //============================================================================================================================  
    displaySupplyUse() {
        switch (this.supplyUse) {
            case supplyUseStates.BARELY:
                return "Barely"
            case supplyUseStates.MEAGER:
                return "Meager"
            case supplyUseStates.FILLING:
                return "Filling!"
        }
    },

    displayWeather() {
        switch (this.currentWeather) {
            case weatherStates.FAIR_WINDS:
                return "Fair Winds"
            case weatherStates.CALM_DOLDRUMS:
                return "Calm Doldrums"
            case weatherStates.TROPICAL_TORRENT:
                return "Tropical Torrent"
            case weatherStates.GALE_FORCE_WINDS:
                return "Gale Force Winds"
            case weatherStates.ROUGH_SWELLS:
                return "Rough Swells"
            case weatherStates.SALINE_FOG:
                return "Saline Fog"
            case weatherStates.TEMPEST:
                return "TEMPEST!"
        }
    },

    getMeanHealth() {
        //Gets the average crew health
        const crewHealths = Object.values(this.crewMates).map(crew => crew.health)
        if (!crewHealths) {
            console.log("Could not receive the crewHealths array!")
        }
        return calculateMean(crewHealths)
    },

    getDiseaseRiskFactor() {
        const meanHealth = this.getMeanHealth()
        const sicknessRatio = 1 - (meanHealth / 100)
        return Math.pow(sicknessRatio, 2)
    },  

    //============================================================================================================================
    // Utility methods dedicated only to the voyage gameplay
    //============================================================================================================================
    dmgCrewMate(crewId, amount) {
        const crewMate = this.crewMates[crewId]
        if (!crewMate) {
            console.log(`damageCrewMate: no crewmate with id ${crewId}`)
            return null
        }

        crewMate.health = Math.max(0, Math.min(100, crewMate.health - amount))

        if (crewMate.health === 0) {
            console.log(`${crewMate.name} has died!`)
            delete this.crewMates[crewId]
            return null
        }

        return crewMate.health
    },
        
    //Use up an item; at zero it leaves the inventory entirely (same as selling in the supply shop)
    useItem(id, amount) {
        const left = Number(this.inventory[id] ?? 0) - amount
        if (left <= 0) delete this.inventory[id]
        else this.inventory[id] = left
    },

    newDay() {
        //Flat daily drain per supply (food and water), set by the ration level
        const DAILY_USE = {
            [supplyUseStates.BARELY]: 1,
            [supplyUseStates.MEAGER]: 2,
            [supplyUseStates.FILLING]: 3,
        }
        const need = DAILY_USE[this.supplyUse] ?? 3
        let short = false
        for (const id of [0, 1]) { // 0 = Food, 1 = Water
            const have = Number(this.inventory[id] ?? 0)
            if (have < need) short = true
            this.useItem(id, need)
        }
        if (!short) return this.healCrewMates()
        for (const id of Object.keys(this.crewMates)) this.dmgCrewMate(id, 3)
        this.log("Food or water ran short! The crew is weakening.")
    },

    healCrewMates() {
    //Heals all crewMates based on supply use state
        switch (this.supplyUse) {
            case supplyUseStates.BARELY: {
                Object.values(this.crewMates).forEach(crew => {
                crew.health = Math.min(100, crew.health + 0.5);
                });
            }
            case supplyUseStates.MEAGER: {
                Object.values(this.crewMates).forEach(crew => {
                crew.health = Math.min(100, crew.health + 1);
                });
            }
            case supplyUseStates.FILLING: {
                Object.values(this.crewMates).forEach(crew => {
                crew.health = Math.min(100, crew.health + 1.5);
                });
            }
        }
    }, 

    openSupplyList() {
        const masterTable = supplyShop.readMasterTable()
        this.invDisplayList = Object.entries(this.inventory).map(([id, quantity]) => {
            const found = Object.values(masterTable).find(entry => entry.id === parseInt(id))
            if (found) {
                return {
                    name: found.name,
                    description: found.description,
                    quantity: quantity
                }
            }
            return { name: "Unknown", description: "No description.", quantity: quantity }
        })

        this.invDisplayNames = this.invDisplayList.map(item => item.name)
        this.invDisplayQtys = this.invDisplayList.map(item => String(item.quantity))
    },

    // Add inside `voyage` object in voyage.js
    getRepairCost() {
        const missingDurability = Math.max(0, this.shipMaxDurability - this.shipDurability)
        if (missingDurability === 0) return []

        // Scale material requirements by shipType and missing durability
        const multiplier =
            this.shipType === shipTypes.BRIG ? 2 :
            this.shipType === shipTypes.SCHOONER ? 1.5 : 1

        const woodNeeded = Math.max(1, Math.ceil((missingDurability / 10) * multiplier))
        const nailsNeeded = Math.max(1, Math.ceil((missingDurability / 15) * multiplier))

        // Lookup IDs dynamically when available, with fallback IDs
        const masterTable = supplyShop.readMasterTable?.() ?? {}
        const findIdByName = (targetName, fallbackId) => {
            const match = Object.values(masterTable).find(
                item => item?.name?.toLowerCase() === targetName.toLowerCase()
            )
            return match ? Number(match.id) : fallbackId
        }

        const requirements = [
            {
                id: findIdByName("Wood", 1),
                name: "Wood",
                required: woodNeeded,
                owned: Number(this.inventory[findIdByName("Wood", 1)] ?? 0),
            },
            {
                id: findIdByName("Iron Nails", 20),
                name: "Iron Nails",
                required: nailsNeeded,
                owned: Number(this.inventory[findIdByName("Iron Nails", 20)] ?? 0),
            },
        ]

        if (this.shipType === shipTypes.BRIG) {
            const clothId = findIdByName("Sail Cloth", 2)
            const clothNeeded = Math.max(1, Math.ceil(missingDurability / 20))
            requirements.push({
                id: clothId,
                name: "Sail Cloth",
                required: clothNeeded,
                owned: Number(this.inventory[clothId] ?? 0),
            })
        }

        return requirements
    },

    canRepairShip() {
        if (this.shipDurability >= this.shipMaxDurability) return false
        const costs = this.getRepairCost()
        return costs.length > 0 && costs.every(item => item.owned >= item.required)
    },

    repairShip(restoreAmount = null) {
        if (this.shipDurability >= this.shipMaxDurability) {
            return { ok: false, reason: "FULL_DURABILITY" }
        }

        const costs = this.getRepairCost()
        const missingMaterials = costs.filter(item => item.owned < item.required)
        if (missingMaterials.length > 0) {
            return { ok: false, reason: "MISSING_MATERIALS", missingMaterials }
        }

        // Deduct materials from voyage inventory
        for (const item of costs) {
            const currentQty = Number(this.inventory[item.id] ?? 0)
            this.useItem(item.id, item.required)
        }

        const amountToRestore = restoreAmount ?? (this.shipMaxDurability - this.shipDurability)
        this.shipDurability = Math.min(this.shipMaxDurability, this.shipDurability + amountToRestore)

        // Refresh display lists if the player opens Supply List afterward
        if (typeof this.openSupplyList === "function") {
            this.openSupplyList()
        }

        this.log(`Repaired ${this.shipName} to ${this.shipDurability}/${this.shipMaxDurability} durability.`)
        return { ok: true, durability: this.shipDurability }
    },
    
    getMedicineItemInfo() {
        const masterTable = supplyShop.readMasterTable?.() ?? {}
        const entry = Object.values(masterTable).find(
            item => typeof item?.name === "string" && item.name.toLowerCase() === "medicine"
        )
        const id = entry ? Number(entry.id) : 8
        const name = entry?.name ?? "Medicine"
        const unit = entry?.unit ?? "crate"
        const qty = Number(this.inventory?.[id] ?? this.inventory?.[String(id)] ?? 0)

        return { id, name, unit, qty, hasMedicine: qty > 0 }
    },


    //Note: disease field may be none existent as of writing. Resolve sooner or later
    getCrewDisease(crewMate) {
        if (!crewMate) return null
        const raw = crewMate.disease ?? crewMate.illness ?? null
        if (!raw || typeof raw !== "string") return null
        const trimmed = raw.trim()
        return trimmed.length > 0 ? trimmed : null
    },

    getMedicineEffect(crewMate) {
        if (!crewMate) {
            return {
                canTreat: false,
                reason: "NO_CREW",
                disease: null,
                severity: "NONE",
                healAmount: 0,
                cratesNeeded: 0,
            }
        }

        const health = Number(crewMate.health ?? 0)
        const disease = this.getCrewDisease(crewMate)

        if (health <= 0) {
            return {
                canTreat: false,
                reason: "CREW_DEAD",
                disease,
                severity: "NONE",
                healAmount: 0,
                cratesNeeded: 0,
            }
        }

        if (!disease && health >= 100) {
            return {
                canTreat: false,
                reason: "HEALTHY",
                disease: null,
                severity: "NONE",
                healAmount: 0,
                cratesNeeded: 0,
            }
        }

        const d = (disease ?? "").toLowerCase()

        // Base recovery & crate cost per disease / health severity
        let healAmount = 10
        let cratesNeeded = 1
        let severity = "LOW"

        if (d.includes("smallpox")) {
            severity = "SEVERE"
            healAmount = health < 30 ? 25 : 18
            cratesNeeded = health < 25 ? 2 : 1
        } else if (d.includes("yellow fever")) {
            severity = "HIGH"
            healAmount = health < 30 ? 22 : 15
            cratesNeeded = health < 20 ? 2 : 1
        } else if (d.includes("dysentery")) {
            severity = "MODERATE"
            healAmount = health < 50 ? 16 : 12
            cratesNeeded = health < 15 ? 2 : 1
        } else if (d.includes("typhus")) {
            severity = "MODERATE"
            healAmount = health < 50 ? 15 : 12
            cratesNeeded = health < 15 ? 2 : 1
        } else if (d.includes("scurvy")) {
            severity = "MILD"
            healAmount = health < 50 ? 12 : 10
            cratesNeeded = 1
        } else {
            // Fallback if crew has low health without a tagged disease
            if (health < 25) {
                severity = "HIGH"
                healAmount = 20
            } else if (health < 60) {
                severity = "MODERATE"
                healAmount = 14
            } else {
                severity = "MILD"
                healAmount = 10
            }
        }

        // Never exceed 100 HP, and keep medicine as treatment rather than full-voyage heal
        const missingToCap = Math.max(0, 100 - health)
        healAmount = Math.min(missingToCap, healAmount)

        return {
            canTreat: true,
            reason: disease ? "DISEASED" : "LOW_HEALTH",
            disease: disease ?? (health < 60 ? "Poor Condition" : "Fatigue"),
            severity,
            healAmount,
            cratesNeeded,
        }
    },

    treatCrewMate(crewId) {
        const crewMate = this.crewMates?.[crewId] ?? this.crewMates?.[String(crewId)]
        if (!crewMate) {
            return { ok: false, message: "No crewmate found." }
        }

        const med = this.getMedicineItemInfo()
        const effect = this.getMedicineEffect(crewMate)

        if (!effect.canTreat) {
            if (effect.reason === "CREW_DEAD") {
                return { ok: false, message: `${crewMate.name} has already fallen.` }
            }
            return { ok: false, message: `${crewMate.name} is already healthy.` }
        }

        if (!med.hasMedicine || med.qty < effect.cratesNeeded) {
            return {
                ok: false,
                message: `Need ${effect.cratesNeeded} ${med.unit} of ${med.name} (have ${med.qty}).`,
            }
        }

        const invKey = String(med.id) in this.inventory ? String(med.id) : med.id
        this.useItem(invKey, effect.cratesNeeded)

        if ("disease" in crewMate) crewMate.disease = null
        if ("illness" in crewMate) crewMate.illness = null

        const prevHealth = Number(crewMate.health ?? 0)
        crewMate.health = Math.min(100, prevHealth + effect.healAmount)

        if (typeof this.openSupplyList === "function") {
            this.openSupplyList()
        }

        const msg = `Cured ${effect.disease} on ${crewMate.name} (+${crewMate.health - prevHealth} HP, used ${effect.cratesNeeded} ${med.unit}).`
        return { ok: true, message: msg }
    },

    //============================================================================================================================
    // Clear Voyage State Method
    clearVoyageStates() {
        // Commission fields
        this.commissionTitle = ""
        this.type = ""
        this.difficulty = ""
        this.payout = 0
        this.risk = ""
        this.description = ""
        this.distanceToCover = 0
        this.distanceTraveled = 0
        this.stormFrequency = 0.0
        this.supplyFrequency = 0.0
        this.piracyRisk = 0.0

        // Player fields (cleared or defaulted)
        this.inventory = {}
        this.shipName = ""
        this.shipDefaultSpeed = 0
        this.shipSpeed = 0
        this.shipMaxDurability = 0
        this.shipDurability = 0
        this.crewMates = {}
        this.maxCargo = 0
        this.maxPassengers = 0
        this.currCargo = 0
        this.currPassengers = 0

        // Voyage State fields
        this.currentState = voyageStates.DOCK
        this.currentWeather = weatherStates.FAIR_WINDS
        this.supplyUse = supplyUseStates.FILLING
        this.gameSecs = 0
        this.eventTrigger = false
        this.lastDaysElapsed = 0
        this.daysElapsed = 0
        this.distanceCovered = 0
        this.notices = []
        this.outcome = null
        this.startCrew = 0
        this.startCargo = 0
        this.messageLog = ""
        this.messageBool = false

        // Voyage Display fields
        this.invDisplayList = []
        this.invDisplayNames = []
        this.invDisplayQtys = []
    },
}
//#endregion

//========================================================================================

export { voyageStates, weatherStates, supplyUseStates, voyage, resultData}