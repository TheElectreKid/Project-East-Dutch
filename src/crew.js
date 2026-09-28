import fs from 'fs'
import { CREWNAME_FILE } from './paths.js'
import { playerCurrent } from './player.js'
import { randomIntwithRange } from './utils.js'

//============================================================================================
//Crew Hiring
//============================================================================================
// Data flow, same idea as ships.js:
//   crewnamelist.json  ->  names only
//   generateHiringPool ->  random candidates { id, name, wage, health, morale }
//   hiringPool         ->  lives in the SAVE (playerCurrent.loadedPlayerData.hiringPool), so
//                          quitting and reloading can't be used to reroll the tavern
//   deckhands          ->  hired crew, an object keyed by id, exactly like `ships`
//
// The pool is limited (HIRING_POOL_SIZE) and only refreshes when refreshHiringPool() is called.
// Call that when a journey finishes, then write the save.
//
// Wage is stored here, but nothing charges it yet. That belongs to the voyage loop.
//============================================================================================

const HIRING_POOL_SIZE = 8

//"Reasonable ranges", nothing like 10 Health and 100 Morale
const CREW_STAT_RANGES = Object.freeze({
    wage:   { min: 3,  max: 8 },
    health: { min: 70, max: 100 },
    morale: { min: 60, max: 100 },
})

const HIRE_RESULT = Object.freeze({
    OK: 0,
    NO_SAVE: -1,
    NOT_IN_POOL: -2,
    NO_SHIP: -3,
    CREW_FULL: -4,
})

function saveData() {
    return playerCurrent.loadedPlayerData
}

function rollStat(range) {
    return randomIntwithRange(range.min, range.max)
}

const crewHiring = {
    crewNames: [],

    //Synchronous on purpose. update() can't await, and the old async version was never awaited,
    //so crewNames was still empty when the first list got generated.
    receiveCrewNames() {
        if (this.crewNames.length > 0) return true
        try {
            const names = JSON.parse(fs.readFileSync(CREWNAME_FILE, 'utf-8'))
            if (!Array.isArray(names) || names.length === 0) {
                console.error("Crewname list is empty or malformed!")
                return false
            }
            this.crewNames = names
            return true
        }
        catch (error) {
            console.error("Crewname list could not be found!", error)
            return false
        }
    },

    //Ids only ever grow, so a hired crewmate can never share an id with a candidate.
    nextCrewId() {
        const data = saveData()
        const ids = [
            ...Object.keys(data.deckhands ?? {}).map(Number),
            ...(data.hiringPool ?? []).map(candidate => candidate.id),
        ]
        return ids.length > 0 ? Math.max(...ids) + 1 : 1
    },

    generateHiringPool(size = HIRING_POOL_SIZE) {
        if (!this.receiveCrewNames()) return []

        const names = [...this.crewNames]
        const count = Math.min(size, names.length)
        const startId = this.nextCrewId()

        //Partial shuffle, so no two candidates in the same pool share a name
        for (let i = 0; i < count; i++) {
            const j = randomIntwithRange(i, names.length - 1)
            ;[names[i], names[j]] = [names[j], names[i]]
        }

        return names.slice(0, count).map((name, i) => ({
            id: startId + i,
            name,
            wage: rollStat(CREW_STAT_RANGES.wage),
            health: rollStat(CREW_STAT_RANGES.health),
            morale: rollStat(CREW_STAT_RANGES.morale),
        }))
    },

    //Fills the pool if the save has none (new save, or a save from before this existed).
    //An EMPTY pool is not "no pool": if you hired everyone, the tavern stays empty until the next journey.
    //Returns true if it generated one, so the caller knows to write the save.
    ensureHiringPool() {
        const data = saveData()
        if (!data || Array.isArray(data.hiringPool)) return false

        const pool = this.generateHiringPool()
        if (pool.length === 0) return false //names failed to load, try again next visit

        data.hiringPool = pool
        return true
    },

    //Call when a journey finishes, then writePlayerSave.
    refreshHiringPool() {
        const data = saveData()
        if (!data) return false

        const pool = this.generateHiringPool()
        if (pool.length === 0) return false

        data.hiringPool = pool
        return true
    },

    getCrewCount() {
        const data = saveData()
        return Object.keys(data?.deckhands ?? {}).length
    },

    //Crew room is the biggest crewSlots among the ships the player owns.
    getCrewCapacity() {
        const data = saveData()
        return Object.values(data?.ships ?? {})
            .reduce((most, ship) => Math.max(most, ship.crewSlots ?? 0), 0)
    },

    hireCrew(candidateId) {
        const data = saveData()
        if (!data) return HIRE_RESULT.NO_SAVE

        const poolIndex = (data.hiringPool ?? []).findIndex(candidate => candidate.id === candidateId)
        if (poolIndex === -1) return HIRE_RESULT.NOT_IN_POOL

        const capacity = this.getCrewCapacity()
        if (capacity === 0) return HIRE_RESULT.NO_SHIP
        if (this.getCrewCount() >= capacity) return HIRE_RESULT.CREW_FULL

        const [candidate] = data.hiringPool.splice(poolIndex, 1)
        data.deckhands ??= {}
        data.deckhands[candidate.id] = { ...candidate }

        return HIRE_RESULT.OK
    },
}

export { crewHiring, HIRE_RESULT, HIRING_POOL_SIZE }