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
let levelMessageTimeout
const totalLevels = Object.keys(levels).length


// CANVAS SETUP
const context = canvas.getContext('2d')

// ================================
// player movement
function playerMovement(e) {
    if(e.key === 'w') {
        survivor.y -= survivor.speed
    } else if(e.key === 's') {
        survivor.y += survivor.speed
    } else if(e.key === 'd') {
        survivor.x += survivor.speed
    } else if(e.key === 'a') {
        survivor.x -= survivor.speed
    }
}

function checkCollision(body) {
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
                zombieChase(ghostCircleStats[2])
            }
            // console.log('ghostCircle COLLIDED!', ghostCircleStats[1])
        }
    }
}

function zombieChase(zombie) {
        // console.log('chasing by:', zombie)
        const dx = survivor.x - zombie.x
        const dy = survivor.y - zombie.y
        if(dx < 0) { // survivor to left
            zombie.x -= zombie.speed / 2
        } else if(dx > 0) { // survivor to right
            zombie.x += zombie.speed / 2
        }
        if(dy < 0) { // survivor to up
            zombie.y -= zombie.speed / 2
        } else if(dy > 0) { // survivor to down
            zombie.y += zombie.speed / 2
        }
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
function updateGame() {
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
        if(checkCollision(zombie)) {
            console.log('The zombies got you! You dead.')
        }
    })
    
    levels[`level${currentLevel}`].valuables.forEach(valuable => {
        if(checkCollision(valuable) && !valuable.beenCollidedWith) {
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
    document.addEventListener('keydown', playerMovement)
    gameLoop = setInterval(updateGame, 50)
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
    clearInterval(gameLoop)
    document.removeEventListener('keydown', playerMovement)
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
