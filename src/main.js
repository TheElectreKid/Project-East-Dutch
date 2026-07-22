import { gameState, gameStateHandler } from './gameState.js' 
import r from 'raylib'
import { render } from './renderer.js'

function startGame(font) {
    while (!r.WindowShouldClose()) {
        gameStateHandler(gameState)
        r.BeginDrawing()
        r.ClearBackground(r.BLACK)
        render(gameState, font)
        r.EndDrawing()
    }
}

export { startGame }