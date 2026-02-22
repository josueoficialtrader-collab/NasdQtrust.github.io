document.addEventListener('DOMContentLoaded', () => {
    // Canvas Background Setup
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');

    let width, height;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    // Particles Data
    const particles = [];
    const particleCount = 60;

    // Candlesticks Data
    const candlesticks = [];
    const candleCount = 15;
    const colors = ['#00ff3c', '#ff0d3b']; // Green (up), Red (down)

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
        }

        update() {
            this.x += this.speedX;
            this.y -= this.speedY; // Float upwards slightly by default

            // Wrap around edges
            if (this.x > width) this.x = 0;
            if (this.x < 0) this.x = width;
            if (this.y > height) this.y = 0;
            if (this.y < 0) this.y = height;
        }

        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();

            // Neon Glow
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ffffff';
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    class Candlestick {
        constructor(index) {
            this.index = index;
            this.reset();
            // Stagger start positions
            this.x = (width / candleCount) * index + (width / candleCount) / 2;
        }

        reset() {
            this.targetHeight = Math.random() * 100 + 20;
            this.currentHeight = this.targetHeight;
            this.y = Math.random() * (height * 0.6) + height * 0.2;
            this.isUp = Math.random() > 0.4; // Biased towards growth
            this.color = this.isUp ? colors[0] : colors[1];
            this.wickLength = Math.random() * 40 + 10;
            this.speed = Math.random() * 0.05 + 0.01;
            this.phase = Math.random() * Math.PI * 2;
        }

        update() {
            this.phase += this.speed;
            // Oscillate height slightly over time
            this.currentHeight = this.targetHeight + Math.sin(this.phase) * 20;

            // Occasionally reset to simulate new data
            if (Math.random() < 0.001) {
                this.reset();
            }
        }

        draw() {
            const w = 8;
            ctx.fillStyle = this.color;
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;

            // Glow
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;

            // Draw Wick
            ctx.beginPath();
            ctx.moveTo(this.x, this.y - this.wickLength / 2);
            ctx.lineTo(this.x, this.y + this.currentHeight + this.wickLength / 2);
            ctx.stroke();

            // Draw Body
            ctx.fillRect(this.x - w / 2, this.y, w, this.currentHeight);

            ctx.shadowBlur = 0;
        }
    }

    // Initialize Arrays
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    for (let i = 0; i < candleCount; i++) {
        candlesticks.push(new Candlestick(i));
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, width, height);

        // Draw faint grid lines (Nasdaq tech feel)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < height; i += 50) {
            ctx.moveTo(0, i);
            ctx.lineTo(width, i);
        }
        for (let i = 0; i < width; i += 50) {
            ctx.moveTo(i, 0);
            ctx.lineTo(i, height);
        }
        ctx.stroke();

        // Update & Draw Background Candlesticks with low opacity
        ctx.globalAlpha = 0.15;
        candlesticks.forEach(candle => {
            // Update X in case window was resized
            candle.x = (width / candleCount) * candle.index + (width / candleCount) / 2;
            candle.update();
            candle.draw();
        });
        ctx.globalAlpha = 1;

        // Draw connecting line between candlesticks resembling a trend line
        ctx.beginPath();
        ctx.strokeStyle = `rgba(255, 255, 255, 0.2)`;
        ctx.lineWidth = 2;
        candlesticks.forEach((candle, i) => {
            const connectY = candle.isUp ? candle.y : candle.y + candle.currentHeight;
            if (i === 0) {
                ctx.moveTo(candle.x, connectY);
            } else {
                ctx.lineTo(candle.x, connectY);
            }
        });
        ctx.stroke();

        // Update & Draw Particles
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });

        requestAnimationFrame(animate);
    }

    animate();

    // Copy to clipboard functionality
    const copyBtn = document.getElementById('copy-btn');
    const tokenId = document.getElementById('token-id');

    copyBtn.addEventListener('click', () => {
        const text = tokenId.innerText;
        navigator.clipboard.writeText(text).then(() => {
            // Visual feedback
            const icon = copyBtn.querySelector('i');
            icon.classList.remove('fa-copy', 'fa-regular');
            icon.classList.add('fa-check', 'fa-solid');
            icon.style.color = '#00ff3c';

            setTimeout(() => {
                icon.classList.remove('fa-check', 'fa-solid');
                icon.classList.add('fa-copy', 'fa-regular');
                icon.style.color = '';
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    });
});
