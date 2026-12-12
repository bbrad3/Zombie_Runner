# Zombie Runner

[Play Zombie Runner on Vercel](https://zombie-runner-eight.vercel.app/)

## Overview
You play as a survivor searching for hidden treasure in a zombie-infested landscape. Use your flashlight to find every chest and avoid the zombies.

I built this game to learn HTML Canvas, object-oriented programming, and game development. In 2026 I dusted it off for my portfolio, gave it a new home on Vercel, brought back the original arcade look, and made movement smoother. The board now scales to fit the window while leaving room for the instructions, level counter, and controls.

- To contribute a level, clone the repository and open a pull request with a new level in `JS/classes.js`.

## Game Rules

1. Select **Start** and hold **WASD** or the **arrow keys** to move. Hold two directions to move diagonally.
2. Your **flashlight** reveals only the area around you. Zombies give chase when you get close.
3. **Find every treasure chest** to clear the level. Clear all ten levels to win.
4. If a zombie catches you, the run ends and **Game Over** appears. Select **Reset** to return to the start screen.

## Wireframes
> At the beginning of the game, you can see the survivor (*green square*) and the area lit by the flashlight (*gray circle*). The board contains zombies (*red squares*) and a hidden treasure (*star*).
![Wireframe-1](./assets/wireframe-1.png)

> A nearby zombie starts chasing the survivor as they explore the board.
![Wireframe-2](./assets/wireframe-2.png)

> More zombies may join the pursuit as the survivor searches for treasure. Collect every chest to clear the level.
![Wireframe-3](./assets/wireframe-3.png)

> If a zombie catches the survivor, the run ends and the Game Over screen appears.
![Wireframe-4](./assets/wireframe-4.png)

## User Stories
- When I load the page, I see a black gameboard and a start button. I also see a text block that explains the goal of the game and how to play.

- When I start the game, my player appears and the player flashlight shows a radius around the player. I can then start moving around the game.

- If a zombie catches me, the run ends, movement stops, and I see the Game Over screen.

- When I find every chest on a level, I advance to the next level. When I clear the final level, I see the You Win screen.

## MVP Checklist
- [x] Create a static gameboard using HTML, CSS, Canvas
- [x] Create a class for squares representing the player, zombies, and valuables
    - [x] (x, y, w, h, color) render method
    - [x] Create the survivor
- [x] Support held WASD and arrow-key input for smooth movement
- [x] Impliment a game loop (fps)
    - [x] The loop clears the screen and re-renders the objects on the screen
    - [x] Display survivor position(x, y) in console
- [x] Create a Zombie class that extends Rectangle class
    - [x] Create a few zombies
- [x] Create a handleCollision function
    - [x] Handle collisions with zombies
        - [x] Create check collision func. If survivor collides with zombie => you lose!
        - [x] Give each Rectangle the collision state by refactoring collision function
    - [x] Create a valuable and handle collisions with valuable
        - [x] If survivor collides with valuable => you win!
    - [x] When survivor collides with zombie => player is removed from game
    - [x] When servivor collides with valuable => valuable is removed from game
- [x] Create a seperate js file for classes and link to app.js
- [x] Check for game win or lose by creating gameStatus function
    - [x] Set different views for win/lose
- [x] Impliment the 'flashlight'
    - [x] Flashlight radius is centered around player
    - [x] Gameboard is black outside flashlight radius
- [x] Create a start button to initialize the game view
- [x] Impliment a reset button

## Stretch Goals
- [x] Zombies chase the survivor! But only when 'seen'
- [x] CSS background
- [x] Add some sweet character icons in place of the lame squares
- [x] Create multiple levels with an object of levels
    - [x] numZombies, zombieLocations, numValuables, valuableLocations
- [ ] Background music
- [ ] Obstacles
- [x] Diagonal movement

## Known Bugs
- Randomized zombie locations can be too close to each other.
- Hit detection can trigger before the visual cue.

## Mentions
### Character Assets
- [fartfish](https://fartfish.itch.io/zombie-game-asset-pack)
### Valuables Assets
- [seliel-the-shaper](https://seliel-the-shaper.itch.io/treasure-chests)
### Background Image
- ColourBox
