import r from 'raylib'
import { audioManager } from './audio.js'
import { inputHandler } from './input/inputHandler.js'
import { text } from 'express'

const _prompt = {
    active: false,
    message: null,
    selectedIndex: 0,
    justOpened: false
}

const _popUp = {
    active: false,
    message: null,
    justOpened: false,
}

const guiComponents = {
    screenWidth: 640,
    screenHeight: 480,

    init(screenWidth, screenHeight) {
        this.screenWidth = screenWidth
        this.screenHeight = screenHeight
    },
    /**
     * Draws a bordered panel rectangle on screen.
     * @param {number} x - X position (top-left corner, unless flush is set)
     * @param {number} y - Y position (top-left corner, unless flush is set)
     * @param {number} width - Width of the panel
     * @param {number} height - Height of the panel
     * @param {object} [options={}]
     * @param {string} [options.flush="none"] - Alignment: "none" | "left" | "right" | "center"
     * @param {boolean} [options.borderEnabled=true] - Whether to draw the inner fill rectangle
     * @param {number} [options.borderThickness=3] - Thickness of the border in pixels
     * @param {object} [options.borderColor=r.WHITE] - Raylib color for the border
     * @param {object} [options.fillColor=r.DARKBLUE] - Raylib color for the inner fill
     * @param {number} [options.opacity=1.0] - Transparency of the fill from 0.0 (clear) to 1.0 (solid)
     */
    drawPanel(x, y, width, height, options = {}) {
        const {
            flush = "none",
            borderEnabled = true,
            borderThickness = 3,
            borderColor = r.WHITE,
            fillColor = r.DARKBLUE,
            opacity = 1.0,
        } = options

        let drawX = x
        let drawY = y

        if (flush === "center") {
            drawX = (this.screenWidth - width) / 2
            drawY = (this.screenHeight - height) / 2
        } else if (flush === "left") {
            drawX = 0
        } else if (flush === "right") {
            drawX = this.screenWidth - width
        }

        const finalFillColor = r.ColorAlpha(fillColor, opacity)

        // 1. Draw the transparent inner fill FIRST (no white underneath it anymore!)
        if (borderEnabled) {
            r.DrawRectangle(
                drawX + borderThickness,
                drawY + borderThickness,
                width - borderThickness * 2,
                height - borderThickness * 2,
                finalFillColor
            )
            // 2. Draw a hollow border outline around it using lines
            // This keeps the center completely hollow so the background peek through!
            r.DrawRectangleLinesEx(
                { x: drawX, y: drawY, width: width, height: height },
                borderThickness,
                borderColor
            )
        }
        else {
            r.DrawRectangle(drawX, drawY, width, height, finalFillColor)
        }

 
    },
    /**
     * Draws a vertical menu list with a selector arrow.
     * @param {string[]} items - Array of menu item labels
     * @param {number} selectedIndex - Index of the currently selected item
     * @param {number} x - X position of the selector column
     * @param {number} y - Y position of the first item
     * @param {number} lineHeight - Vertical spacing between items in pixels
     * @param {object} font - Raylib font object
     * @param {object} [options={}]
     * @param {number} [options.fontSize=12] - Font size in pixels
     * @param {number} [options.spacing=2] - Letter spacing
     * @param {object} [options.textColor=r.WHITE] - Color for unselected items
     * @param {object} [options.selectedColor=r.YELLOW] - Color for the selected item and selector
     * @param {string} [options.selector=">"] - Selector character(s)
     */
    drawMenuList(items, selectedIndex, x, y, lineHeight, font, options = {}) {
        const {
            fontSize = 12,
            spacing = 2,
            textColor = r.WHITE,
            selectedColor = r.YELLOW,
            selector = ">"
        } = options

        const selectorWidth = r.MeasureTextEx(font, selector, fontSize, spacing).x + 8

        items.forEach((item, i) => {
            const itemY = y + i * lineHeight
            const color = i === selectedIndex ? selectedColor : textColor

            if (i === selectedIndex) {
                r.DrawTextEx(font, selector, { x: x, y: itemY }, fontSize, spacing, selectedColor)
            }

            r.DrawTextEx(font, item, { x: x + selectorWidth, y: itemY }, fontSize, spacing, color)
        })
    },

    /**
     * Draws a panel with text inside it.
     * @param {string} text - Text to display inside the box
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} width - Width of the box
     * @param {number} height - Height of the box
     * @param {object} font - Raylib font object
     * @param {object} [options={}]
     * @param {number} [options.fontSize=12] - Font size in pixels
     * @param {number} [options.spacing=2] - Letter spacing
     * @param {object} [options.textColor=r.WHITE] - Text color
     * @param {number} [options.padding=10] - Inner padding in pixels
     */
    drawDialogueBox(text, x, y, width, height, font, options = {}) {
        const {
            fontSize = 12,
            spacing = 2,
            textColor = r.WHITE,
            padding = 10,
        } = options

        this.drawPanel(x, y, width, height, options)
        r.DrawTextEx(font, text, { x: x + padding, y: y + padding }, fontSize, spacing, textColor)
    },

/**
 * Draws a text input field displaying the current textBuffer from inputHandler.
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} width - Width of the text box
 * @param {object} font - Raylib font object
 * @param {object} [options={}]
 * @param {number} [options.fontSize=12] - Font size in pixels
 * @param {number} [options.spacing=2] - Letter spacing
 * @param {object} [options.textColor=r.WHITE] - Text color
 * @param {number} [options.borderThickness=3] - Border thickness in pixels
 * @param {string|null} [options.label=null] - Optional label drawn above the box
 * @param {boolean} [options.showCursor=false] - Whether to show the blinking cursor
 */
    drawTextInputBox(x, y, width, font, options = {}) {
        const {
            fontSize = 12,
            spacing = 2,
            textColor = r.WHITE,
            borderThickness = 3,
            label = null,
            showCursor = false,
        } = options

        const height = fontSize + 20
        const displayText = showCursor
            ? inputHandler.textBuffer + "_"
            : inputHandler.textBuffer

        if (label) {
            r.DrawTextEx(font, label, { x, y: y - fontSize - 6 }, fontSize, spacing, textColor)
        }

        this.drawPanel(x, y, width, height, { borderThickness })
        r.DrawTextEx(font, displayText, { x: x + 8, y: y + 8 }, fontSize, spacing, textColor)
    },

    /**
     * Opens a centered YES/NO prompt with the given message.
     * @param {string} message - Message to display in the prompt
     */
    showPrompt(message) {
        _prompt.active = true
        _prompt.message = message
        _prompt.selectedIndex = 0
        _prompt.justOpened = true
    },

    /**
     * Closes and resets the active prompt.
     */
    closePrompt() {
        _prompt.active = false
        _prompt.message = null
        _prompt.selectedIndex = 0
    },

    /**
     * Returns whether a prompt is currently active.
     * @returns {boolean}
     */
    isPromptActive() {
        return _prompt.active
    },

    /**
     * Handles input for the active prompt.
     * Call once per frame while a prompt is active.
     * @returns {"yes"|"no"|null} - Returns "yes" or "no" when confirmed, null otherwise
     */
    updatePrompt() {
        if (_prompt.justOpened) {
            _prompt.justOpened = false
            return null
        }
        if (inputHandler.isLeft()) {
            audioManager.playSelectSound()
            _prompt.selectedIndex = 0
        }
        if (inputHandler.isRight()) {
            audioManager.playSelectSound()
            _prompt.selectedIndex = 1
        }
        if (inputHandler.isConfirm()) {
            return _prompt.selectedIndex === 0 ? "yes" : "no"
        }
        return null
    },

    /**
     * Draws the currently active prompt on screen.
     * Must call showPrompt() first. Centered on screen.
     * @param {object} font - Raylib font object
     * @param {object} [options={}]
     * @param {number} [options.fontSize=14] - Font size in pixels
     * @param {number} [options.spacing=2] - Letter spacing
     * @param {object} [options.textColor=r.WHITE] - Text color
     * @param {number} [options.borderThickness=3] - Border thickness in pixels
     * @param {string} [options.selector=">"] - Selector character(s)
     * @param {object} [options.selectedColor=r.YELLOW] - Color for the selected option
     */
    drawPrompt(font, options = {}) {
        const {
            fontSize = 13,
            spacing = 2,
            textColor = r.WHITE,
            borderThickness = 3,
            selector = ">",
            selectedColor = r.YELLOW,
        } = options

        const width = 500
        const height = 110
        const x = (this.screenWidth - width) / 2
        const y = (this.screenHeight - height) / 2

        this.drawPanel(x, y, width, height, { borderThickness })

        const msgWidth = r.MeasureTextEx(font, _prompt.message, fontSize, spacing).x
        const msgX = x + (width - msgWidth) / 2
        r.DrawTextEx(font, _prompt.message, { x: msgX, y: y + 18 }, fontSize, spacing, textColor)

        const yesText = "YES"
        const noText = "NO"
        const yesWidth = r.MeasureTextEx(font, yesText, fontSize, spacing).x
        const noWidth = r.MeasureTextEx(font, noText, fontSize, spacing).x
        const selectorWidth = r.MeasureTextEx(font, selector, fontSize, spacing).x
        const gap = 60
        const groupWidth = selectorWidth + 8 + yesWidth + gap + selectorWidth + 8 + noWidth
        const groupX = x + (width - groupWidth) / 2
        const optionY = y + 68

        const yesX = groupX + selectorWidth + 8
        const noX = yesX + yesWidth + gap + selectorWidth + 8

        if (_prompt.selectedIndex === 0) {
            r.DrawTextEx(font, selector, { x: groupX, y: optionY }, fontSize, spacing, selectedColor)
        } else {
            r.DrawTextEx(font, selector, { x: yesX + yesWidth + gap, y: optionY }, fontSize, spacing, selectedColor)
        }

        r.DrawTextEx(font, yesText, { x: yesX, y: optionY }, fontSize, spacing, _prompt.selectedIndex === 0 ? selectedColor : textColor)
        r.DrawTextEx(font, noText, { x: noX, y: optionY }, fontSize, spacing, _prompt.selectedIndex === 1 ? selectedColor : textColor)
    },
    /**
     * Draws the currently active prompt on screen.
     * Must call showPrompt() first. Centered on screen.
     * @param {object} font - Raylib font object
     * @param {number} width - Width of the prompt in pixels
     * @param {number} height - Height of the prompt in pixels
     * @param {object} [position={}] - Position of the prompt 
     * @param {number} [position.x] - x-axis of the prompt's position
     * @param {number} [position.y] - y-axis of the prompt's position
     * @param {object} [options={}]
     * @param {number} [options.fontSize=14] - Font size in pixels
     * @param {number} [options.spacing=2] - Letter spacing
     * @param {object} [options.textColor=r.WHITE] - Text color
     * @param {number} [options.borderThickness=3] - Border thickness in pixels
     * @param {string} [options.selector=">"] - Selector character(s)
     * @param {object} [options.selectedColor=r.YELLOW] - Color for the selected option
     */
    drawPromptEx(font, width, height, position = {}, options = {}) {
        const {
            fontSize = 13,
            spacing = 2,
            textColor = r.WHITE,
            borderThickness = 3,
            selector = ">",
            selectedColor = r.YELLOW,
        } = options

        const {
            x = (this.screenWidth - width) / 2,
            y = (this.screenHeight - height) / 2            
        } = position

        this.drawPanel(x, y, width, height, { borderThickness })

        const msgWidth = r.MeasureTextEx(font, _prompt.message, fontSize, spacing).x
        const msgX = x + (width - msgWidth) / 2
        r.DrawTextEx(font, _prompt.message, { x: msgX, y: y + 18 }, fontSize, spacing, textColor)

        const yesText = "YES"
        const noText = "NO"
        const yesWidth = r.MeasureTextEx(font, yesText, fontSize, spacing).x
        const noWidth = r.MeasureTextEx(font, noText, fontSize, spacing).x
        const selectorWidth = r.MeasureTextEx(font, selector, fontSize, spacing).x
        const gap = 60
        const groupWidth = selectorWidth + 8 + yesWidth + gap + selectorWidth + 8 + noWidth
        const groupX = x + (width - groupWidth) / 2
        const optionY = y + 68

        const yesX = groupX + selectorWidth + 8
        const noX = yesX + yesWidth + gap + selectorWidth + 8

        if (_prompt.selectedIndex === 0) {
            r.DrawTextEx(font, selector, { x: groupX, y: optionY }, fontSize, spacing, selectedColor)
        } else {
            r.DrawTextEx(font, selector, { x: yesX + yesWidth + gap, y: optionY }, fontSize, spacing, selectedColor)
        }

        r.DrawTextEx(font, yesText, { x: yesX, y: optionY }, fontSize, spacing, _prompt.selectedIndex === 0 ? selectedColor : textColor)
        r.DrawTextEx(font, noText, { x: noX, y: optionY }, fontSize, spacing, _prompt.selectedIndex === 1 ? selectedColor : textColor)
    },

    /**
     * Displays a pop-up with the given message
     * @param {string} message - Message to display in the pop-up 
     */

    showPopUp(message) {
        _popUp.active = true
        _popUp.message = message
        _popUp.justOpened = true
    },

    /**
     * Closes a displayed pop-up
     */

    closePopUp() {
        _popUp.active = false
        _popUp.justOpened = false
    },

    /**
     * Returns whether a pop-up is currently active
     * @returns {boolean}
     */

    isPopUpActive() {
        return _popUp.active
    },

    /**
     * Handles input for the active pop-up
     * @returns Returns null, pop-up disappears when confirmed
     */

    updatePopUp() {
        if (_popUp.justOpened) {
            _popUp.justOpened = false
            return null
        }
        // if (inputHandler.isConfirm()) {
        //     this.closePopUp()
        // }
    },

    drawPopUp(font, options = {}) {
        const {
            fontSize = 13,
            spacing = 2,
            textColor = r.WHITE,
            borderThickness = 3,
            selector = ">",
            selectedColor = r.YELLOW,
        } = options

        const msgWidth = r.MeasureTextEx(font, _popUp.message, fontSize, spacing).x
        const width = msgWidth + 40
        const height = 50
        const x = (this.screenWidth - width) / 2
        const y = (this.screenHeight - height) / 2
        const msgX = x + (width - msgWidth) / 2

        this.drawPanel(x, y, width, height, { borderThickness })


        r.DrawTextEx(font, _popUp.message, { x: msgX, y: y + 18 }, fontSize, spacing, textColor)
    },
    /**
     * Draws a horizontal menu list with a selector arrow.
     * @param {string[]} items - Array of menu item labels
     * @param {number} selectedIndex - Index of the currently selected item
     * @param {number} x - X position of the containing area
     * @param {number} y - Y position of the containing area
     * @param {number} width - Width of the containing area
     * @param {number} height - Height of the containing area
     * @param {number} gap - Horizontal spacing between items in pixels
     * @param {object} font - Raylib font object
     * @param {object} [options={}]
     * @param {number} [options.fontSize=13] - Font size in pixels
     * @param {number} [options.spacing=2] - Letter spacing
     * @param {object} [options.textColor=r.WHITE] - Color for unselected items
     * @param {object} [options.selectedColor=r.YELLOW] - Color for the selected item and selector
     * @param {string} [options.selector=">"] - Selector character(s)
     */
    drawMenuListRow(items, selectedIndex, x, y, width, height, gap, font, options = {}) {
        const {
            fontSize = 13,
            spacing = 2,
            textColor = r.WHITE,
            selectedColor = r.YELLOW,
            selector = ">",
        } = options

        const itemWidths = items.map(item => r.MeasureTextEx(font, item, fontSize, spacing).x)
        const selectorWidth = r.MeasureTextEx(font, selector, fontSize, spacing).x
        const totalItemWidths = itemWidths.reduce((sum, w) => sum + w, 0)
        const groupWidth = (selectorWidth + 8) * items.length + totalItemWidths + gap * (items.length - 1)
        const groupCenterX = x + (width - groupWidth) / 2
        const groupCenterY = y + (height - fontSize) / 2

        let currentItemX = groupCenterX
        items.forEach((item, i) => {
            const color = i === selectedIndex ? selectedColor : textColor
            if (i === selectedIndex) {
                r.DrawTextEx(font, selector, { x: currentItemX, y: groupCenterY }, fontSize, spacing, selectedColor)
            }
            r.DrawTextEx(font, item, { x: currentItemX + selectorWidth + 8, y: groupCenterY }, fontSize, spacing, color)
            currentItemX += selectorWidth + 8 + itemWidths[i] + gap
        })
    },
    /**
     * Draws a wrapped paragraph of text within a bounding box.
     * Automatically wraps text into multiple lines when it exceeds the specified width.
     *
     * @param {string} text - The full text string to be wrapped and rendered.
     * @param {number} x - The starting horizontal screen coordinate (left edge).
     * @param {number} y - The starting vertical screen coordinate (top edge).
     * @param {number} width - The maximum allowable width of the text box before wrapping.
     * @param {object} font - The Raylib font object used for rendering.
     * @param {object} [options={}] - Optional styling configurations.
     * @param {number} [options.fontSize=13] - The size of the font in pixels.
     * @param {number} [options.spacing=2] - The horizontal spacing between characters.
     * @param {object} [options.textColor=r.WHITE] - The Raylib color object for the text.
     * @returns {void}
     */
    drawParagraphBox(text, x, y, width, font, options = {}) {
        const {            
            fontSize = 13,
            spacing = 2,
            textColor = r.WHITE,
        } = options
        
        const wordList = text.split(" ")

        let currentY = y
        let testLine = ""
        let curWordIndex = 0
        
        for (const word of wordList) {           
            if (r.MeasureText(testLine + word, fontSize/2) <= width) {
                testLine = testLine + word + " "
            }
            else {
                r.DrawTextEx(font, testLine, {x, y: currentY}, fontSize, spacing, textColor)
                currentY = currentY + fontSize + 2
                testLine = word + " "
            }
        }
        r.DrawTextEx(font, testLine, {x, y: currentY}, fontSize, spacing, textColor) // flush last line
    },
    /**
     * Measures a string's rendered width with the given font, size and spacing.
     * Thin wrapper around raylib's MeasureTextEx, so every screen measures the
     * same way instead of guessing at width with a different font size.
     * @param {object} font - Raylib font object
     * @param {string} text - Text to measure
     * @param {number} fontSize - Font size in pixels
     * @param {number} [spacing=2] - Letter spacing
     * @returns {number} Rendered width in pixels
     */
    measureText(font, text, fontSize, spacing = 2) {
        return r.MeasureTextEx(font, text, fontSize, spacing).x
    },

    /**
     * Truncates text with a trailing "..." so it fits within maxWidth.
     * Returns the text unchanged if it already fits.
     * @param {object} font - Raylib font object
     * @param {string} text - Text to fit
     * @param {number} fontSize - Font size in pixels
     * @param {number} spacing - Letter spacing
     * @param {number} maxWidth - Maximum allowed width in pixels
     * @returns {string}
     */
    fitText(font, text, fontSize, spacing, maxWidth) {
        if (this.measureText(font, text, fontSize, spacing) <= maxWidth) return text
        let cut = text
        while (cut.length > 0 && this.measureText(font, cut + "...", fontSize, spacing) > maxWidth) {
            cut = cut.slice(0, -1)
        }
        return cut.trimEnd() + "..."
    },

    /**
     * Word-wraps text into an array of lines, each fitting within maxWidth.
     * Unlike drawParagraphBox, this only computes the lines; the caller draws
     * them, so it can be used for layout math (list clamping, box sizing) too.
     * @param {object} font - Raylib font object
     * @param {string} text - Text to wrap
     * @param {number} fontSize - Font size in pixels
     * @param {number} spacing - Letter spacing
     * @param {number} maxWidth - Maximum allowed width in pixels
     * @returns {string[]}
     */
    wrapText(font, text, fontSize, spacing, maxWidth) {
        const lines = []
        let line = ""
        for (const word of text.split(" ")) {
            const attempt = line === "" ? word : `${line} ${word}`
            if (line !== "" && this.measureText(font, attempt, fontSize, spacing) > maxWidth) {
                lines.push(line)
                line = word
            } else {
                line = attempt
            }
        }
        if (line !== "") lines.push(line)
        return lines
    },

}

export { guiComponents }