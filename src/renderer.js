import { draw as drawTitleScreen } from './screens/titleScreen.form.js'
import { draw as drawSaveSelect } from './screens/saveSelect.form.js'
import { draw as drawPreparation } from './screens/preperation.form.js'
import { draw as drawVoyage } from './screens/voyage.form.js'
import { draw as drawSupplyShop} from './screens/shop.form.js'
import { draw as drawShipBuilder} from './screens/shipBuilder.form.js'
import { draw as drawTavern} from './screens/tavern.form.js'
import { draw as drawCommissionSelect } from './screens/commission.form.js'
import { draw as drawDeparture } from './screens/departure.form.js'
import { draw as drawResult } from './screens/results.form.js'
import { draw as drawGameOver } from './screens/gameover.form.js'
//Not really the correct name for this file, but too late for that lmao

function render(gameState, font) {
    switch (gameState.current) {
        case "TITLE_SCREEN":
            drawTitleScreen(gameState, font)
            break
        case "SAVE_SELECT":
            drawSaveSelect(gameState, font)
            break
        case "PREPARATION":
            drawPreparation(gameState, font)
            break
        case "VOYAGE":
            drawVoyage(gameState, font)
            break
        case "SUPPLY_SHOP":
            drawSupplyShop(gameState, font)
            break
        case "SHIP_BUILDER":
            drawShipBuilder(gameState, font)
            break
        case "TAVERN":
            drawTavern(gameState, font)
            break
        case "COMMISSION_SELECT":
            drawCommissionSelect(gameState, font)
            break
        case "DEPARTURE":
            drawDeparture(gameState, font)
            break
        case "RESULT":
            drawResult(gameState, font)
            break
        case "GAME_OVER":
            drawGameOver(gameState, font)
            break

    }
}

export { render }