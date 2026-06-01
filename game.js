const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreDisplay = document.getElementById('score-display');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreDisplay = document.getElementById('final-score');

// Game state
let frames = 0;
let score = 0;
let currentState = 'START'; // START, PLAYING, GAMEOVER

// Bird Image
const birdImg = new Image();
birdImg.src = 'assets/bird.png';
// Audio Effects
const flapSound = new Audio('assets/flap.wav');
const scoreSound = new Audio('assets/score.wav');
const hitSound = new Audio('assets/fah.mp3');

// Bird Object
const bird = {
    x: 50,
    y: 150,
    width: 34,
    height: 34,
    velocity: 0,
    gravity: 0.25,
    jump: -5.5,
    radius: 12,

    draw() {
        // Draw the custom image
        if (birdImg.complete && birdImg.naturalWidth > 0) {
            ctx.save();
            // Create a circular clipping path if you want the image to be round, 
            // since it's a square profile picture. Let's just draw it as a square/rectangle for now.
            // But we will give it a border for retro feel.
            ctx.drawImage(birdImg, this.x, this.y, this.width, this.height);
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#000';
            ctx.strokeRect(this.x, this.y, this.width, this.height);
            ctx.restore();
        } else {
            // Fallback square
            ctx.fillStyle = '#ffcc00';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    },

    update() {
        if (currentState === 'PLAYING') {
            this.velocity += this.gravity;
            this.y += this.velocity;

            // Floor collision
            if (this.y + this.height >= canvas.height - 50) { // 50 is floor height
                this.y = canvas.height - 50 - this.height;
                gameOver();
            }

            // Ceiling collision (optional, flappy bird usually lets you go above)
            if (this.y <= 0) {
                this.y = 0;
                this.velocity = 0;
            }
        } else if (currentState === 'START') {
            // Hover effect
            this.y = 150 + Math.cos(frames / 10) * 5;
        }
    },

    flap() {
        this.velocity = this.jump;
        flapSound.currentTime = 0;
        flapSound.play().catch(e => console.log(e));
    },

    reset() {
        this.y = 150;
        this.velocity = 0;
    }
};

// Pipes
const pipes = {
    items: [],
    width: 50,
    gap: 180, // Increased from 120 to make the game easier
    dx: 2,

    draw() {
        for (let i = 0; i < this.items.length; i++) {
            let p = this.items[i];
            let topYPos = p.y;
            let bottomYPos = p.y + this.gap;

            // Retro Pipe Colors
            ctx.fillStyle = '#73bf2e';
            ctx.strokeStyle = '#558022';
            ctx.lineWidth = 2;

            // Top pipe
            ctx.fillRect(p.x, 0, this.width, topYPos);
            ctx.strokeRect(p.x, 0, this.width, topYPos);
            // Top pipe cap
            ctx.fillRect(p.x - 2, topYPos - 20, this.width + 4, 20);
            ctx.strokeRect(p.x - 2, topYPos - 20, this.width + 4, 20);


            // Bottom pipe
            ctx.fillRect(p.x, bottomYPos, this.width, canvas.height - bottomYPos - 50);
            ctx.strokeRect(p.x, bottomYPos, this.width, canvas.height - bottomYPos - 50);
            // Bottom pipe cap
            ctx.fillRect(p.x - 2, bottomYPos, this.width + 4, 20);
            ctx.strokeRect(p.x - 2, bottomYPos, this.width + 4, 20);
        }
    },

    update() {
        if (currentState !== 'PLAYING') return;

        // Add new pipe every 100 frames
        if (frames % 100 === 0) {
            this.items.push({
                x: canvas.width,
                y: Math.floor(Math.random() * (canvas.height - this.gap - 100)) + 30, // Random Y for top pipe bottom
                passed: false
            });
        }

        for (let i = 0; i < this.items.length; i++) {
            let p = this.items[i];
            let bottomYPos = p.y + this.gap;

            // Move pipe
            p.x -= this.dx;

            // Collision detection
            // Check x
            if (bird.x + bird.width > p.x && bird.x < p.x + this.width) {
                // Check y (hitting top pipe or bottom pipe)
                if (bird.y < p.y || bird.y + bird.height > bottomYPos) {
                    gameOver();
                }
            }

            // Score update
            if (p.x + this.width < bird.x && !p.passed) {
                score++;
                scoreDisplay.innerText = score;
                p.passed = true;
                scoreSound.currentTime = 0;
                scoreSound.play().catch(e => console.log(e));
            }

            // Remove off-screen pipes
            if (p.x + this.width < 0) {
                this.items.shift();
                i--;
            }
        }
    },

    reset() {
        this.items = [];
    }
};

// Floor
const floor = {
    height: 50,
    draw() {
        ctx.fillStyle = '#ded895';
        ctx.fillRect(0, canvas.height - this.height, canvas.width, this.height);

        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height - this.height);
        ctx.lineTo(canvas.width, canvas.height - this.height);
        ctx.stroke();
    }
}

function gameOver() {
    hitSound.currentTime = 0;
    hitSound.play().catch(e => console.log(e)); // Catch error in case it overlaps weirdly or browser blocks it
    currentState = 'GAMEOVER';
    finalScoreDisplay.innerText = score;
    gameOverScreen.classList.add('active');
}

function resetGame() {
    bird.reset();
    pipes.reset();
    score = 0;
    scoreDisplay.innerText = score;
    frames = 0;
    gameOverScreen.classList.remove('active');
}

function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background (Sky is in CSS, but we could draw clouds here)

    pipes.draw();
    floor.draw();
    bird.draw();
}

function update() {
    bird.update();
    pipes.update();
}

function loop() {
    update();
    draw();
    frames++;
    requestAnimationFrame(loop);
}

// Input handling
function handleInput() {
    if (currentState === 'START') {
        currentState = 'PLAYING';
        startScreen.classList.remove('active');
        bird.flap();
    } else if (currentState === 'PLAYING') {
        bird.flap();
    } else if (currentState === 'GAMEOVER') {
        resetGame();
        currentState = 'START';
        startScreen.classList.add('active');
    }
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        handleInput();
    }
});

window.addEventListener('mousedown', () => {
    handleInput();
});

window.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevent zooming/scrolling
    handleInput();
});

// Start the game loop
loop();
