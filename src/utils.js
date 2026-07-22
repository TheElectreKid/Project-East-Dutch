//============================================================================================
//Utility Functions
//============================================================================================
//Random Number Generator with Range
function randomIntwithRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

//List Generator
function generateList(amount, buildItem) {
    const list = []
    for (let i = 0; i < amount; i++) {
        list.push(buildItem(i))
    }
    return list
}
//============================================================================================

export { randomIntwithRange, generateList }