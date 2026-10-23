import { gameState } from "./gameState.js"
import { playerCurrent } from "./player.js"
import { randomIntwithRange, randomNumwithRange } from "./utils.js"
import r from 'raylib'

const voyageStates = Object.freeze({
    TRAVELING: 0,
    DOCK: 1,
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

const voyage = {
    //Commission fields
    commissionTitle: "",
    type: "",
    difficulty: "",
    payout: 0,
    risk: "",
    description: "",
    distanceToCover: 0, //Mutable must be in numbers though
    stormFrequency: 0.0,
    supplyFrequency: 0.0,
    piracyRisk: 0.0,

    //Player fields
    inventory: {},
    shipName: "",
    shipDefaultSpeed: 0,
    shipSpeed: 0,
    shipMaxDurability: 0,
    shipDurability: 0,
    crewMates: {},
    speedInDistanceUnits: 0,
    maxCargo: 0, 
    maxPassengers: 0,
    currCargo: 0,
    currPassengers: 0,

    //Voyage State fields
    currentState: voyageStates.TRAVELING,
    currentWeather: weatherStates.FAIR_WINDS, 
    gameSecs: 0,
    eventTrigger: false,
    daysElapsed: 0,
    distanceCovered: 0,
    messageLog: "",
    messageBool: false,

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
        if (!playerCurrent?.loadedPlayerData || !playerCurrent?.currentShip) {
            console.error("Initialization aborted: Player data or current ship information is missing.");
            return false;
        }

        // --- Voyage Initialization ---
        this.commissionTitle = gameState.activeCommission.title
        this.type = gameState.activeCommission.type
        this.difficulty = gameState.activeCommission.difficulty
        this.payout = gameState.activeCommission.payout

        switch (gameState.activeCommission.risk) {
            case "low":
                return this.risk = 0
            case "medium":
                return this.risk = 1
            case "high":
                return this.risk = 2
            case "very high":
                return this.risk = 3
            default:
                return this.risk = 0
        }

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
        this.shipName = playerCurrent.currentShip.name
        this.shipDefaultSpeed = playerCurrent.currentShip.speed
        this.shipSpeed = this.shipDefaultSpeed
        this.shipMaxDurability = playerCurrent.currentShip.durability
        this.shipDurability = this.shipMaxDurability
        this.maxCargo = playerCurrent.currentShip.cargo
        this.maxPassengers = playerCurrent.currentShip.passengers

        return 0;
    },

    updateVoyage() {
        if (this.currentState !== voyageStates.TRAVELING) {
            // Dispatch to whichever event's update is active, and stop here
            return
        }

        //Set gameSecs as the primary tracker for time
        this.gameSecs += r.GetFrameTime()

        //Every four seconds, a day will have passed
        if (this.gameSecs >= 24) {
            this.gameSecs = 0
            this.lastDaysElapsed = this.daysElapsed
            this.daysElapsed++
            this.eventTrigger = true
        }

        if (this.eventTrigger) {
            //Events Picker
            //Picks what event "could" happen
            const eventIdx = randomIntwithRange(0, 3)
            switch (eventIdx) {
                case 0:
                    //SAFE! NOTHING HAPPENS
                    this.eventTrigger = false
                    return
                case 1: 
                    //PIRATE RAID, Roll RNG
                    this.eventRoll(1)
                    this.eventTrigger = false
                    return
                case 2:
                    //DISEASE EVENT, Roll RNG
                    this.eventRoll(2)
                    this.eventTrigger = false
                    return
                case 3:
                    //WEATHER EVENT, Roll RNG
                    this.eventRoll(3)
                    this.eventTrigger = false
                    return
            }   
        }
    },

    log(text) {
        console.log(text)
        voyage.messageLog = text
        voyage.messageBool = true
        // I need a better log, something with a buffer where every message is store temporarily and it must be cleared out 
        // by the player one by one until the buffer is cleared
        // or we could just do a chat thing and render the console.log itself so that every change during gameplay is immediate, making 
        // voyage.log obsolete
    },
    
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

    getDiseaseRiskFactor() {
        const meanHealth = this.getMeanHealth()
        const sicknessRatio = 1 - (meanHealth / 100)
        return Math.pow(sicknessRatio, 2)
    },  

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
}

//<Event logic goes here!!>==============================================================

function pirateUpdate() {
    if (voyage.currentState === voyageStates.PIRATE_RAID) {
        //Run the event and loop it
        console.log("Pirate Event is running!")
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
                const waterId = 1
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

export { voyageStates, voyage }