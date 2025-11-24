// Класс игрока
class Player {
    constructor(gameWidth, gameHeight) {
        this.width = 30;
        this.height = 50;
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        
        // Физика
        this.gravity = 800;
        this.jumpForce = -420; // Увеличил силу прыжка
        this.moveSpeed = 300;
        this.maxFallSpeed = 800;
        
        // Двойной прыжок
        this.jumpsAvailable = 2;
        this.maxJumps = 2;
        
        this.reset();
    }
    
    reset() {
        this.x = 150;
        this.y = 350;
        this.velocityX = 0;
        this.velocityY = 0;
        this.isOnGround = true;
        this.color = '#FF6B6B';
        this.facingRight = true;
        this.jumpsAvailable = this.maxJumps;
    }
    
    update(deltaTime, keys, platforms) {
        // Сохраняем старую позицию для коллизий
        const oldX = this.x;
        const oldY = this.y;
        
        // Движение по горизонтали
        this.velocityX = 0;
        if (keys['ArrowLeft'] || keys['KeyA']) {
            this.velocityX = -this.moveSpeed;
            this.facingRight = false;
        }
        if (keys['ArrowRight'] || keys['KeyD']) {
            this.velocityX = this.moveSpeed;
            this.facingRight = true;
        }
        
        // Прыжок (двойной прыжок)
        if ((keys['Space'] || keys['KeyW'] || keys['ArrowUp']) && this.jumpsAvailable > 0) {
            // Проверяем, что не нажимали прыжок в предыдущем кадре
            if (!this.jumpPressed) {
                this.velocityY = this.jumpForce;
                this.jumpsAvailable--;
                this.isOnGround = false;
                this.jumpPressed = true;
            }
        } else {
            this.jumpPressed = false;
        }
        
        // Применение гравитации
        if (!this.isOnGround) {
            this.velocityY += this.gravity * deltaTime;
        }
        
        // Ограничение скорости падения
        if (this.velocityY > this.maxFallSpeed) {
            this.velocityY = this.maxFallSpeed;
        }
        
        // Обновление позиции по X
        this.x += this.velocityX * deltaTime;
        
        // Границы экрана по горизонтали
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.gameWidth) {
            this.x = this.gameWidth - this.width;
        }
        
        // Обновление позиции по Y
        this.y += this.velocityY * deltaTime;
        
        // Проверка коллизий с платформами
        this.isOnGround = false;
        
        for (let platform of platforms) {
            if (this.checkCollision(platform)) {
                // Определяем направление коллизии
                const bottomCollision = oldY + this.height <= platform.y;
                const topCollision = oldY >= platform.y + platform.height;
                const rightCollision = oldX + this.width <= platform.x;
                const leftCollision = oldX >= platform.x + platform.width;
                
                // Коллизия сверху (стоим на платформе)
                if (bottomCollision && this.velocityY >= 0) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.isOnGround = true;
                    this.jumpsAvailable = this.maxJumps; // Восстанавливаем прыжки при приземлении
                }
                // Коллизия снизу (ударились головой)
                else if (topCollision && this.velocityY <= 0) {
                    this.y = platform.y + platform.height;
                    this.velocityY = 0;
                }
                // Коллизия справа
                else if (rightCollision) {
                    this.x = platform.x - this.width;
                }
                // Коллизия слева
                else if (leftCollision) {
                    this.x = platform.x + platform.width;
                }
            }
        }
        
        // Восстанавливаем прыжки при приземлении на землю
        if (this.isOnGround) {
            this.jumpsAvailable = this.maxJumps;
        }
    }
    
    checkCollision(platform) {
        return this.x < platform.x + platform.width &&
               this.x + this.width > platform.x &&
               this.y < platform.y + platform.height &&
               this.y + this.height > platform.y;
    }
    
    draw(ctx) {
        // Тело игрока
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Голова
        ctx.fillStyle = '#FF8E8E';
        ctx.fillRect(this.x + 5, this.y - 10, this.width - 10, 10);
        
        // Глаза
        ctx.fillStyle = 'black';
        const eyeOffset = this.facingRight ? 10 : 5;
        ctx.fillRect(this.x + eyeOffset, this.y + 10, 5, 5);
        ctx.fillRect(this.x + this.width - eyeOffset - 5, this.y + 10, 5, 5);
        
        // Индикатор прыжков (маленькие точки)
        ctx.fillStyle = 'blue';
        for (let i = 0; i < this.jumpsAvailable; i++) {
            ctx.fillRect(this.x + 5 + i * 8, this.y - 20, 5, 5);
        }
        
        // Ноги
        if (this.velocityX !== 0 && this.isOnGround) {
            const legPosition = Math.sin(Date.now() * 0.01) * 5;
            ctx.fillRect(this.x + 5, this.y + this.height - 10, 5, 10 + legPosition);
            ctx.fillRect(this.x + this.width - 10, this.y + this.height - 10, 5, 10 - legPosition);
        } else {
            ctx.fillRect(this.x + 5, this.y + this.height - 10, 5, 10);
            ctx.fillRect(this.x + this.width - 10, this.y + this.height - 10, 5, 10);
        }
    }
}