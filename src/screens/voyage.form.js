import r from 'raylib'

function draw(gameState, font) {
if (gameState.loadingScreen) {
    r.ClearBackground(r.WHITE)
        switch (gameState.loadingIndex % 4) {
            case 0: r.DrawTextEx(font, "NOW LOADING   ", { x: 300, y: 440 }, 20, 2, r.BLACK); break
            case 1: r.DrawTextEx(font, "NOW LOADING.  ", { x: 300, y: 440 }, 20, 2, r.BLACK); break
            case 2: r.DrawTextEx(font, "NOW LOADING.. ", { x: 300, y: 440 }, 20, 2, r.BLACK); break
            case 3: r.DrawTextEx(font, "NOW LOADING...", { x: 300, y: 440 }, 20, 2, r.BLACK); break
        }
}
else if (!gameState.loadingScreen) {
    r.ClearBackground(r.BLACK)
    mainFormRender(font)
}

function mainFormRender(font) {
    //This is where the game will be rendered display wise




}

}

export { draw }