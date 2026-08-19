import fs from 'fs'
import { SAVE_DIR, getSavePath } from './paths.js'

//============================================================================================
//Initialize Player
//============================================================================================
const playerNew = {
    newPlayerSave(saveSlot) {
        try {
            const newPlayerTemplate = JSON.stringify(
            {
                name: "",
                money: 10000,
                inventory: {},
                ship: "",
                food: 0,
                water: 0,
                rope: 0,
                wood: 0,
                canvas: 0,
                deckhands: [],
                //lastModified: ""
            }
        )
            fs.mkdirSync(SAVE_DIR, { recursive: true })
            fs.writeFileSync(getSavePath(saveSlot), newPlayerTemplate, 'utf-8')
        }
        catch (error) {
            console.error("Failed to SAVE!", error)
        }
    }
}

const playerCurrent = {
    loadedPlayerData: null,

    checkSaveExists(saveSlot) {
        try {
            fs.accessSync(getSavePath(saveSlot))
            return true
        }
        catch {
            return false
        }
    },

    readPlayerSave(saveSlot) {
        try {
            const receivedSave = fs.readFileSync(getSavePath(saveSlot), 'utf-8')
            this.loadedPlayerData = JSON.parse(receivedSave)
            return { status: "ok" }
        }
        catch (error) {
            const saveExists = this.checkSaveExists(saveSlot)
            if (saveExists) {
                console.error("Save file is corrupted", error)
                return { status: "corrupted" }
            }
            else {
                return { status: "empty" }
            }
        }
    },

    writePlayerSave(saveSlot) {
        if (this.loadedPlayerData === null) {
            return "No player data loaded in!"
        }
        try {
            const saveDataToSave = JSON.stringify(this.loadedPlayerData)
            fs.mkdirSync(SAVE_DIR, { recursive: true })
            fs.writeFileSync(getSavePath(saveSlot), saveDataToSave, 'utf-8')
        }
        catch (error) {
            console.error("Failed to save data!", error)
        }
    },

    deletePlayerSave(saveSlot) {
        // if (this.loadedPlayerData === null) {
        //     return "No player data loaded in!"
        // }
        try {
            fs.unlinkSync(getSavePath(saveSlot))
        }
        catch (error) {
            console.error("Unable to delete save data!", error)
        }
    }
}

export { playerNew, playerCurrent }