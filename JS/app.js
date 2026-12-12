console.log('hello from app.js')

import {Zombie, Valuable, survivor, spotLight, playerIdles, zombieIdles, chonkerIdles, chestsClosed, createLevels} from './classes.js'

// DOM selectors
const canvas = document.querySelector('canvas')

const startBtn = document.querySelector('#startBtn')
const resetBtn = document.querySelector('#resetBtn')
const gameStart = document.querySelector('#gameStart')
const winMsg = document.querySelector('#winGame')
const loseMsg = document.querySelector('#loseGame')
const nextLevelMsg = document.querySelector('#nextLevelMsg')
const nextLevel = document.querySelector('#nextLevel')
const levelSpan = document.querySelector('#levelSpan')

// GLOBAL VARIABLES
let currentLevel = 1
let levels = createLevels()
let gameLoop
let lastFrameTime
let levelMessageTimeout
const totalLevels = Object.keys(levels).length
const movementKeys = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'])
const heldKeys = new Set()


// CANVAS SETUP
const context = canvas.getContext('2d')

// ================================
// player movement
function holdMovementKey(event) {
    const key = event.key.toLowerCase()
    if (!movementKeys.has(key) || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return

    event.preventDefault()
    heldKeys.add(key)
}

function releaseMovementKey(event) {
    heldKeys.delete(event.key.toLowerCase())
}

function clearMovementKeys() {
    heldKeys.clear()
}

function moveSurvivor(seconds) {
    const left = heldKeys.has('a') || heldKeys.has('arrowleft')
    const right = heldKeys.has('d') || heldKeys.has('arrowright')
    const up = heldKeys.has('w') || heldKeys.has('arrowup')
    const down = heldKeys.has('s') || heldKeys.has('arrowdown')
    const horizontal = Number(right) - Number(left)
    const vertical = Number(down) - Number(up)
    const magnitude = Math.hypot(horizontal, vertical)
    if (!magnitude) return

    const distance = survivor.speed * 20 * seconds / magnitude
    survivor.x = Math.max(0, Math.min(canvas.width - survivor.w, survivor.x + horizontal * distance))
    survivor.y = Math.max(0, Math.min(canvas.height - survivor.h, survivor.y + vertical * distance))
}

function checkCollision(body, seconds) {
    const collisionStats = survivor.hasCollided(body)
    if(collisionStats[0]){
        if(collisionStats[1] === 'zombie') {
            survivor.alive = false
            return true
        } else if(collisionStats[1] === 'valuable'){
            // collisionStats[2].color = '#00000000'
            return true
        }
    }
    if(body.constructor === Zombie) {
        const ghostCircleStats = spotLight.hasCollided(body, survivor.center())
        // console.log(ghostCircleStats, 'ghostCircleStats')
        if(ghostCircleStats[0]) {
            if(ghostCircleStats[1] === 'zombie') {
                // console.log('zombie chase!')
                zombieChase(ghostCircleStats[2], seconds)
            }
            // console.log('ghostCircle COLLIDED!', ghostCircleStats[1])
        }
    }
}

function zombieChase(zombie, seconds) {
    const dx = survivor.x - zombie.x
    const dy = survivor.y - zombie.y
    // Preserve the chase speed from the original 50 ms game loop.
    const distance = zombie.speed * 10 * seconds
    zombie.x += Math.sign(dx) * Math.min(Math.abs(dx), distance)
    zombie.y += Math.sign(dy) * Math.min(Math.abs(dy), distance)
}

function gameStatus() {
    const numValuables = levels[`level${currentLevel}`].numValuables
    const valuablesCollected = survivor.itemsCollected
    if(survivor.alive && valuablesCollected === numValuables && currentLevel === totalLevels) {
        console.log('YOU WIN!')
        winMsg.hidden = false
        stopGame()
    } else if(survivor.alive && valuablesCollected === numValuables) { // next level
        survivor.itemsCollected = 0
        survivor.x = 50
        survivor.y = 50
        currentLevel++
        levels[`level${currentLevel}`].buildLevel()
        
        levelSpan.innerHTML = `${currentLevel}/${totalLevels}`
        levelDisplay()
    } else if(!survivor.alive) {
        console.log('GAME OVER!')
        loseMsg.hidden = false
        stopGame()
    }
}

function levelDisplay() {
    nextLevel.innerHTML = currentLevel

    nextLevelMsg.style.opacity = '1'
    clearTimeout(levelMessageTimeout)
    levelMessageTimeout = setTimeout(() => {nextLevelMsg.style.opacity = '0'}, 1000)
    
}

// GAME LOOP
function runFrame(timestamp) {
    // Limit large steps after a background tab resumes.
    const seconds = Math.min((timestamp - (lastFrameTime ?? timestamp)) / 1000, 0.05)
    lastFrameTime = timestamp
    gameLoop = requestAnimationFrame(runFrame)
    moveSurvivor(seconds)
    updateGame(seconds)
}

function updateGame(seconds) {
    // clear board
    context.clearRect(0, 0, canvas.width, canvas.height)

    // check collision and determine render for zombies and valuables
    levels[`level${currentLevel}`].zombies.forEach(zombie => {
        if(zombie.type === 'zombie') {
            zombie.drawImage(zombieIdles[0])
        } else if(zombie.type === 'chonker') {
            zombie.drawImage(chonkerIdles[0])
        }
        // zombie.render()
        if(checkCollision(zombie, seconds)) {
            console.log('The zombies got you! You dead.')
        }
    })
    
    levels[`level${currentLevel}`].valuables.forEach(valuable => {
        if(checkCollision(valuable, seconds) && !valuable.beenCollidedWith) {
            survivor.itemsCollected++
            valuable.beenCollidedWith = true
            // context.clearRect(valuable.x, valuable.y, valuable.w, valuable.h)
            console.log('ITEM COLLECTED!')
        } else if(!valuable.beenCollidedWith) {
            valuable.drawImage(chestsClosed[2])
            // valuable.render()
        }
    })

    // render survivor
    survivor.drawImage(playerIdles[0])
    // survivor.render()
    
    // SPOTLIGHT!!!
    spotLight.radialGradient(survivor.x, survivor.y)

    gameStatus()
}

// EVENT LISTENERS
// get keyboard inputs from user
startBtn.addEventListener('click', () => {
    startFresh()
    startBtn.disabled = true
    gameStart.hidden = true
    levelDisplay()
    document.addEventListener('keydown', holdMovementKey)
    document.addEventListener('keyup', releaseMovementKey)
    document.addEventListener('visibilitychange', clearMovementKeys)
    window.addEventListener('blur', clearMovementKeys)
    gameLoop = requestAnimationFrame(runFrame)
})
resetBtn.addEventListener('click', () => {
    stopGame()
    clearTimeout(levelMessageTimeout)
    nextLevelMsg.style.opacity = '0'
    winMsg.hidden = true
    loseMsg.hidden = true
    gameStart.hidden = false
    startBtn.disabled = false
    currentLevel = 1
    levelSpan.textContent = `1/${totalLevels}`
    context.clearRect(0, 0, canvas.width, canvas.height)
})

function stopGame() {
    cancelAnimationFrame(gameLoop)
    lastFrameTime = undefined
    clearMovementKeys()
    document.removeEventListener('keydown', holdMovementKey)
    document.removeEventListener('keyup', releaseMovementKey)
    document.removeEventListener('visibilitychange', clearMovementKeys)
    window.removeEventListener('blur', clearMovementKeys)
}

function startFresh() {
    levels = createLevels()
    survivor.alive = true
    survivor.itemsCollected = 0
    levelSpan.textContent = `1/${totalLevels}`
    currentLevel = 1
    levels.level1.buildLevel()
}

export {context, canvas}
