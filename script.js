// ==========================================
// CIRCUIT BOARD BACKGROUND
// ==========================================
class CircuitBoard {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.nodes = [];
        this.connections = [];
        this.resize();
        this.init();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        const spacing = 80;
        const cols = Math.ceil(this.canvas.width / spacing) + 1;
        const rows = Math.ceil(this.canvas.height / spacing) + 1;

        this.nodes = [];
        this.connections = [];

        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                if (Math.random() > 0.6) {
                    const node = {
                        x: i * spacing + (Math.random() - 0.5) * 20,
                        y: j * spacing + (Math.random() - 0.5) * 20,
                        radius: Math.random() * 2 + 1,
                        pulse: Math.random() * Math.PI * 2,
                        speed: Math.random() * 0.02 + 0.005
                    };
                    this.nodes.push(node);
                }
            }
        }

        // Create connections between nearby nodes
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const dx = this.nodes[i].x - this.nodes[j].x;
                const dy = this.nodes[i].y - this.nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < spacing * 1.8 && Math.random() > 0.5) {
                    this.connections.push({
                        from: this.nodes[i],
                        to: this.nodes[j],
                        progress: 0,
                        speed: Math.random() * 0.003 + 0.001,
                        active: Math.random() > 0.7
                    });
                }
            }
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw connections
        this.connections.forEach(conn => {
            this.ctx.beginPath();
            // Draw right-angle traces like PCB
            const midX = conn.from.x;
            const midY = conn.to.y;
            this.ctx.moveTo(conn.from.x, conn.from.y);
            this.ctx.lineTo(midX, midY);
            this.ctx.lineTo(conn.to.x, conn.to.y);
            this.ctx.strokeStyle = 'rgba(0, 255, 136, 0.06)';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();

            // Animated signal pulse
            if (conn.active) {
                conn.progress += conn.speed;
                if (conn.progress > 1) conn.progress = 0;

                const t = conn.progress;
                let px, py;
                if (t < 0.5) {
                    px = conn.from.x;
                    py = conn.from.y + (midY - conn.from.y) * (t * 2);
                } else {
                    px = midX + (conn.to.x - midX) * ((t - 0.5) * 2);
                    py = midY;
                }

                this.ctx.beginPath();
                this.ctx.arc(px, py, 2, 0, Math.PI * 2);
                this.ctx.fillStyle = 'rgba(0, 255, 136, 0.4)';
                this.ctx.fill();
            }
        });

        // Draw nodes
        this.nodes.forEach(node => {
            node.pulse += node.speed;
            const alpha = 0.15 + Math.sin(node.pulse) * 0.1;

            // Node dot
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(0, 255, 136, ${alpha})`;
            this.ctx.fill();

            // Square pad around some nodes
            if (node.radius > 2) {
                this.ctx.strokeStyle = `rgba(0, 255, 136, ${alpha * 0.5})`;
                this.ctx.strokeRect(node.x - 4, node.y - 4, 8, 8);
            }
        });

        requestAnimationFrame(() => this.draw());
    }

    start() {
        this.draw();
    }
}

// ==========================================
// OSCILLOSCOPE
// ==========================================
const OSC_SCREEN_DELAY = 5000;
const OSC_SCREEN_ORDER = ['waveform', 'lissajous', 'logic'];
const OSC_SCREEN_LABELS = {
    waveform: 'SIGNAL ANALYSIS',
    lissajous: 'X-Y LISSAJOUS',
    logic: 'LOGIC ANALYZER'
};

class Oscilloscope {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.time = 0;
        this.screen = 'waveform';
        this.paused = false;
        this.switchInterval = null;
        this.label = canvas.parentElement.querySelector('.osc-label');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.bindHover();
    }

    resize() {
        const parent = this.canvas.parentElement;
        this.canvas.width = parent.offsetWidth;
        this.canvas.height = parent.offsetHeight;
    }

    bindHover() {
        const wrapper = this.canvas.parentElement;
        wrapper.addEventListener('mouseenter', () => {
            this.paused = true;
            clearInterval(this.switchInterval);
        });
        wrapper.addEventListener('mouseleave', () => {
            this.paused = false;
            this.startScreenTimer();
        });
    }

    startScreenTimer() {
        clearInterval(this.switchInterval);
        this.switchInterval = setInterval(() => this.switchScreen(), OSC_SCREEN_DELAY);
    }

    switchScreen() {
        const nextIndex = (OSC_SCREEN_ORDER.indexOf(this.screen) + 1) % OSC_SCREEN_ORDER.length;
        this.screen = OSC_SCREEN_ORDER[nextIndex];
        if (this.label) {
            this.label.textContent = OSC_SCREEN_LABELS[this.screen];
        }
    }

    drawGrid() {
        const { ctx, canvas } = this;
        const w = canvas.width;
        const h = canvas.height;

        ctx.fillStyle = 'rgba(10, 10, 15, 0.15)';
        ctx.fillRect(0, 0, w, h);

        // Grid
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.05)';
        ctx.lineWidth = 0.5;
        const gridSize = 30;
        for (let x = 0; x < w; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 0; y < h; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // Center lines
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.12)';
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(w / 2, 0);
        ctx.lineTo(w / 2, h);
        ctx.stroke();
    }

    drawWaveform() {
        const { ctx, canvas } = this;
        const w = canvas.width;
        const h = canvas.height;

        this.drawGrid();

        // Signal 1 - Main sine wave
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.8)';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
        ctx.shadowBlur = 10;
        for (let x = 0; x < w; x++) {
            const t = (x / w) * Math.PI * 6 + this.time;
            const y = h / 2 + Math.sin(t) * (h * 0.25) * Math.cos(this.time * 0.3);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Signal 2 - Secondary wave
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(68, 136, 255, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = 'rgba(68, 136, 255, 0.3)';
        ctx.shadowBlur = 8;
        for (let x = 0; x < w; x++) {
            const t = (x / w) * Math.PI * 4 + this.time * 0.7;
            const y = h / 2 + Math.sin(t) * (h * 0.15) + Math.cos(t * 2.5) * (h * 0.05);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Signal 3 - Pulse/Square wave
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(136, 68, 255, 0.35)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x++) {
            const t = (x / w) * Math.PI * 8 + this.time * 1.2;
            const raw = Math.sin(t);
            const y = h / 2 + (raw > 0 ? 1 : -1) * (h * 0.12);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Readout text (right-aligned)
        ctx.fillStyle = 'rgba(0, 255, 136, 0.5)';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`FREQ: ${(Math.sin(this.time * 0.5) * 50 + 100).toFixed(1)} MHz`, w - 10, 20);
        ctx.fillText(`AMP: ${(Math.cos(this.time * 0.3) * 0.5 + 1).toFixed(2)} V`, w - 10, 35);
        ctx.fillStyle = 'rgba(68, 136, 255, 0.5)';
        ctx.fillText(`CH2: ${(Math.sin(this.time * 0.7) * 30 + 60).toFixed(1)} MHz`, w - 10, 50);
        ctx.textAlign = 'left';

        // Marker
        const markerX = ((this.time * 20) % w);
        ctx.strokeStyle = 'rgba(255, 204, 68, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(markerX, 0);
        ctx.lineTo(markerX, h);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    drawLissajous() {
        const { ctx, canvas } = this;
        const w = canvas.width;
        const h = canvas.height;

        this.drawGrid();

        const cx = w / 2;
        const cy = h / 2;
        const Rx = w * 0.32;
        const Ry = h * 0.32;
        // Frequency ratio and phase drift continuously so the pattern never settles
        const freqX = 3 + Math.sin(this.time * 0.15) * 1.5;
        const freqY = 2 + Math.cos(this.time * 0.11) * 1.2;
        const phase = this.time * 0.4;

        ctx.beginPath();
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.8)';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
        ctx.shadowBlur = 10;
        const steps = 500;
        for (let i = 0; i <= steps; i++) {
            const t = (i / steps) * Math.PI * 2;
            const x = cx + Math.sin(freqX * t + phase) * Rx;
            const y = cy + Math.sin(freqY * t) * Ry;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Bright tracer dot riding the curve
        const tt = (this.time * 0.6) % (Math.PI * 2);
        const dotX = cx + Math.sin(freqX * tt + phase) * Rx;
        const dotY = cy + Math.sin(freqY * tt) * Ry;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 204, 68, 0.9)';
        ctx.shadowColor = 'rgba(255, 204, 68, 0.8)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Readout text (right-aligned)
        ctx.fillStyle = 'rgba(0, 255, 136, 0.5)';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`X-FREQ: ${freqX.toFixed(2)}`, w - 10, 20);
        ctx.fillText(`Y-FREQ: ${freqY.toFixed(2)}`, w - 10, 35);
        ctx.fillStyle = 'rgba(68, 136, 255, 0.5)';
        ctx.fillText(`PHASE: ${(phase % (Math.PI * 2)).toFixed(2)} rad`, w - 10, 50);
        ctx.textAlign = 'left';
    }

    drawLogicAnalyzer() {
        const { ctx, canvas } = this;
        const w = canvas.width;
        const h = canvas.height;

        this.drawGrid();

        const bitPx = 26;
        const bitsPerByte = 8;
        const gapBits = 3;
        const frameBits = bitsPerByte + gapBits;
        const framePx = frameBits * bitPx;
        const scrollOffset = this.time * 50;

        const laneHeight = h * 0.11;
        const lanes = [
            { label: 'CS', y: h * 0.36, color: 'rgba(255, 204, 68, 0.85)' },
            { label: 'SCLK', y: h * 0.55, color: 'rgba(68, 136, 255, 0.85)' },
            { label: 'MOSI', y: h * 0.74, color: 'rgba(0, 255, 136, 0.85)' }
        ];

        // Deterministic byte value per burst, so decoded hex stays stable as it scrolls
        const byteForFrame = (frameIndex) => {
            const s = Math.sin(frameIndex * 12.9898) * 43758.5453;
            return Math.floor((s - Math.floor(s)) * 256) & 0xFF;
        };

        const csPath = [];
        const sclkPath = [];
        const mosiPath = [];
        for (let x = 0; x <= w; x++) {
            const t = x + scrollOffset;
            const frameIndex = Math.floor(t / framePx);
            const posInFrame = t - frameIndex * framePx;
            const bitSlot = Math.floor(posInFrame / bitPx);
            const inByte = bitSlot < bitsPerByte;

            csPath.push(inByte ? 0 : 1);

            let clockHigh = false;
            if (inByte) {
                const posInBit = posInFrame - bitSlot * bitPx;
                clockHigh = posInBit < bitPx * 0.5;
            }
            sclkPath.push(clockHigh ? 1 : 0);

            let bitVal = 0;
            if (inByte) {
                const byteValue = byteForFrame(frameIndex);
                bitVal = (byteValue >> (7 - bitSlot)) & 1;
            }
            mosiPath.push(bitVal);
        }

        const drawDigitalTrace = (path, y, color) => {
            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.8;
            ctx.shadowColor = color;
            ctx.shadowBlur = 6;
            for (let x = 0; x < path.length; x++) {
                const level = y - path[x] * laneHeight;
                if (x === 0) {
                    ctx.moveTo(x, level);
                } else {
                    const prevLevel = y - path[x - 1] * laneHeight;
                    if (level !== prevLevel) ctx.lineTo(x, prevLevel);
                    ctx.lineTo(x, level);
                }
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
        };

        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        lanes.forEach(lane => {
            ctx.fillStyle = lane.color;
            ctx.fillText(lane.label, 8, lane.y - laneHeight - 4);
        });

        drawDigitalTrace(csPath, lanes[0].y, lanes[0].color);
        drawDigitalTrace(sclkPath, lanes[1].y, lanes[1].color);
        drawDigitalTrace(mosiPath, lanes[2].y, lanes[2].color);

        // Decoded hex byte under MOSI, once per completed burst
        ctx.textAlign = 'center';
        const firstFrame = Math.floor(scrollOffset / framePx) - 1;
        const lastFrame = Math.floor((w + scrollOffset) / framePx) + 1;
        for (let f = firstFrame; f <= lastFrame; f++) {
            const byteCenterX = f * framePx - scrollOffset + (bitsPerByte * bitPx) / 2;
            if (byteCenterX < 0 || byteCenterX > w) continue;
            const byteValue = byteForFrame(f);
            ctx.fillStyle = 'rgba(0, 255, 136, 0.6)';
            ctx.fillText('0x' + byteValue.toString(16).toUpperCase().padStart(2, '0'), byteCenterX, lanes[2].y + 22);
        }

        // Readout text (right-aligned)
        ctx.fillStyle = 'rgba(0, 255, 136, 0.5)';
        ctx.textAlign = 'right';
        ctx.fillText('SPI CAPTURE', w - 10, 20);
        ctx.fillText('CLK: 10 MHz', w - 10, 35);
        ctx.fillStyle = 'rgba(68, 136, 255, 0.5)';
        ctx.fillText('MODE 0', w - 10, 50);
        ctx.textAlign = 'left';
    }

    draw() {
        if (this.screen === 'waveform') this.drawWaveform();
        else if (this.screen === 'lissajous') this.drawLissajous();
        else this.drawLogicAnalyzer();

        if (!this.paused) this.time += 0.03;
        requestAnimationFrame(() => this.draw());
    }

    start() {
        // Clear canvas first
        this.ctx.fillStyle = 'rgba(10, 10, 15, 1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.startScreenTimer();
        this.draw();
    }
}

// ==========================================
// PROJECT CARD WAVEFORMS
// ==========================================
function initProjectCanvases() {
    document.querySelectorAll('.project-canvas').forEach(canvas => {
        const ctx = canvas.getContext('2d');
        const parent = canvas.parentElement;
        canvas.width = parent.offsetWidth || 400;
        canvas.height = parent.offsetHeight || 300;
        const type = canvas.dataset.type;
        let time = Math.random() * 100;

        function drawWave() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = 'rgba(0, 255, 136, 0.4)';
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            for (let x = 0; x < canvas.width; x += 2) {
                const t = (x / canvas.width) * Math.PI * 6 + time;
                let y;
                switch (type) {
                    case 'sine':
                        y = canvas.height / 2 + Math.sin(t) * (canvas.height * 0.3);
                        break;
                    case 'square':
                        y = canvas.height / 2 + (Math.sin(t) > 0 ? 1 : -1) * (canvas.height * 0.25);
                        break;
                    case 'triangle':
                        y = canvas.height / 2 + (Math.asin(Math.sin(t)) / (Math.PI / 2)) * (canvas.height * 0.3);
                        break;
                    case 'noise':
                        y = canvas.height / 2 + (Math.sin(t * 3) + Math.sin(t * 7) * 0.5 + Math.sin(t * 13) * 0.25) * (canvas.height * 0.15);
                        break;
                    default:
                        y = canvas.height / 2 + Math.sin(t) * (canvas.height * 0.3);
                }
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            time += 0.02;
            requestAnimationFrame(drawWave);
        }
        drawWave();
    });
}

// ==========================================
// TYPING EFFECT
// ==========================================
function typeWriter() {
    const texts = [
        'Hello, World!',
        'Embedded Systems',
        'Building the Future of RF & Test'
    ];
    const el = document.getElementById('typingText');
    if (!el) return;

    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let delay = 100;

    function type() {
        const current = texts[textIndex];
        if (isDeleting) {
            el.textContent = current.substring(0, charIndex - 1);
            charIndex--;
            delay = 50;
        } else {
            el.textContent = current.substring(0, charIndex + 1);
            charIndex++;
            delay = 100;
        }

        if (!isDeleting && charIndex === current.length) {
            delay = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
            delay = 500;
        }

        setTimeout(type, delay);
    }
    type();
}

// ==========================================
// STAT COUNTER ANIMATION
// ==========================================
function animateStats() {
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
        const target = parseFloat(stat.dataset.target);
        const isFloat = target % 1 !== 0;
        let current = 0;
        const increment = target / 60;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = isFloat ? current.toFixed(1) : Math.floor(current);
        }, 30);
    });
}

// ==========================================
// SCROLL ANIMATIONS
// ==========================================
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.timeline-item, .project-card, .edu-card, .award-card, .research-item').forEach(el => {
        observer.observe(el);
    });
}

// ==========================================
// NAVBAR
// ==========================================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active link
        const sections = ['hero', 'experience', 'projects', 'education', 'awards', 'contact'];
        let current = '';
        sections.forEach(id => {
            const section = document.getElementById(id);
            if (section) {
                const rect = section.getBoundingClientRect();
                if (rect.top <= 200) current = id;
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === current) link.classList.add('active');
        });
    });

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileMenu.classList.toggle('active');
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('active');
        });
    });
}

// ==========================================
// MATH FORMULAS FLOATING (subtle bg elements)
// ==========================================
function createFloatingFormulas() {
    const formulas = [
        'V = IR', 'F = ma', 'e^(iπ) + 1 = 0', 'Z = R + jX',
        'P = IV', 'λ = c/f', '∫E·dA = Q/ε₀', 'H = -Σp·log(p)',
        'S₂₁ = 2Y₂₁/ΔY', 'BW = f₂ - f₁', 'τ = RC', 'ω = 2πf',
        'SNR = Pₛ/Pₙ', 'VSWR = (1+|Γ|)/(1-|Γ|)'
    ];

    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden;';
    document.body.appendChild(container);

    formulas.forEach((formula, i) => {
        const el = document.createElement('div');
        el.textContent = formula;
        el.style.cssText = `
            position: absolute;
            font-family: 'JetBrains Mono', monospace;
            font-size: ${10 + Math.random() * 6}px;
            color: rgba(0, 255, 136, ${0.03 + Math.random() * 0.04});
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            transform: rotate(${(Math.random() - 0.5) * 30}deg);
            white-space: nowrap;
            animation: formulaFloat ${15 + Math.random() * 20}s linear infinite;
            animation-delay: ${-Math.random() * 20}s;
        `;
        container.appendChild(el);
    });

    // Add the animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes formulaFloat {
            0% { transform: translateY(0) rotate(0deg); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Circuit board background
    const circuitCanvas = document.getElementById('circuitCanvas');
    if (circuitCanvas) {
        const circuit = new CircuitBoard(circuitCanvas);
        circuit.start();
    }

    // Oscilloscope
    const oscCanvas = document.getElementById('oscilloscope');
    if (oscCanvas) {
        const osc = new Oscilloscope(oscCanvas);
        osc.start();
    }

    // Init everything
    typeWriter();
    animateStats();
    initScrollAnimations();
    initNavbar();
    initProjectCanvases();
    createFloatingFormulas();
    initShowcase();
});

// ==========================================
// CERTIFICATE DROPDOWN & LIGHTBOX
// ==========================================
function toggleCert(btn) {
    const dropdown = btn.nextElementSibling;
    const isOpen = dropdown.classList.contains('open');

    // Close all other open dropdowns
    document.querySelectorAll('.cert-dropdown.open').forEach(d => {
        d.classList.remove('open');
        d.previousElementSibling.classList.remove('active');
        d.previousElementSibling.querySelector('span').textContent = 'View Certificate';
    });

    if (!isOpen) {
        dropdown.classList.add('open');
        btn.classList.add('active');
        btn.querySelector('span').textContent = 'Hide Certificate';
    }
}

function openLightbox(src, alt) {
    const lightbox = document.getElementById('certLightbox');
    const img = document.getElementById('lightboxImg');
    const caption = document.getElementById('lightboxCaption');
    img.src = src;
    img.alt = alt;
    caption.textContent = alt;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox(e) {
    const lightbox = document.getElementById('certLightbox');
    if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const lightbox = document.getElementById('certLightbox');
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// ==========================================
// RESEARCH FIGURE TOGGLE
// ==========================================
function toggleResearchFig(btn) {
    const panel = btn.closest('.research-info').querySelector('.research-fig-panel');
    const isOpen = panel.classList.contains('open');

    // Close all other open research panels
    document.querySelectorAll('.research-fig-panel.open').forEach(p => {
        p.classList.remove('open');
        p.closest('.research-info').querySelector('.research-fig-btn').classList.remove('active');
    });

    if (!isOpen) {
        panel.classList.add('open');
        btn.classList.add('active');
    }
}

// ==========================================
// PROJECT MEDIA TOGGLE
// ==========================================
function toggleMedia(btn, type) {
    const panel = btn.closest('.project-content').querySelector('.project-media-panel');
    const isOpen = panel.classList.contains('open') && btn.classList.contains('active');

    // Close all panels in this card and deactivate buttons
    const card = btn.closest('.project-content');
    card.querySelectorAll('.media-btn').forEach(b => b.classList.remove('active'));
    card.querySelectorAll('.project-media-panel').forEach(p => {
        p.classList.remove('open');
        p.innerHTML = '';
    });

    if (isOpen) return;

    const src = btn.dataset.src;
    btn.classList.add('active');

    if (type === 'image') {
        panel.innerHTML = '<img src="' + src + '" alt="Project photo" loading="lazy" onclick="openLightbox(this.src, this.alt)">';
    } else if (type === 'youtube') {
        const ytId = btn.dataset.ytId;
        const watchUrl = src;
        panel.innerHTML =
            '<a href="' + watchUrl + '" target="_blank" rel="noopener" class="yt-preview">' +
                '<img src="https://img.youtube.com/vi/' + ytId + '/hqdefault.jpg" alt="Video thumbnail">' +
                '<div class="yt-play-overlay">' +
                    '<div class="yt-play-btn"><svg viewBox="0 0 68 48" width="68" height="48"><path d="M66.5 7.7s-.7-4.7-2.8-6.8C60.7-2 57.2-2 55.6-2.2 46.4-3 34-3 34-3s-12.4 0-21.6 1C10.8-1.8 7.3-1.8 4.3 1.1 2.2 3.2 1.5 7.9 1.5 7.9S.8 13.4.8 19v5.2c0 5.6.7 11.1.7 11.1s.7 4.7 2.8 6.8c3 3.1 6.9 3 8.7 3.3 6.3.6 26.8.9 26.8.9s12.4 0 21.6-1c1.6-.2 5.1-.2 8.1-3.1 2.1-2.1 2.8-6.8 2.8-6.8s.7-5.5.7-11.1V19c0-5.6-.7-11.3-.7-11.3z" fill="#FF0000"/><path d="M27 33V13l18 10-18 10z" fill="#FFF"/></svg></div>' +
                    '<span class="yt-watch-text">Watch on YouTube</span>' +
                '</div>' +
            '</a>';
    } else {
        panel.innerHTML = '<iframe src="' + src + '" allowfullscreen allow="autoplay; encrypted-media" loading="lazy"></iframe>';
    }

    // Small delay so the browser can compute the content height
    requestAnimationFrame(() => {
        panel.classList.add('open');
    });
}

// ==========================================
// HERO PHOTO CAROUSEL + SCROLL ANIMATION
// ==========================================
let heroPhotoInterval = null;
let heroPhotoCurrent = 0;
const HERO_PHOTO_DELAY = 3000;

function initShowcase() {
    const slides = document.querySelectorAll('.hero-photo-slide');
    if (!slides.length) return;

    startHeroPhotoTimer();

    // Pause on hover
    const photos = document.getElementById('heroPhotos');
    if (photos) {
        photos.addEventListener('mouseenter', () => {
            clearInterval(heroPhotoInterval);
            const bar = document.querySelector('.hpp-bar');
            if (bar) bar.style.animationPlayState = 'paused';
        });
        photos.addEventListener('mouseleave', () => {
            startHeroPhotoTimer();
            const bar = document.querySelector('.hpp-bar');
            if (bar) bar.style.animationPlayState = 'running';
        });
    }

    // Scroll-triggered fade out
    initHeroPhotoScroll();
}

function startHeroPhotoTimer() {
    clearInterval(heroPhotoInterval);
    resetHeroProgressBar();
    heroPhotoInterval = setInterval(() => {
        const slides = document.querySelectorAll('.hero-photo-slide');
        const next = (heroPhotoCurrent + 1) % slides.length;
        goToHeroSlide(next);
    }, HERO_PHOTO_DELAY);
}

function goToHeroSlide(index) {
    const slides = document.querySelectorAll('.hero-photo-slide');
    const dots = document.querySelectorAll('.hp-dot');
    if (index === heroPhotoCurrent) return;

    slides[heroPhotoCurrent].classList.remove('active');
    slides[heroPhotoCurrent].classList.add('exit');
    dots[heroPhotoCurrent].classList.remove('active');

    const prev = heroPhotoCurrent;
    setTimeout(() => slides[prev].classList.remove('exit'), 1000);

    heroPhotoCurrent = index;
    slides[heroPhotoCurrent].classList.add('active');
    dots[heroPhotoCurrent].classList.add('active');

    resetHeroProgressBar();
    clearInterval(heroPhotoInterval);
    heroPhotoInterval = setInterval(() => {
        const next = (heroPhotoCurrent + 1) % slides.length;
        goToHeroSlide(next);
    }, HERO_PHOTO_DELAY);
}

function resetHeroProgressBar() {
    const bar = document.querySelector('.hpp-bar');
    if (!bar) return;
    bar.style.animation = 'none';
    bar.offsetHeight;
    bar.style.animation = 'hpProgress 3s linear infinite';
}

function initHeroPhotoScroll() {
    const photos = document.getElementById('heroPhotos');
    if (!photos) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const rect = photos.getBoundingClientRect();
                const windowH = window.innerHeight;
                // Start hiding when the photo section moves above 30% of the viewport
                if (rect.top < windowH * 0.3 && rect.top > -rect.height) {
                    const progress = 1 - (rect.top / (windowH * 0.3));
                    const clamped = Math.min(Math.max(progress, 0), 1);
                    photos.style.opacity = 1 - clamped;
                    photos.style.transform = 'scale(' + (1 - clamped * 0.08) + ') translateY(' + (clamped * 30) + 'px)';
                } else if (rect.top >= windowH * 0.3) {
                    photos.style.opacity = 1;
                    photos.style.transform = 'scale(1) translateY(0)';
                }
                ticking = false;
            });
            ticking = true;
        }
    });
}
