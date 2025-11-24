// Главный файл инициализации игры
document.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById('gameCanvas');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    const scoreElement = document.getElementById('score');
    const levelElement = document.getElementById('level');
    
    let game = new Game(canvas, scoreElement, levelElement);
    
    // Обработчики кнопок
    startBtn.addEventListener('click', () => {
        game.start();
        startBtn.disabled = true;
        pauseBtn.disabled = false;
    });
    
    pauseBtn.addEventListener('click', () => {
        if (game.paused) {
            game.resume();
            pauseBtn.textContent = 'Пауза';
        } else {
            game.pause();
            pauseBtn.textContent = 'Продолжить';
        }
    });
    
    restartBtn.addEventListener('click', () => {
        // Полностью пересоздаем игру
        game = new Game(canvas, scoreElement, levelElement);
        game.start();
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.textContent = 'Пауза';
    });
});