import { gameState } from "./gameState.js"
import { playerCurrent } from "./player.js"
import { randomIntwithRange, randomNumwithRange, calculateMean, getPercentage} from "./utils.js"
import { supplyShop, supplyItemData} from "./supply.js"
import r from 'raylib'
import { GAME_DATA } from "./paths.js"
import fs from 'fs'

const voyageStates = Object.freeze({
    DOCK: 0,
    TRAVELING: 1,
    PIRATE_RAID: 2,
    DISEASE_EVENT: 3,
    WEATHER_EVENT: 4,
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
    SCURVY: "Scurvy",
    TYPHUS: "Typhus",
    YELLOW_FEVER: "Yellow Fever",
    DYSENTERY: "Dysentery",
    SMALLPOX: "Smallpox",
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
    currentWeather: weatherStates.FAIR_WINDS, 
    supplyUse: supplyUseStates.FILLING,
    gameSecs: 0,
    eventTrigger: false,
    lastDaysElapsed: 0,
    daysElapsed: 0,
    distanceCovered: 0,
    messageLog: "",
    messageBool: false,

    //Voyage Display fields
    invDisplayList: [],
    invDisplayNames: [],
    invDisplayQtys: [], 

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

        return 0;
    },

    updateVoyage() {
        const lastSec = Math.floor(this.gameSecs)

        //Set gameSecs as the primary tracker for time
        this.gameSecs += r.GetFrameTime()

        //Even when not moving, time must still pass. 
        //Every twenty-four seconds, a day will have passed
        if (this.gameSecs >= 24) {
            this.gameSecs = 0
            this.lastDaysElapsed = this.daysElapsed
            this.daysElapsed++
        }

        //Update distance travelled ONLY during TRAVELING state
        if (voyage.currentState === voyageStates.TRAVELING) {
            //During travel state, add the distance travelled from the ship's speed. The math is 1:1!
            if (Math.floor(this.gameSecs) > lastSec) {
                this.distanceTraveled = this.distanceTraveled + this.shipSpeed
            }
            //If a day has passed during the travel state, set eventTrigger to true
            if (this.daysElapsed > this.lastDaysElapsed) { 
                this.eventTrigger = true
            }
        }

        //Normal Events when a day elapses
        if (this.daysElapsed > this.lastDaysElapsed) { 
            //Days heal crewmates slowly
            this.healCrewMates()
        }


        //Event Triggers ===============================================================================
            //Event triggers are simple flags the picks between the four random possible events
            //these triggers don't gurantee that these events actually happen. This set of instructions
            //are simply for event picking as only one can event can only happen at a given moment.
            //The actual event roll happens at the method in the next few lines of code.
        //==============================================================================================
        if (this.eventTrigger) {
            //Events Picker
            //Picks what event "could" happen
            const eventIdx = randomIntwithRange(0, 3)
            switch (eventIdx) {
                case 0:
                    //SAFE! NOTHING HAPPENS
                    {
                    this.eventTrigger = false
                    return
                    }
                case 1: 
                    //PIRATE RAID, Roll RNG
                    {
                    this.eventRoll(1)
                    this.eventTrigger = false
                    return
                    }
                case 2:
                    //DISEASE EVENT, Roll RNG
                    {
                    this.eventRoll(2)
                    this.eventTrigger = false
                    return
                    }
                case 3:
                    //WEATHER EVENT, Roll RNG
                    {
                    this.eventRoll(3)
                    this.eventTrigger = false
                    return
                    }
            }   
        }
    },

    //=========================================================================================================================
    log(text) {
        console.log(text)
        voyage.messageLog = text
        voyage.messageBool = true
        // I need a better log, something with a buffer where every message is store temporarily and it must be cleared out 
        // by the player one by one until the buffer is cleared
        // or we could just do a chat thing and render the console.log itself so that every change during gameplay is immediate, making 
        // voyage.log obsolete
    },
    //==========================================================================================================================

    //Event Roll ===============================================================================================================
        //The event roll method is the final method before running the event itself. It calculates various factors
        //based on the selected random event that can happen.
    //==========================================================================================================================
    eventRoll(eventID) {
        //Map the event ID cleanly using an object lookup
        const eventFactors = {
            1: this.piracyRisk,
            2: this.getDiseaseRiskFactor(), //Get the health factor by calculating the average health
            3: this.stormFrequency
        };
        const eventFactor = eventFactors[eventID] ?? 0;
        const durabilityFactor = (this.shipMaxDurability - this.shipDurability) / this.shipMaxDurability;
        const speedFactor = this.shipSpeed || 1; // Safeguard against division by zero!
        const x = eventFactor + durabilityFactor / speedFactor;
        const eventChance = x / speedFactor;
        const triggerCheck = randomNumwithRange(0.0, 1.00);

        if (eventChance > triggerCheck) {
            //Trigger the event using the updateEvent method
            this.updateEvent(eventID)
        }
    },

    //==========================================================================================================================
    //updateEvent() is a helper method that picks which update method should run, since each event is unique in its functionality
    //they are written as functions outside the voyage object-literal. It scales better rather than bloat an entire method dedicated
    //to differing blocks of code.
    //==========================================================================================================================
    updateEvent(eventID) {
        //rest of the logic... tied to updateEvent only
        switch (eventID) {
            case 1: 
                voyage.currentState = voyageStates.PIRATE_RAID
                return pirateUpdate()
            case 2: 
                voyage.currentState = voyageStates.DISEASE_EVENT
                return diseaseUpdate()
            case 3:
                voyage.currentState = voyageStates.WEATHER_EVENT
                return weatherUpdate()
        }
    },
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

    healCrewMates() {
    //Heals all crewMates based on supply use state
        switch (this.supplyUse) {
            case supplyUseStates.BARELY: {
                Object.values(this.crewMates).forEach(crew => {
                crew.health = Math.min(100, crew.health + 1);
                });
            }
            case supplyUseStates.MEAGER: {
                Object.values(this.crewMates).forEach(crew => {
                crew.health = Math.min(100, crew.health + 2);
                });
            }
            case supplyUseStates.FILLING: {
                Object.values(this.crewMates).forEach(crew => {
                crew.health = Math.min(100, crew.health + 3);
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
            this.log("Hull is already at full durability!")
            return { ok: false, reason: "FULL_DURABILITY" }
        }

        const costs = this.getRepairCost()
        const missingMaterials = costs.filter(item => item.owned < item.required)
        if (missingMaterials.length > 0) {
            this.log("Not enough repair materials!")
            return { ok: false, reason: "MISSING_MATERIALS", missingMaterials }
        }

        // Deduct materials from voyage inventory
        for (const item of costs) {
            const currentQty = Number(this.inventory[item.id] ?? 0)
            this.inventory[item.id] = Math.max(0, currentQty - item.required)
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
            this.log(`Not enough ${med.name} to treat ${crewMate.name}.`)
            return {
                ok: false,
                message: `Need ${effect.cratesNeeded} ${med.unit} of ${med.name} (have ${med.qty}).`,
            }
        }

        const invKey = String(med.id) in this.inventory ? String(med.id) : med.id
        this.inventory[invKey] = Math.max(0, Number(this.inventory[invKey] ?? 0) - effect.cratesNeeded)

        if ("disease" in crewMate) crewMate.disease = null
        if ("illness" in crewMate) crewMate.illness = null

        const prevHealth = Number(crewMate.health ?? 0)
        crewMate.health = Math.min(100, prevHealth + effect.healAmount)

        if (typeof this.openSupplyList === "function") {
            this.openSupplyList()
        }

        const msg = `Cured ${effect.disease} on ${crewMate.name} (+${crewMate.health - prevHealth} HP, used ${effect.cratesNeeded} ${med.unit}).`
        this.log(msg)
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
        this.messageLog = ""
        this.messageBool = false

        // Voyage Display fields
        this.invDisplayList = []
        this.invDisplayNames = []
        this.invDisplayQtys = []
    },
}
//#endregion

//Event logic goes here!! ==============================================================
//This section holds all the event logic
//#region EVENT LOGIC

function pirateUpdate() {
    if (voyage.currentState === voyageStates.PIRATE_RAID) {
        //Run the event and loop it
        console.log("A Jolly Roger is upon us!")
    }
}

//========================================================================================
// The weather update unlike other weather events isn't a continous function, its effects are only
// applied once, but the 
//========================================================================================
function weatherUpdate() {
    //Change weather
    changeWeather()

    switch (voyage.currentWeather) {
        case weatherStates.FAIR_WINDS:
            voyage.shipSpeed = voyage.shipDefaultSpeed
        case weatherStates.CALM_DOLDRUMS: {
            voyage.shipSpeed = voyage.shipDefaultSpeed
            const debuff = voyage.shipSpeed - 0.5
            voyage.shipSpeed = debuff
            voyage.log("Weather Update: The skies are clear! Cap'n!")
            return }
        case weatherStates.TROPICAL_TORRENT: {
            voyage.shipSpeed = voyage.shipDefaultSpeed
            const buff = voyage.shipSpeed + 0.2
            voyage.shipSpeed = buff
            voyage.log("Weather Update: Sudden downpour, the winds are shaking us!")
            return }
        case weatherStates.GALE_FORCE_WINDS: {
            voyage.shipSpeed = voyage.shipDefaultSpeed
            const buff = voyage.shipSpeed + 0.3
            voyage.shipSpeed = buff
            const debuffRoll = randomIntwithRange(0, 100)
            if (roll > 75 && roll <= 100) {
                const debuff = voyage.shipDurability - 5
                voyage.shipDurability = debuff
            }          
            return }
        case weatherStates.ROUGH_SWELLS: {
            voyage.shipSpeed = voyage.shipDefaultSpeed
            const buff = voyage.shipSpeed + 0.5
            voyage.shipSpeed = buff
            const debuffRoll = randomIntwithRange(0, 100)
            if (debuffRoll > 80 && debuffRoll <= 100) {
                const debuffPower = randomIntwithRange(10, 15)
                const debuff = voyage.shipDurability - debuffPower
                voyage.shipDurability = debuff
            }
            return }
        case weatherStates.SALINE_FOG: {
            voyage.shipSpeed = voyage.shipDefaultSpeed
            const debuffRoll = randomIntwithRange(0, 100)
            if (roll > 50 && roll <= 100) {
                const debuff = voyage.shipDurability - 5
                voyage.shipDurability = debuff
            }       
            return }
        case weatherStates.TEMPEST: {
            voyage.shipSpeed = voyage.shipDefaultSpeed
            const buff = voyage.shipSpeed + 0.8
            voyage.shipSpeed = buff
            voyage.log("Weather Update: A monstrous tempest bears down on us!")

            if (voyage.shipDurability < 40) {
                //Damage random crew mate with 20 dmg
                const crewIds = Object.keys(voyage.crewMates)
                if (crewIds.length > 0) {
                    const randomIndex = randomIntwithRange(0, crewIds.length - 1)
                    const crewId = crewIds[randomIndex]
                    voyage.dmgCrewMate(crewId, 20)
                }

                //Lose 30% of current water reserves
                const waterId = supplyShop.lookupItemID['water']
                const currentWater = voyage.inventory[waterId] ?? 0
                voyage.inventory[waterId] = Math.floor(currentWater * 0.7)
            }

            return }    
            
    }

}

//========================================================================================
// Change the numbers to balance this mechanic, the AND statements partitions the rolls between 0-100
// to determine the chances of certain weather events based on the risk level. 
// Risk levels do not necessarily make other weather events less likely, it simply adds more and you
// should adjust the rolls accordingly.
//========================================================================================
function changeWeather() {
    if (voyage.currentState === voyageStates.WEATHER_EVENT) {
        const roll = randomIntwithRange(0, 100)

        // ==============================================================
        if (voyage.risk === 0) {
            if (roll <= 50) {
                voyage.currentWeather = weatherStates.FAIR_WINDS
                return
            }
            if (roll > 50 && roll <= 80) {
                voyage.currentWeather = weatherStates.CALM_DOLDRUMS
                return
            }
            if (roll > 80 && roll <= 100) {
                voyage.currentWeather = weatherStates.TROPICAL_TORRENT
                return
            }
        }
    
        // ==============================================================
        if (voyage.risk === 1) {
            if (roll <= 20) {
                voyage.currentWeather = weatherStates.FAIR_WINDS
                return 
            }
            if (roll > 20 && roll <= 50) {
                voyage.currentWeather = weatherStates.CALM_DOLDRUMS
                return
            }
            if (roll > 50 && roll <= 75) {
                voyage.currentWeather = weatherStates.TROPICAL_TORRENT
                return
            }
            if (roll > 75 && roll <= 88) {
                voyage.currentWeather = weatherStates.GALE_FORCE_WINDS
                return
            }
            if (roll > 88 && roll <= 100) {
                voyage.currentWeather = weatherStates.ROUGH_SWELLS
                return
            }
        }

        // ==============================================================
        if (voyage.risk >= 2) {
            if (roll <= 10) {
                voyage.currentWeather = weatherStates.FAIR_WINDS
                return
            }
            if (roll > 10 && roll <= 25) {
                voyage.currentWeather = weatherStates.CALM_DOLDRUMS
                return
            }
            if (roll > 25 && roll <= 45) {
                voyage.currentWeather = weatherStates.TROPICAL_TORRENT
                return
            }
            if (roll > 45 && roll <= 65) {
                voyage.currentWeather = weatherStates.GALE_FORCE_WINDS
                return
            }
            if (roll > 65 && roll <= 80) {
                voyage.currentWeather = weatherStates.ROUGH_SWELLS
                return
            }
            if (roll > 80 && roll <= 90) {
                voyage.currentWeather = weatherStates.SALINE_FOG
                return
            }
            if (roll > 90 && roll <= 100) {
                voyage.currentWeather = weatherStates.TEMPEST
                return
            }
        }
        // ==============================================================
    }
}

//========================================================================================

function diseaseUpdate() {
    if (voyage.currentState === voyageStates.DISEASE_EVENT) {
        //Run the event and loop it
        console.log("Disease Event is running")
    }
}

//========================================================================================

export { voyageStates, weatherStates, supplyUseStates, voyage }