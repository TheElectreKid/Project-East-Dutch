import r from 'raylib'
import { textureLoader } from '../texture.js'
import { guiComponents } from "../guiComponents.js"
import {
    hireNameList,
    hireWageList,
    hireHealthList,
    hireMoraleList,
    hireListIndex,
    selectedCandidate,
    crewCount,
    crewCapacity,
    crewManage,
    MODE,
    menuMode
} from './tavern.logic.js'

function draw (gameState, font) {
//LOADING SCREEN
//==================================================================================
if (gameState.loadingScreen) {
    r.ClearBackground(r.BLACK)
        switch (gameState.loadingIndex % 4) {
            case 0: r.DrawTextEx(font, "NOW LOADING   ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 1: r.DrawTextEx(font, "NOW LOADING.  ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 2: r.DrawTextEx(font, "NOW LOADING.. ", { x: 300, y: 440 }, 20, 2, r.WHITE); break
            case 3: r.DrawTextEx(font, "NOW LOADING...", { x: 300, y: 440 }, 20, 2, r.WHITE); break
        }
}
else if (!gameState.loadingScreen) {
    r.ClearBackground(r.WHITE)
    mainFormRender(font)
}
//==================================================================================
}

function mainFormRender (font) {
    textureLoader.drawBackground("bg3")
//==================================================================================
// Crew count
    guiComponents.drawPanel(30, 20, 220, 44)
    r.DrawTextEx(font, `Crew: ${crewCount}/${crewCapacity}`, { x: 50, y: 34 }, 14, 2, r.RAYWHITE)
//==================================================================================
// Candidate List
    guiComponents.drawPanel(30, 74, 580, 190)

    r.DrawTextEx(font, "Name:",   { x: 70,  y: 86 }, 14, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Wage:",   { x: 250, y: 86 }, 14, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Health:", { x: 350, y: 86 }, 14, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Morale:", { x: 470, y: 86 }, 14, 2, r.RAYWHITE)

    if (hireNameList.length === 0) {
        r.DrawTextEx(font, "Nobody is looking for work right now.", { x: 60, y: 120 }, 14, 2, r.WHITE)
        r.DrawTextEx(font, "Check back after your next voyage.",    { x: 60, y: 140 }, 14, 2, r.WHITE)
    } else {
        const options = { fontSize: 14, selectedColor: r.YELLOW, selector: "" }
        guiComponents.drawMenuList(hireNameList,   hireListIndex, 50,  106, 18, font, { ...options, selector: ">" })
        guiComponents.drawMenuList(hireWageList,   hireListIndex, 242, 106, 18, font, options)
        guiComponents.drawMenuList(hireHealthList, hireListIndex, 342, 106, 18, font, options)
        guiComponents.drawMenuList(hireMoraleList, hireListIndex, 462, 106, 18, font, options)
    }
//==================================================================================
// Candidate Information
    guiComponents.drawPanel(30, 274, 580, 110)

    r.DrawTextEx(font, "SAILOR INFORMATION", { x: 50, y: 288 }, 13, 2, r.RAYWHITE)
    if (selectedCandidate) {
        r.DrawTextEx(font, `Name: ${selectedCandidate.name}`,     { x: 50,  y: 312 }, 12, 2, r.WHITE)
        r.DrawTextEx(font, `Wage: ${selectedCandidate.wage}C`,    { x: 50,  y: 332 }, 12, 2, r.WHITE)
        r.DrawTextEx(font, `Health: ${selectedCandidate.health}`, { x: 300, y: 312 }, 12, 2, r.WHITE)
        r.DrawTextEx(font, `Morale: ${selectedCandidate.morale}`, { x: 300, y: 332 }, 12, 2, r.WHITE)
    }
//==================================================================================
// Pop-up or Prompt Drawing
    if (guiComponents.isPromptActive() && menuMode !== MODE.MANAGE_CREW) { // <=== Prevents double drawing of prompts when using crew manage
        guiComponents.drawPromptEx(font, 600, 110)
    }
    if (guiComponents.isPopUpActive()) {
        guiComponents.drawPopUp(font)
    }
//==================================================================================
// Controls
    r.DrawTextEx(font, "Manage Crew: Tab", {x: 10, y: 415}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Move Sel: Arrow Keys", {x: 10, y: 430}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Hire: Enter", {x: 10, y: 445}, 10, 2, r.RAYWHITE)
    r.DrawTextEx(font, "Back: Esc", {x: 10, y: 460}, 10, 2, r.RAYWHITE)
//==================================================================================
// Manage Crew SubMenu
    crewManage.draw(font)
}

export { draw }