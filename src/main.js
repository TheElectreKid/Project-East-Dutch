import { gameState, gameStateHandler } from './gameState.js' 
import { audioManager } from './audio.js';
import r from 'raylib'
import { render } from './renderer.js'

const MAX = (a, b) => (a > b ? a : b);
const MIN = (a, b) => (a < b ? a : b);

function startGame(font, target, gameScreenWidth, gameScreenHeight) {
    while (!r.WindowShouldClose()) {

        const scale = Math.min(r.GetScreenWidth() / gameScreenWidth, r.GetScreenHeight() / gameScreenHeight);

        gameStateHandler(gameState)
        audioManager.updateMusic()
        audioManager.updateAmbiance()
        

        r.BeginTextureMode(target)
        r.ClearBackground(r.BLACK)
        render(gameState, font)
        r.EndTextureMode()

        r.BeginDrawing()
        r.ClearBackground(r.BLACK)
        //JEsus christ! That's long! That said, DO NOT DELETE THIS CODE.
        //IT is for rescaling, will modify at some point
        r.DrawTexturePro(
            target.texture,
            { x: 0, y: 0, width: gameScreenWidth, height: -gameScreenHeight },
            {
                x: (r.GetScreenWidth() - gameScreenWidth * scale) * 0.5,
                y: (r.GetScreenHeight() - gameScreenHeight * scale) * 0.5,
                width: gameScreenWidth * scale,
                height: gameScreenHeight * scale
            },
            { x: 0, y: 0 },
            0.0,
            r.WHITE
        )
        r.EndDrawing()








        //For fullscreen lmao, I know it looks ugly but oh well
        // let isFullscreen = false

        // if (r.IsKeyPressed(r.KEY_F11)) {
        //     if (isFullscreen) {
        //         r.SetWindowSize(1920, 1080)
        //         r.SetWindowPosition(0, 0)
        //     } else {
        //         r.SetWindowSize(960, 720)
        //         r.SetWindowPosition(100, 100)
        //     }
        // }

    }
}

export { startGame }