import r from 'raylib'
import { audioManager } from './audio.js'
import { inputHandler } from './input/inputHandler.js'

// guiComponents is the only few pieces of mega sized pieces of code that is actually purely A.I generated with a few edits there 
// and there. Now I could code everything here myself one by one at a time but doing so would take me forever. 
// OR a really really really long time.
// if I'm being honest I could've done it myself. But well, I don't have alot of time.

// That said, I may attempt this again from scratch without A.I assistance since this whole engine is still technically experimental
// and I might write a new engine myself from scratch... WITH a big maybe. Assuming I actually make it as a software engineer. 

const _listScrollOffsets = new Map()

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
     * @param {object} [options.fillColor=r.DARKBLUE] - Raylib color for the inner fill (used when gradient is false)
     * @param {number} [options.opacity=1.0] - Transparency of the fill from 0.0 (clear) to 1.0 (solid)
     * @param {boolean} [options.rounded=false] - Round the panel's corners
     * @param {number} [options.cornerRadius=10] - Corner radius in pixels, used only when rounded is true
     * @param {boolean} [options.gradient=false] - Fill with a top-to-bottom gradient instead of a flat color
     * @param {object} [options.gradientTop] - Top color of the gradient, used only when gradient is true
     * @param {object} [options.gradientBottom] - Bottom color of the gradient, used only when gradient is true
     */
    drawPanel(x, y, width, height, options = {}) {
        const {
            flush = "none",
            borderEnabled = true,
            borderThickness = 3,
            borderColor = r.WHITE,
            fillColor = r.DARKBLUE,
            opacity = 1.0,
            rounded = false,
            cornerRadius = 10,
            gradient = true,
            gradientTop = { r: 40, g: 27, b: 202, a: 204 },
            gradientBottom = { r: 40, g: 4, b: 100, a: 134 },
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
        const finalTop = r.ColorAlpha(gradientTop, opacity)
        const finalBottom = r.ColorAlpha(gradientBottom, opacity)

        // Unchanged original path: no rounding, no gradient. Every existing
        // call site in the project takes this branch, byte-identical to before.
        if (!rounded && !gradient) {
            if (borderEnabled) {
                r.DrawRectangle(
                    drawX + borderThickness,
                    drawY + borderThickness,
                    width - borderThickness * 2,
                    height - borderThickness * 2,
                    finalFillColor
                )
                r.DrawRectangleLinesEx(
                    { x: drawX, y: drawY, width: width, height: height },
                    borderThickness,
                    borderColor
                )
            }
            else {
                r.DrawRectangle(drawX, drawY, width, height, finalFillColor)
            }
            return
        }

        // Square corners + gradient: raylib's own gradient primitive handles
        // this directly, same inset-fill-behind-a-hollow-border shape as before.
        if (!rounded && gradient) {
            if (borderEnabled) {
                r.DrawRectangleGradientV(
                    drawX + borderThickness,
                    drawY + borderThickness,
                    width - borderThickness * 2,
                    height - borderThickness * 2,
                    finalTop,
                    finalBottom
                )
                r.DrawRectangleLinesEx(
                    { x: drawX, y: drawY, width: width, height: height },
                    borderThickness,
                    borderColor
                )
            } else {
                r.DrawRectangleGradientV(drawX, drawY, width, height, finalTop, finalBottom)
            }
            return
        }

        // Rounded (gradient or flat fill). No single raylib call does rounded
        // AND gradient together, so the fill is built from 1px scanlines, each
        // inset to follow the corner curve -- see _drawRoundedFill below. The
        // border uses raylib's own DrawRectangleRoundedLines, with its radius
        // converted to the 0-1 "roundness" fraction that call expects.
        const outerRadius = Math.min(cornerRadius, width / 2, height / 2)

        if (borderEnabled) {
            const innerX = drawX + borderThickness
            const innerY = drawY + borderThickness
            const innerW = width - borderThickness * 2
            const innerH = height - borderThickness * 2
            const innerRadius = Math.max(0, outerRadius - borderThickness)

            this._drawRoundedFill(innerX, innerY, innerW, innerH, innerRadius,
                gradient ? finalTop : finalFillColor,
                gradient ? finalBottom : finalFillColor)

            const roundness = outerRadius / (Math.min(width, height) / 2)
            r.DrawRectangleRoundedLines(
                { x: drawX, y: drawY, width: width, height: height },
                roundness,
                16,
                borderThickness,
                borderColor
            )
        } else {
            this._drawRoundedFill(drawX, drawY, width, height, outerRadius,
                gradient ? finalTop : finalFillColor,
                gradient ? finalBottom : finalFillColor)
        }
    },

    // Internal helper for drawPanel's rounded fill. Draws one DrawRectangle
    // per row: full width in the straight middle section, inset by the
    // corner-circle's horizontal offset at that row within the top/bottom
    // radius bands. colorTop/colorBottom may be identical (flat rounded fill)
    // or different (rounded gradient fill) -- same scanline loop either way.
    _drawRoundedFill(x, y, width, height, radius, colorTop, colorBottom) {
        const lerp = (a, b, t) => a + (b - a) * t
        const lerpColor = (t) => ({
            r: Math.round(lerp(colorTop.r, colorBottom.r, t)),
            g: Math.round(lerp(colorTop.g, colorBottom.g, t)),
            b: Math.round(lerp(colorTop.b, colorBottom.b, t)),
            a: Math.round(lerp(colorTop.a ?? 255, colorBottom.a ?? 255, t)),
        })

        const rows = Math.max(1, Math.round(height))
        for (let row = 0; row < rows; row++) {
            const t = rows === 1 ? 0 : row / (rows - 1)
            let inset = 0

            if (radius > 0) {
                if (row < radius) {
                    const dy = radius - row
                    inset = radius - Math.sqrt(Math.max(0, radius * radius - dy * dy))
                } else if (row >= height - radius) {
                    const dy = row - (height - radius)
                    inset = radius - Math.sqrt(Math.max(0, radius * radius - dy * dy))
                }
            }

            const rowColor = (colorTop === colorBottom) ? colorTop : lerpColor(t)
            r.DrawRectangle(x + inset, y + row, Math.max(0, width - inset * 2), 1, rowColor)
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
     * Draws a scrollable vertical menu list constrained to a viewport box.
     * Automatically scrolls to keep selectedIndex in view and truncates overflowing labels.
     * @param {string[]} items - Array of menu item labels
     * @param {number} selectedIndex - Index of the currently selected item
     * @param {number} x - X position of the viewport
     * @param {number} y - Y position of the viewport
     * @param {number} width - Maximum width of the viewport in pixels
     * @param {number} height - Maximum height of the viewport in pixels
     * @param {object} font - Raylib font object
     * @param {object} [options={}]
     * @param {number} [options.lineHeight=20] - Vertical spacing between items in pixels
     * @param {number} [options.fontSize=12] - Font size in pixels
     * @param {number} [options.spacing=2] - Letter spacing
     * @param {object} [options.textColor=r.WHITE] - Color for unselected items
     * @param {object} [options.selectedColor=r.YELLOW] - Color for the selected item and selector
     * @param {string} [options.selector=">"] - Selector character(s)
     * @param {boolean} [options.showScrollIndicators=true] - Show ▲ / ▼ arrows when items overflow
     */
    drawDynamicList(items, selectedIndex, x, y, width, height, font, options = {}) {
        const {
            lineHeight = 20,
            fontSize = 12,
            spacing = 2,
            textColor = r.WHITE,
            selectedColor = r.YELLOW,
            selector = ">",
            showScrollIndicators = true,
            id = `${x}_${y}`, // Optional explicit ID if two lists share coordinates
        } = options

        if (!items || items.length === 0) return

        const selectorWidth = selector !== ""
            ? r.MeasureTextEx(font, selector, fontSize, spacing).x + 8
            : 0
        const maxTextWidth = Math.max(0, width - selectorWidth - 14)

        // 1. Calculate how many items fit inside the viewport height
        const maxVisible = Math.max(1, Math.floor(height / lineHeight))

        // 2. Retrieve previous scrollOffset and only shift when selection leaves the window
        let scrollOffset = _listScrollOffsets.get(id) ?? 0

        if (selectedIndex < scrollOffset) {
            // Scrolled above the top visible item: pull viewport up
            scrollOffset = selectedIndex
        } else if (selectedIndex >= scrollOffset + maxVisible) {
            // Scrolled below the bottom visible item: push viewport down
            scrollOffset = selectedIndex - maxVisible + 1
        }

        // Clamp in case the items array shrunk since the last frame
        scrollOffset = Math.max(0, Math.min(scrollOffset, Math.max(0, items.length - maxVisible)))
        _listScrollOffsets.set(id, scrollOffset)

        // 3. Slice only the visible items and render them relative to the top of the viewport
        const visibleItems = items.slice(scrollOffset, scrollOffset + maxVisible)

        visibleItems.forEach((item, visibleIdx) => {
            const actualIndex = scrollOffset + visibleIdx
            const itemY = y + visibleIdx * lineHeight
            const isSelected = actualIndex === selectedIndex
            const color = isSelected ? selectedColor : textColor

            if (isSelected && selector !== "") {
                r.DrawTextEx(font, selector, { x: x, y: itemY }, fontSize, spacing, selectedColor)
            }

            const safeLabel = this.fitText(font, String(item), fontSize, spacing, maxTextWidth)
            r.DrawTextEx(font, safeLabel, { x: x + selectorWidth, y: itemY }, fontSize, spacing, color)
        })

        // 4. Optional up/down overflow indicators on the right edge
        if (showScrollIndicators && items.length > maxVisible) {
            const indicatorX = x + width - 10
            if (scrollOffset > 0) {
                r.DrawTextEx(font, "^", { x: indicatorX, y: y }, fontSize, spacing, textColor)
            }
            if (scrollOffset + maxVisible < items.length) {
                const bottomY = y + (maxVisible - 1) * lineHeight
                r.DrawTextEx(font, "v", { x: indicatorX, y: bottomY }, fontSize, spacing, textColor)
            }
        }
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
     * Renders text with an offset drop shadow effect.
     * 
     * @param {Font} font - The Raylib font to use.
     * @param {string} text - The text string to render.
     * @param {{x: number, y: number}} position - The screen coordinates for the primary text.
     * @param {number} fontSize - The size of the font.
     * @param {number} spacing - The spacing between characters.
     * @param {Color} textColor - The color of the main text.
     * @param {Color} shadowColor - The color of the drop shadow.
     */
    drawTextRev(font, text, position, fontSize, spacing, textColor, shadowColor) {
        r.DrawTextEx(font, text, {x: position.x + 1.2, y: position.y + 1}, fontSize, spacing, shadowColor)
        r.DrawTextEx(font, text, position, fontSize, spacing, textColor)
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

        //Wrap long messages so the box never runs off the screen
        const maxTextWidth = this.screenWidth - 100
        const lines = this.wrapText(font, String(_popUp.message), fontSize, spacing, maxTextWidth)
        const lineHeight = fontSize + 4
        const msgWidth = Math.max(...lines.map(l => this.measureText(font, l, fontSize, spacing)))
        const width = msgWidth + 40
        const height = Math.max(50, lines.length * lineHeight + 32)
        const x = (this.screenWidth - width) / 2
        const y = (this.screenHeight - height) / 2

        this.drawPanel(x, y, width, height, { borderThickness })

        lines.forEach((line, i) => {
            const lineX = x + (width - this.measureText(font, line, fontSize, spacing)) / 2
            r.DrawTextEx(font, line, { x: lineX, y: y + 16 + i * lineHeight }, fontSize, spacing, textColor)
        })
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