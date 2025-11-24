// Основной класс игры
class Game {
    constructor(canvas, scoreElement, levelElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.scoreElement = scoreElement;
        this.levelElement = levelElement;
        
        this.width = canvas.width;
        this.height = canvas.height;
        
        // Игровые объекты
        this.player = new Player(this.width, this.height);
        this.platforms = [];
        this.coins = [];
        this.deathPlatforms = []; // Опасные платформы
        
        // Системы
        this.inputHandler = new InputHandler();
        this.collision = new Collision();
        
        // Состояние игры
        this.score = 0;
        this.level = 1;
        this.gameOver = false;
        this.paused = true;
        this.lastTime = 0;
        this.animationId = null;
        
        // Инициализация уровня
        this.createLevel();
        this.updateUI();
        
        // Первоначальная отрисовка
        this.render();
    }
    
    createLevel() {
        this.platforms = [];
        this.coins = [];
        this.deathPlatforms = [];
        
        // Основная платформа (земля) - всегда безопасная
        this.platforms.push(new Platform(0, this.height - 50, this.width, 50));
        
        // Базовые платформы для всех уровней
        const basePlatformPositions = [
            [100, 420, 200, 20],
            [400, 380, 150, 20],
            [200, 340, 200, 20],
            [500, 300, 150, 20],
            [100, 260, 200, 20],
            [350, 220, 150, 20]
        ];
        
        basePlatformPositions.forEach(pos => {
            this.platforms.push(new Platform(...pos));
        });
        
        // Добавляем особенности в зависимости от уровня
        this.addLevelFeatures();
        
        // Генерация монет
        this.generateCoins();
        
        // Сброс позиции игрока
        this.player.reset();
        this.player.x = 150;
        this.player.y = 390;
        this.player.velocityY = 0;
        this.player.isOnGround = true;
    }
    
    addLevelFeatures() {
        switch(this.level) {
            case 1:
                // Уровень 1: базовый, 8 монет
                break;
                
            case 2:
                // Уровень 2: больше монет
                this.addExtraCoins(4); // +4 монеты = 12 всего
                break;
                
            case 3:
                // Уровень 3: появляются опасные платформы
                this.addDeathPlatforms(2);
                break;
                
            case 4:
                // Уровень 4: еще больше монет и опасных платформ
                this.addExtraCoins(6); // +6 монет = 14 всего
                this.addDeathPlatforms(3);
                break;
                
            case 5:
                // Уровень 5: сложная комбинация
                this.addExtraCoins(8); // +8 монет = 16 всего
                this.addDeathPlatforms(4);
                this.addMovingPlatforms(2);
                break;
                
            default:
                // Для уровней выше 5: увеличиваем сложность
                const extraLevels = this.level - 5;
                this.addExtraCoins(8 + extraLevels * 2);
                this.addDeathPlatforms(4 + Math.floor(extraLevels / 2));
                this.addMovingPlatforms(2 + Math.floor(extraLevels / 3));
                break;
        }
    }
    
    addExtraCoins(count) {
        // Добавляем дополнительные монеты
        for (let i = 0; i < count; i++) {
            const coin = this.generateSafeCoin();
            if (coin) {
                this.coins.push(coin);
            }
        }
    }
    
    addDeathPlatforms(count) {
        // Добавляем опасные платформы (красные)
        const deathPlatformPositions = [
            [300, 400, 100, 15],  // Нижняя опасная платформа
            [600, 320, 120, 15],  // Средняя опасная платформа  
            [150, 240, 80, 15],   // Верхняя опасная платформа
            [450, 180, 100, 15],  // Еще одна верхняя
            [50, 300, 90, 15]     // Левая опасная платформа
        ];
        
        for (let i = 0; i < count && i < deathPlatformPositions.length; i++) {
            const pos = deathPlatformPositions[i];
            this.deathPlatforms.push({
                x: pos[0],
                y: pos[1],
                width: pos[2],
                height: pos[3],
                color: '#FF0000'
            });
        }
    }
    
    addMovingPlatforms(count) {
        // Добавляем движущиеся платформы (для уровней 5+)
        for (let i = 0; i < count; i++) {
            this.platforms.push({
                x: 100 + i * 200,
                y: 300 + Math.sin(i) * 50,
                width: 120,
                height: 15,
                speed: 1 + i * 0.5,
                startX: 100 + i * 200,
                range: 150,
                isMoving: true
            });
        }
    }
    
    generateCoins() {
        this.coins = [];
        let coinsToGenerate = 8; // Базовое количество монет
        
        // Увеличиваем количество монет в зависимости от уровня
        if (this.level >= 2) coinsToGenerate += 4;
        if (this.level >= 4) coinsToGenerate += 2;
        if (this.level >= 5) coinsToGenerate += 2;
        
        let attempts = 0;
        const maxAttempts = 200;
        
        while (this.coins.length < coinsToGenerate && attempts < maxAttempts) {
            attempts++;
            const coin = this.generateSafeCoin();
            if (coin) {
                this.coins.push(coin);
            }
        }
        
        // Если не удалось сгенерировать все монеты, добавляем оставшиеся в безопасные зоны
        if (this.coins.length < coinsToGenerate) {
            console.log(`Сгенерировано ${this.coins.length} из ${coinsToGenerate} монет`);
            this.addRemainingCoins(coinsToGenerate - this.coins.length);
        }
    }
    
    generateSafeCoin() {
        const coin = {
            x: 50 + Math.random() * (this.width - 100),
            y: 100 + Math.random() * (this.height - 200),
            width: 15,
            height: 15,
            collected: false
        };
        
        // Проверяем, не пересекается ли монета с платформами
        for (let platform of this.platforms) {
            if (this.coinIntersectsWithPlatform(coin, platform)) {
                return null;
            }
        }
        
        // Проверяем, не пересекается ли монета с опасными платформами
        for (let deathPlatform of this.deathPlatforms) {
            if (this.coinIntersectsWithPlatform(coin, deathPlatform)) {
                return null;
            }
        }
        
        return coin;
    }
    
    coinIntersectsWithPlatform(coin, platform) {
        return coin.x < platform.x + platform.width &&
               coin.x + coin.width > platform.x &&
               coin.y < platform.y + platform.height &&
               coin.y + coin.height > platform.y;
    }
    
    addRemainingCoins(count) {
        const safeZones = [
            { x: 50, y: 150, width: 50, height: 100 },
            { x: 300, y: 320, width: 80, height: 50 },
            { x: 650, y: 250, width: 100, height: 80 },
            { x: 200, y: 180, width: 100, height: 60 },
            { x: 550, y: 150, width: 80, height: 70 }
        ];
        
        for (let i = 0; i < count && i < safeZones.length; i++) {
            const zone = safeZones[i];
            const coin = {
                x: zone.x + Math.random() * (zone.width - 15),
                y: zone.y + Math.random() * (zone.height - 15),
                width: 15,
                height: 15,
                collected: false
            };
            this.coins.push(coin);
        }
    }
    
    updateMovingPlatforms(deltaTime) {
        // Обновляем позиции движущихся платформ
        for (let platform of this.platforms) {
            if (platform.isMoving) {
                platform.x = platform.startX + Math.sin(Date.now() * 0.001 * platform.speed) * platform.range;
            }
        }
    }
    
    checkDeathPlatformCollision() {
        // Проверяем столкновение с опасными платформами
        for (let deathPlatform of this.deathPlatforms) {
            if (this.collision.checkRectRect(this.player, deathPlatform)) {
                return true;
            }
        }
        return false;
    }
    
    start() {
        console.log('Game started');
        this.gameOver = false;
        this.paused = false;
        this.lastTime = performance.now();
        
        this.player.x = 150;
        this.player.y = 390;
        this.player.velocityY = 0;
        this.player.isOnGround = true;
        this.player.jumpsAvailable = this.player.maxJumps;
        
        this.gameLoop();
    }
    
    pause() {
        console.log('Game paused');
        this.paused = true;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    resume() {
        console.log('Game resumed');
        this.paused = false;
        this.lastTime = performance.now();
        this.gameLoop();
    }
    
    restart() {
        console.log('Game restarted');
        this.score = 0;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        this.updateUI();
        this.createLevel();
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.lastTime = performance.now();
        this.gameLoop();
    }
    
    gameLoop(currentTime = 0) {
        if (this.paused || this.gameOver) {
            return;
        }
        
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
        
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        const clampedDeltaTime = Math.min(deltaTime, 0.1);
        
        this.update(clampedDeltaTime);
        this.render();
    }
    
    update(deltaTime) {
        // Обновление движущихся платформ
        this.updateMovingPlatforms(deltaTime);
        
        // Обновление игрока
        this.player.update(deltaTime, this.inputHandler.keys, this.platforms);
        
        // Проверка коллизий с монетами
        this.coins.forEach(coin => {
            if (!coin.collected && this.collision.checkRectRect(this.player, coin)) {
                coin.collected = true;
                this.score += 100;
                this.updateUI();
            }
        });
        
        // Проверка столкновения с опасными платформами
        if (this.checkDeathPlatformCollision()) {
            this.gameOver = true;
            console.log('Game over - touched death platform');
        }
        
        // Проверка завершения уровня
        const allCoinsCollected = this.coins.every(coin => coin.collected);
        if (allCoinsCollected) {
            this.level++;
            this.updateUI();
            this.createLevel();
        }
        
        // Проверка проигрыша (падение за экран)
        if (this.player.y > this.height + 100) {
            this.gameOver = true;
            console.log('Game over - player fell');
        }
    }
    
    render() {
        // Очистка canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Отрисовка фона
        this.drawBackground();
        
        // Отрисовка опасных платформ (красные)
        this.deathPlatforms.forEach(platform => {
            this.ctx.fillStyle = platform.color || '#FF0000';
            this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // Череп на опасных платформах
            this.ctx.fillStyle = 'white';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('☠', platform.x + platform.width/2, platform.y + platform.height/2 + 4);
        });
        
        // Отрисовка обычных платформ
        this.platforms.forEach(platform => {
            if (platform.isMoving) {
                // Движущиеся платформы (синие)
                this.ctx.fillStyle = '#4169E1';
            } else {
                // Обычные платформы (коричневые)
                this.ctx.fillStyle = '#8B4513';
            }
            this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // Текстура платформы
            this.ctx.fillStyle = platform.isMoving ? '#6495ED' : '#A0522D';
            for (let i = 0; i < platform.width; i += 10) {
                this.ctx.fillRect(platform.x + i, platform.y, 5, platform.height);
            }
        });
        
        // Отрисовка монет
        this.coins.forEach(coin => {
            if (!coin.collected) {
                this.ctx.fillStyle = 'gold';
                this.ctx.beginPath();
                this.ctx.arc(coin.x + coin.width/2, coin.y + coin.height/2, coin.width/2, 0, Math.PI * 2);
                this.ctx.fill();
                
                this.ctx.fillStyle = 'white';
                this.ctx.beginPath();
                this.ctx.arc(coin.x + coin.width/3, coin.y + coin.height/3, 3, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
        
        // Отрисовка игрока
        this.player.draw(this.ctx);
        
        // Отрисовка счета и уровня
        this.ctx.fillStyle = 'black';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`Очки: ${this.score}`, 10, 20);
        this.ctx.fillText(`Уровень: ${this.level}`, 10, 40);
        this.ctx.fillText(`Монет: ${this.coins.filter(c => !c.collected).length}/${this.coins.length}`, 10, 60);
        
        // Отрисовка предупреждения об опасных платформах (для уровня 3+)
        if (this.level >= 3 && this.deathPlatforms.length > 0) {
            this.ctx.fillStyle = 'red';
            this.ctx.font = '14px Arial';
            this.ctx.fillText('Осторожно: красные платформы убивают!', 10, 80);
        }
        
        // Отрисовка сообщений
        if (this.paused && !this.gameOver) {
            this.renderStartMessage();
        }
        
        if (this.gameOver) {
            this.renderGameOver();
        }
    }
    
    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        
        // Меняем фон в зависимости от уровня
        if (this.level <= 2) {
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(1, '#98FB98');
        } else if (this.level <= 4) {
            gradient.addColorStop(0, '#FFA500');
            gradient.addColorStop(1, '#FFD700');
        } else {
            gradient.addColorStop(0, '#8A2BE2');
            gradient.addColorStop(1, '#FF69B4');
        }
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Облака
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.drawCloud(100, 50, 60);
        this.drawCloud(300, 80, 40);
        this.drawCloud(600, 60, 50);
    }
    
    drawCloud(x, y, size) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.3, y - size * 0.2, size * 0.4, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.6, y, size * 0.5, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    renderStartMessage() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = 'white';
        this.ctx.font = '36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('ПЛАТФОРМЕР', this.width / 2, this.height / 2 - 60);
        
        this.ctx.font = '20px Arial';
        this.ctx.fillText(`Уровень ${this.level}`, this.width / 2, this.height / 2 - 20);
        
        // Описание особенностей уровня
        let features = 'Особенности уровня:';
        if (this.level >= 2) features += ' больше монет';
        if (this.level >= 3) features += ', опасные платформы';
        if (this.level >= 5) features += ', движущиеся платформы';
        
        this.ctx.font = '16px Arial';
        this.ctx.fillText(features, this.width / 2, this.height / 2 + 10);
        this.ctx.fillText('Нажмите "Старт" чтобы начать игру', this.width / 2, this.height / 2 + 40);
        this.ctx.fillText('Управление: ← → для движения, SPACE для прыжка (2 прыжка!)', this.width / 2, this.height / 2 + 70);
    }
    
    renderGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = 'white';
        this.ctx.font = '36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Игра Окончена!', this.width / 2, this.height / 2 - 30);
        this.ctx.font = '24px Arial';
        this.ctx.fillText(`Финальный счет: ${this.score}`, this.width / 2, this.height / 2 + 20);
        this.ctx.fillText(`Достигнут уровень: ${this.level}`, this.width / 2, this.height / 2 + 50);
        this.ctx.fillText('Нажмите "Рестарт" для новой игры', this.width / 2, this.height / 2 + 90);
    }
    
    updateUI() {
        this.scoreElement.textContent = this.score;
        this.levelElement.textContent = this.level;
    }
}