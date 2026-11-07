import r from 'raylib'

const inputHandler = {
    textBuffer: "",

    isConfirm() { return r.IsKeyPressed(r.KEY_ENTER) },
    isBack()    { return r.IsKeyPressed(r.KEY_ESCAPE) },
    isUp()      { return r.IsKeyPressed(r.KEY_UP) },
    isDown()    { return r.IsKeyPressed(r.KEY_DOWN) },
    isLeft()  { return r.IsKeyPressed(r.KEY_LEFT) },
    isRight() { return r.IsKeyPressed(r.KEY_RIGHT) },
    isBackspace() {return r.IsKeyPressed(r.KEY_BACKSPACE)},
    isDelete() {return r.IsKeyPressed(r.KEY_DELETE)},
    isTab() {return r.IsKeyPressed(r.KEY_TAB)},
    isF2() {return r.IsKeyPressed(r.KEY_F2)},
    getWrittenChar() {
        
        const keyBeingPressed = r.GetCharPressed()
        if (keyBeingPressed > 0) {
            this.textBuffer += String.fromCharCode(keyBeingPressed)
        }
        
        // if (r.IsKeyPressed(r.KEY_BACKSPACE) === true) {
        //     let textEdit = this.textBuffer
        //     textEdit.slice(-1, 0)
        // }
    },
    clearTextBuffer() {
        this.textBuffer = ""
    },

}


export { inputHandler }