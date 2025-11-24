// Обработчик ввода
class InputHandler {
    constructor() {
        this.keys = {};
        
        document.addEventListener('keydown', (event) => {
            this.keys[event.code] = true;
        });
        
        document.addEventListener('keyup', (event) => {
            this.keys[event.code] = false;
        });
        
        // Предотвращение стандартного поведения для пробела и стрелок
        document.addEventListener('keydown', (event) => {
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyD'].includes(event.code)) {
                event.preventDefault();
            }
        });
        
        // Обработка потери фокуса
        window.addEventListener('blur', () => {
            this.keys = {};
        });
    }
}