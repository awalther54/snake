let direction = 'right';
let cellSize = 30; // Bigger cells
let gamewidth = 20; // Fewer cells horizontally
let gameheight = 20; // Fewer cells vertically
let gameover = false;
let score = 0;
let snake = [{ x: Math.floor(gamewidth / 2), y: Math.floor(gameheight / 2) }];
let fruits = [];
let fruitseaten = [];
let gameSpeed = 250; // Initial speed in milliseconds
let speedIncrement = 5; // Speed increase in milliseconds
let minGameSpeed = 50; // Minimum speed limit
let speedIncreaseScoreThreshold = 5; // Score threshold to increase speed
let lastSpeedIncreaseScore = 0;
let gameInterval;
const gameBoard = document.getElementById('game');
const scoreDisplay = document.getElementById('score');
const gameOverDisplay = document.getElementById('game-over');
const ctx = gameBoard.getContext('2d');
const snakeImages = [
    'assets/img/snake-head-left.png',
    'assets/img/snake-head-right.png',
    'assets/img/snake-head-top-left.png',
    'assets/img/snake-head-bottom-left.png',
    'assets/img/snake-head-top-right.png',
    'assets/img/snake-head-bottom-right.png',
    'assets/img/snake-body-horizontal.png',
    'assets/img/snake-body-vertical.png',
    'assets/img/snake-body-horizontal-fruit.png',
    'assets/img/snake-body-vertical-fruit.png',
    'assets/img/snake-body-corner-left-top.png',
    'assets/img/snake-body-corner-left-bottom.png',
    'assets/img/snake-body-corner-right-top.png',
    'assets/img/snake-body-corner-right-bottom.png',
    'assets/img/snake-body-corner-left-top-fruit.png',
    'assets/img/snake-body-corner-left-bottom-fruit.png',
    'assets/img/snake-body-corner-right-top-fruit.png',
    'assets/img/snake-body-corner-right-bottom-fruit.png',
    'assets/img/snake-end-left.png',
    'assets/img/snake-end-right.png',
    'assets/img/snake-end-top.png',
    'assets/img/snake-end-bottom.png',
];
const foodImages = [
    'assets/img/fruit-cerise.png',
    'assets/img/fruit-pomme.png',
    'assets/img/fruit-banane.png',
    'assets/img/fruit-orange.png',
    'assets/img/fruit-melon.png',
    'assets/img/fruit-raisin.png',
    'assets/img/fruit-fraise.png',
];

gameBoard.width = gamewidth * cellSize;
gameBoard.height = gameheight * cellSize;
document.addEventListener('keydown', changeDirection);
startGame();
function startGame() {
    // Place initial fruits (fix: only if fruits is empty)
    if (fruits.length === 0) {
        for (let i = 0; i < 30; i++) {
            let newFruitPosition;
            do {
                newFruitPosition = { x: Math.floor(Math.random() * gamewidth), y: Math.floor(Math.random() * gameheight), indeximg: Math.floor(Math.random() * 7) };
            } while (snake.some(segment => segment.x === newFruitPosition.x && segment.y === newFruitPosition.y) || fruits.some(f => f.x === newFruitPosition.x && f.y === newFruitPosition.y));
            fruits.push(newFruitPosition);
        }
    }
    gameInterval = setInterval(gameLoop, gameSpeed);
}
function gameLoop() {
    if (gameover) {
        clearInterval(gameInterval);
        gameOverDisplay.innerHTML = 'Game Over! Final Score: ' + score + '<br><button onclick=\"restartGame()\">Restart</button>';
        return;
    }
    moveSnake();
    if (checkCollision()) {
        gameover = true;
    }
    let ateFruit = false;
    for (let i = 0; i < fruits.length; i++) {
        if (snake[0].x === fruits[i].x && snake[0].y === fruits[i].y) {
            score++;
            scoreDisplay.innerText = 'Score: ' + score;
            let eaten = Object.assign({}, fruits[i]);
            eaten.digested = snake.length;
            fruitseaten.push(eaten);
            placeFruit(i);
            ateFruit = true;
            if (score - lastSpeedIncreaseScore >= speedIncreaseScoreThreshold && gameSpeed > minGameSpeed) {
                gameSpeed -= speedIncrement;
                lastSpeedIncreaseScore = score;
                clearInterval(gameInterval);
                startGame();
            }
            break;
        }
    }
    if (!ateFruit) {
        snake.pop();
    }
    // Update digested for each eaten fruit and remove if digested reaches 0
    for (let i = fruitseaten.length - 1; i >= 0; i--) {
        fruitseaten[i].digested--;
        if (fruitseaten[i].digested <= 0) {
            fruitseaten.splice(i, 1);
        }
    }
    draw();
}
function restartGame() {
    direction = 'right';
    gameover = false;
    score = 0;
    scoreDisplay.innerText = 'Score: ' + score;
    snake = [{ x: 1, y: Math.floor(gameheight / 2) }];
    fruits = [];
    fruitseaten = [];
    gameSpeed = 250;
    lastSpeedIncreaseScore = 0;
    gameOverDisplay.innerHTML = '';
    startGame();
}
function moveSnake() {
    const head = { ...snake[0] };
    switch (direction) {
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
    }
    snake.unshift(head);
}
function changeDirection(event) {
    const keyPressed = event.keyCode;
    const LEFT = 37;
    const UP = 38;
    const RIGHT = 39;
    const DOWN = 40;
    if (keyPressed === LEFT && direction !== 'right') {
        direction = 'left';
    } else if (keyPressed === UP && direction !== 'down') {
        direction = 'up';
    } else if (keyPressed === RIGHT && direction !== 'left') {
        direction = 'right';
    } else if (keyPressed === DOWN && direction !== 'up') {
        direction = 'down';
    }
}
function checkCollision() {
    const head = snake[0];
    if (head.x < 0 || head.x >= gamewidth || head.y < 0 || head.y >= gameheight) {
        return true;
    }
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    return false;
}
function placeFruit(index) {
    let newFruitPosition;
    do {
        newFruitPosition = { x: Math.floor(Math.random() * gamewidth), y: Math.floor(Math.random() * gameheight), indeximg: Math.floor(Math.random() * 7)  };
    } while (snake.some(segment => segment.x === newFruitPosition.x && segment.y === newFruitPosition.y) || fruits.some((f, i) => i !== index && f.x === newFruitPosition.x && f.y === newFruitPosition.y));
    fruits[index] = newFruitPosition;
}
function draw() {
    ctx.fillStyle = 'darkgreen';
    ctx.fillRect(0, 0, gameBoard.width, gameBoard.height);
    drawFruits();
    drawSnake();
}
function drawFruits() {
    for (let i = 0; i < fruits.length; i++) {
        const img = new Image();
        img.src = foodImages[fruits[i].indeximg];
        img.onload = () => {
            ctx.drawImage(img, fruits[i].x * cellSize, fruits[i].y * cellSize, cellSize, cellSize);
        };
        if (!img.complete) {
            img.onload = () => {
                ctx.drawImage(img, fruits[i].x * cellSize, fruits[i].y * cellSize, cellSize, cellSize);
            };
        } else {
            ctx.drawImage(img, fruits[i].x * cellSize, fruits[i].y * cellSize, cellSize, cellSize);
        }
    }
}
function drawSnake() {
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        let imgSrc;
        let isFruitSegment = false;
        // Vérifie si ce segment correspond à une position dans fruitseaten
        for (let f = 0; f < fruitseaten.length; f++) {
            if (segment.x === fruitseaten[f].x && segment.y === fruitseaten[f].y) {
                isFruitSegment = true;
                break;
            }
        }
        if (i === 0) {
            // Head
            if (direction === 'left') imgSrc = snakeImages[0];
            else if (direction === 'right') imgSrc = snakeImages[1];
            else if (direction === 'up') {
                if (snake[1] && snake[1].x < segment.x) imgSrc = snakeImages[2];
                else imgSrc = snakeImages[4];
            } else if (direction === 'down') {
                if (snake[1] && snake[1].x < segment.x) imgSrc = snakeImages[3];
                else imgSrc = snakeImages[5];
            }
        } else if (i === snake.length - 1) {
            // Tail
            const prevSegment = snake[i - 1];
            if (segment.x < prevSegment.x) imgSrc = snakeImages[18]; // End left
            else if (segment.x > prevSegment.x) imgSrc = snakeImages[19]; // End right
            else if (segment.y < prevSegment.y) imgSrc = snakeImages[20]; // End top
            else imgSrc = snakeImages[21]; // End bottom
        } else {
            // Body
            const prevSegment = snake[i - 1];
            const nextSegment = snake[i + 1];
            if (prevSegment.x === nextSegment.x) {
                imgSrc = snakeImages[7]; // Vertical
            } else if (prevSegment.y === nextSegment.y) {
                imgSrc = snakeImages[6]; // Horizontal
            } else {
                // Corners
                // Correction complète des coins
                if ((prevSegment.x < segment.x && nextSegment.y < segment.y) || (nextSegment.x < segment.x && prevSegment.y < segment.y)) {
                    imgSrc = snakeImages[10]; // Corner left-top
                } else if ((prevSegment.x < segment.x && nextSegment.y > segment.y) || (nextSegment.x < segment.x && prevSegment.y > segment.y)) {
                    imgSrc = snakeImages[11]; // Corner left-bottom
                } else if ((prevSegment.x > segment.x && nextSegment.y < segment.y) || (nextSegment.x > segment.x && prevSegment.y < segment.y)) {
                    imgSrc = snakeImages[12]; // Corner right-top
                } else if ((prevSegment.x > segment.x && nextSegment.y > segment.y) || (nextSegment.x > segment.x && prevSegment.y > segment.y)) {
                    imgSrc = snakeImages[13]; // Corner right-bottom
                }
            }
            // Si ce segment correspond à une position fruitseaten, utilise l'image -fruit
            if (isFruitSegment) {
                let fruitImgSrc = imgSrc.replace('.png', '-fruit.png');
                let testImg = new Image();
                testImg.src = fruitImgSrc;
                testImg.onload = function() {
                    imgSrc = fruitImgSrc;
                    drawSegment(imgSrc, segment.x, segment.y);
                };
                testImg.onerror = function() {
                    drawSegment(imgSrc, segment.x, segment.y);
                };
                continue;
            }
        }
        drawSegment(imgSrc, segment.x, segment.y);
    }
}
function drawSegment(imgSrc, x, y) {
    const img = new Image();
    img.src = imgSrc;
    img.onload = () => {
        ctx.drawImage(img, x * cellSize, y * cellSize, cellSize, cellSize);
    };
    if (!img.complete) {
        img.onload = () => {
            ctx.drawImage(img, x * cellSize, y * cellSize, cellSize, cellSize);
        };
    } else {
        ctx.drawImage(img, x * cellSize, y * cellSize, cellSize, cellSize);
    }
}
