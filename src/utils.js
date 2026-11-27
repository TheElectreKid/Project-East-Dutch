//============================================================================================
//Utility Functions
//============================================================================================
//Random Number Generator with Range
function randomIntwithRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomNumwithRange(min, max) {
    const result = Math.random() * (max - min) + min;
    return Number(result.toFixed(2));
}

function calculateMean(array) {
  let sum = 0; // Initialize total to 0 to avoid NaN errors
  for (const num of array) {
    sum += num;
  }
  return sum / array.length;
}

function getPercentage(current, max) {
    if (total === 0) {
        return 0
    }
    return Math.round(current / max) * 100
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

export { randomIntwithRange, randomNumwithRange, generateList, calculateMean, getPercentage}