import fs from 'fs'
import { COMMISSIONS_FILE } from './paths.js'

//============================================================================================
//Initialize Commissions
//============================================================================================

// Put commissions here and the risk they bring
// Similar list idea as crew hiring. I'm choosing a manually written commissions instead of generated ones.
// Commissions are categorized into cargo, and passenger transport. (We add more in the future, but these two for n) 
// Commissions are also grouped into difficulties from Novice, Journeyman, Expert

//Order the difficulties are shown in. Anything in the JSON that isn't listed here goes after these, in file order.
const DIFFICULTY_ORDER = ["Novice", "Journeyman", "Expert"]

const commissionSelection = {
    commissionList: [],

    //Synchronous on purpose, like the other data modules. update() can't await.
    fillCommissionList() {
        try {
            const data = JSON.parse(fs.readFileSync(COMMISSIONS_FILE, 'utf-8'))
            if (!Array.isArray(data)) {
                console.error("Commission list is malformed!")
                this.commissionList = []
                return false
            }
            this.commissionList = data
            return true
        }
        catch (error) {
            console.error("Failed to load commissions!", error)
            this.commissionList = []
            return false
        }
    },

    //The difficulties that actually exist in the JSON, in DIFFICULTY_ORDER
    getDifficulties() {
        const found = [...new Set(this.commissionList.map(commission => commission.difficulty))]
        const rank = difficulty => {
            const index = DIFFICULTY_ORDER.indexOf(difficulty)
            return index === -1 ? DIFFICULTY_ORDER.length : index
        }
        return found.sort((a, b) => rank(a) - rank(b))
    },

    getCommissionsByDifficulty(difficulty) {
        return this.commissionList.filter(commission => commission.difficulty === difficulty)
    },
}

export { commissionSelection }