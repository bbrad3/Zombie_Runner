console.log('hello from app.js')

import {Rectangle, Zombie, Valuable, Level, survivor, spotLight, playerIdles, zombieIdles, chonkerIdles, chestsClosed, LEVELS} from './classes.js'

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
let gameLoop
const numValuables = LEVELS[`level${currentLevel}`].valuables.length
const valuablesCollected = survivor.itemsCollected
const totalLevels = Object.entries(LEVELS).length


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
            survivor.color = '#00000000'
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
                setInterval(zombieChase(ghostCircleStats[2]), 1000)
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
    if(survivor.alive && valuablesCollected === numValuables && currentLevel === totalLevels) {
        console.log('YOU WIN!')
        winMsg.hidden = false
        clearInterval(gameLoop)
    } else if(survivor.alive && valuablesCollected === numValuables) { // next level
        survivor.itemsCollected = 0
        survivor.x = 50
        survivor.y = 50
        currentLevel++
        LEVELS[`level${currentLevel}`].buildLevel()
        
        levelSpan.innerHTML = `${currentLevel}/${totalLevels}`
        levelDisplay()
    } else if(!survivor.alive) {
        console.log('GAME OVER!')
        loseMsg.hidden = false
        clearInterval(gameLoop)
    }
}

function levelDisplay() {
    nextLevel.innerHTML = currentLevel

    nextLevelMsg.style.opacity = '1'
    setTimeout(() => {nextLevelMsg.style.opacity = '0'}, 1000)
    
}

// GAME LOOP
function updateGame() {
    // clear board
    context.clearRect(0, 0, canvas.width, canvas.height)

    // check collision and determine render for zombies and valuables
    LEVELS[`level${currentLevel}`].zombies.forEach(zombie => {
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
    
    LEVELS[`level${currentLevel}`].valuables.forEach(valuable => {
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
    window.location.reload()
})

function startFresh() {
    levelSpan.innerHTML = `1/${totalLevels}`
    currentLevel = 1
    LEVELS.level1.buildLevel()
}

export {context, canvas}
