// Main Application Entry Point for Quantum Color Forge
class QuantumColorForge {
    constructor() {
        this.stateManager = null;
        this.uiRenderer = null;
        this.isInitialized = false;
        
        this.init();
    }
    
    async init() {
        try {
            // Show loading screen
            this.showLoadingScreen();
            
            // Initialize core components
            await this.initializeComponents();
            
            // Setup global event listeners
            this.setupGlobalListeners();
            
            // Register service worker
            await this.registerServiceWorker();
            
            // Initialize WebGL if available
            this.initializeWebGL();
            
            // Setup performance monitoring
            this.setupPerformanceMonitoring();
            
            // Hide loading screen
            this.hideLoadingScreen();
            
            this.isInitialized = true;
            console.log('Quantum Color Forge initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize Quantum Color Forge:', error);
            this.showErrorMessage('فشل في تحميل التطبيق. يرجى إعادة تحميل الصفحة.');
        }
    }
    
    showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.display = 'flex';
            
            // Animate loading progress
            const progressBar = loadingScreen.querySelector('.loading-progress');
            if (progressBar) {
                progressBar.style.width = '0%';
                setTimeout(() => {
                    progressBar.style.transition = 'width 2s ease-out';
                    progressBar.style.width = '100%';
                }, 100);
            }
        }
    }
    
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, 500);
            }, 1000);
        }
    }
    
    async initializeComponents() {
        // Initialize state management
        this.stateManager = new ColorState();
        
        // Wait for state to be ready
        await new Promise(resolve => {
            if (this.stateManager.getState().palette.length > 0) {
                resolve();
            } else {
                this.stateManager.addListener('stateChange', resolve);
            }
        });
        
        // Initialize UI renderer
        this.uiRenderer = new UIRenderer(this.stateManager);
        
        // Initialize additional features
        this.initializeAdvancedFeatures();
    }
    
    initializeAdvancedFeatures() {
        // AI Color Generation
        this.setupAIFeatures();
        
        // Color Accessibility Tools
        this.setupAccessibilityTools();
        
        // Export/Import Features
        this.setupDataManagement();
        
        // Keyboard Shortcuts
        this.setupKeyboardShortcuts();
        
        // Touch Gestures for mobile
        this.setupTouchGestures();
        
        // Theme Management
        this.setupThemeManagement();
    }
    
    setupAIFeatures() {
        // Add AI palette generation buttons
        const aiSection = document.createElement('div');
        aiSection.className = 'sidebar-section';
        aiSection.innerHTML = `
            <h3>مولد الذكي للألوان</h3>
            <div class="ai-controls">
                <select id="emotion-selector">
                    <option value="calm">هادئ</option>
                    <option value="energetic">نشيط</option>
                    <option value="happy">سعيد</option>
                    <option value="professional">مهني</option>
                    <option value="creative">إبداعي</option>
                    <option value="nature">طبيعي</option>
                </select>
                <button id="generate-ai-palette" class="harmony-btn">
                    <div class="harmony-icon"><i class="fas fa-robot"></i></div>
                    <span>توليد ذكي</span>
                </button>
            </div>
        `;
        
        const sidebar = document.querySelector('sidebar');
        if (sidebar) {
            sidebar.appendChild(aiSection);
            
            document.getElementById('generate-ai-palette').addEventListener('click', () => {
                const emotion = document.getElementById('emotion-selector').value;
                this.stateManager.generateAIPalette(emotion);
                this.showNotification(`تم توليد لوحة ألوان ${emotion} بالذكاء الاصطناعي`);
            });
        }
    }
    
    setupAccessibilityTools() {
        // Add accessibility checker
        const accessibilitySection = document.createElement('div');
        accessibilitySection.className = 'sidebar-section';
        accessibilitySection.innerHTML = `
            <h3>أدوات إمكانية الوصول</h3>
            <div class="accessibility-controls">
                <button id="check-contrast" class="harmony-btn">
                    <div class="harmony-icon"><i class="fas fa-eye"></i></div>
                    <span>فحص التباين</span>
                </button>
                <button id="simulate-colorblind" class="harmony-btn">
                    <div class="harmony-icon"><i class="fas fa-glasses"></i></div>
                    <span>محاكاة عمى الألوان</span>
                </button>
            </div>
        `;
        
        const sidebar = document.querySelector('sidebar');
        if (sidebar) {
            sidebar.appendChild(accessibilitySection);
            
            document.getElementById('check-contrast').addEventListener('click', () => {
                this.checkPaletteAccessibility();
            });
            
            document.getElementById('simulate-colorblind').addEventListener('click', () => {
                this.simulateColorBlindness();
            });
        }
    }
    
    setupDataManagement() {
        // Enhanced export options
        const exportSection = document.createElement('div');
        exportSection.className = 'sidebar-section';
        exportSection.innerHTML = `
            <h3>تصدير متقدم</h3>
            <div class="export-controls">
                <select id="export-format">
                    <option value="json">JSON</option>
                    <option value="css">CSS</option>
                    <option value="scss">SCSS</option>
                    <option value="ase">Adobe ASE</option>
                    <option value="gpl">GIMP GPL</option>
                </select>
                <button id="advanced-export" class="harmony-btn">
                    <div class="harmony-icon"><i class="fas fa-file-export"></i></div>
                    <span>تصدير متقدم</span>
                </button>
            </div>
        `;
        
        const sidebar = document.querySelector('sidebar');
        if (sidebar) {
            sidebar.appendChild(exportSection);
            
            document.getElementById('advanced-export').addEventListener('click', () => {
                const format = document.getElementById('export-format').value;
                this.advancedExport(format);
            });
        }
    }
    
    setupKeyboardShortcuts() {
        const shortcuts = {
            'KeyN': () => this.stateManager.generateNewPalette(),
            'KeyS': (e) => { e.preventDefault(); this.uiRenderer._savePalette(); },
            'KeyE': (e) => { e.preventDefault(); this.uiRenderer._exportPalette(); },
            'KeyI': (e) => { e.preventDefault(); this.uiRenderer._importPalette(); },
            'KeyC': () => this.uiRenderer._clearPalette(),
            'Digit1': () => this.setHarmony('monochromatic'),
            'Digit2': () => this.setHarmony('analogous'),
            'Digit3': () => this.setHarmony('complementary'),
            'Digit4': () => this.setHarmony('triadic'),
            'Digit5': () => this.setHarmony('tetradic'),
            'Digit6': () => this.setHarmony('compound'),
        };
        
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                const shortcut = shortcuts[e.code];
                if (shortcut) {
                    shortcut(e);
                }
            } else if (!e.target.matches('input, textarea, select')) {
                const shortcut = shortcuts[e.code];
                if (shortcut) {
                    e.preventDefault();
                    shortcut(e);
                }
            }
        });
    }
    
    setupTouchGestures() {
        if ('ontouchstart' in window) {
            let touchStartX = 0;
            let touchStartY = 0;
            
            document.addEventListener('touchstart', (e) => {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            });
            
            document.addEventListener('touchend', (e) => {
                const touchEndX = e.changedTouches[0].clientX;
                const touchEndY = e.changedTouches[0].clientY;
                
                const deltaX = touchEndX - touchStartX;
                const deltaY = touchEndY - touchStartY;
                
                // Swipe gestures
                if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
                    if (deltaX > 0) {
                        // Swipe right - previous harmony
                        this.cyclePreviousHarmony();
                    } else {
                        // Swipe left - next harmony
                        this.cycleNextHarmony();
                    }
                } else if (Math.abs(deltaY) > 50) {
                    if (deltaY < 0) {
                        // Swipe up - generate new palette
                        this.stateManager.generateNewPalette();
                    }
                }
            });
        }
    }
    
    setupThemeManagement() {
        // Auto theme detection
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
        
        prefersDark.addEventListener('change', (e) => {
            const theme = e.matches ? 'dark' : 'light';
            this.stateManager.setState({
                settings: {
                    ...this.stateManager.getState().settings,
                    theme
                }
            });
        });
    }
    
    setupGlobalListeners() {
        // Window resize handler
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
        
        // Visibility change handler
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.handlePageHidden();
            } else {
                this.handlePageVisible();
            }
        });
        
        // Online/offline handlers
        window.addEventListener('online', () => {
            this.showNotification('تم استعادة الاتصال بالإنترنت', 'success');
        });
        
        window.addEventListener('offline', () => {
            this.showNotification('لا يوجد اتصال بالإنترنت - العمل في وضع عدم الاتصال', 'warning');
        });
        
        // Error handling
        window.addEventListener('error', (e) => {
            console.error('Global error:', e.error);
            this.handleGlobalError(e.error);
        });
        
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Unhandled promise rejection:', e.reason);
            this.handleGlobalError(e.reason);
        });
    }
    
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered:', registration);
                
                // Listen for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateNotification();
                        }
                    });
                });
                
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }
    
    initializeWebGL() {
        if (window.WebGLRenderingContext) {
            try {
                const canvas = document.createElement('canvas');
                const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
                
                if (gl) {
                    console.log('WebGL is supported');
                    this.setupWebGLEffects();
                }
            } catch (error) {
                console.warn('WebGL initialization failed:', error);
            }
        }
    }
    
    setupWebGLEffects() {
        // Add subtle WebGL background effects
        const canvas = document.createElement('canvas');
        canvas.style.position = 'fixed';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '-1';
        canvas.style.opacity = '0.1';
        
        document.body.appendChild(canvas);
        
        // Simple particle system would go here
        // This is a placeholder for WebGL effects
    }
    
    setupPerformanceMonitoring() {
        if ('performance' in window) {
            // Monitor performance metrics
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.entryType === 'measure') {
                        console.log(`Performance: ${entry.name} took ${entry.duration}ms`);
                    }
                }
            });
            
            observer.observe({ entryTypes: ['measure'] });
        }
    }
    
    // Utility methods
    setHarmony(harmonyType) {
        this.stateManager.setState({ currentHarmony: harmonyType });
        this.stateManager.generateNewPalette();
    }
    
    cyclePreviousHarmony() {
        const harmonies = ['monochromatic', 'analogous', 'complementary', 'triadic', 'tetradic', 'compound'];
        const current = this.stateManager.getState().currentHarmony;
        const currentIndex = harmonies.indexOf(current);
        const previousIndex = (currentIndex - 1 + harmonies.length) % harmonies.length;
        this.setHarmony(harmonies[previousIndex]);
    }
    
    cycleNextHarmony() {
        const harmonies = ['monochromatic', 'analogous', 'complementary', 'triadic', 'tetradic', 'compound'];
        const current = this.stateManager.getState().currentHarmony;
        const currentIndex = harmonies.indexOf(current);
        const nextIndex = (currentIndex + 1) % harmonies.length;
        this.setHarmony(harmonies[nextIndex]);
    }
    
    checkPaletteAccessibility() {
        const palette = this.stateManager.getState().palette;
        const results = [];
        
        for (let i = 0; i < palette.length; i++) {
            for (let j = i + 1; j < palette.length; j++) {
                const ratio = ColorUtils.getContrastRatio(palette[i], palette[j]);
                const accessible = ColorUtils.isAccessible(palette[i], palette[j]);
                
                results.push({
                    color1: palette[i].name,
                    color2: palette[j].name,
                    ratio: ratio.toFixed(2),
                    accessible
                });
            }
        }
        
        this.showAccessibilityResults(results);
    }
    
    simulateColorBlindness() {
        const types = ['protanopia', 'deuteranopia', 'tritanopia'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const palette = this.stateManager.getState().palette;
        const simulatedPalette = palette.map(color => {
            const simulated = ColorUtils.simulateColorBlindness(color, type);
            return {
                ...color,
                rgb: simulated,
                hex: ColorUtils.rgbToHex(simulated.r, simulated.g, simulated.b),
                name: `${color.name} (${type})`
            };
        });
        
        this.stateManager.setState({ palette: simulatedPalette });
        this.showNotification(`تم تطبيق محاكاة ${type}`);
    }
    
    advancedExport(format) {
        const exportData = this.stateManager.exportPalette(format);
        const filename = `quantum-palette-${Date.now()}.${format}`;
        
        this.downloadFile(exportData, filename);
        this.showNotification(`تم تصدير اللوحة بتنسيق ${format.toUpperCase()}`, 'success');
    }
    
    downloadFile(content, filename, contentType = 'text/plain') {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
    }
    
    showNotification(message, type = 'info') {
        if (this.uiRenderer) {
            this.uiRenderer._showNotification(message, type);
        }
    }
    
    showErrorMessage(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: var(--error);
            color: white;
            padding: 2rem;
            border-radius: var(--border-radius);
            text-align: center;
            z-index: 10000;
            box-shadow: var(--shadow-lg);
        `;
        errorDiv.innerHTML = `
            <h3>خطأ في التطبيق</h3>
            <p>${message}</p>
            <button onclick="location.reload()" style="
                background: white;
                color: var(--error);
                border: none;
                padding: 0.5rem 1rem;
                border-radius: 8px;
                margin-top: 1rem;
                cursor: pointer;
            ">إعادة تحميل</button>
        `;
        
        document.body.appendChild(errorDiv);
    }
    
    showUpdateNotification() {
        const updateDiv = document.createElement('div');
        updateDiv.className = 'update-notification';
        updateDiv.style.cssText = `
            position: fixed;
            bottom: 2rem;
            left: 2rem;
            background: var(--primary);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--border-radius);
            z-index: 1000;
            box-shadow: var(--shadow-lg);
        `;
        updateDiv.innerHTML = `
            <p>تحديث جديد متاح!</p>
            <button onclick="location.reload()" style="
                background: white;
                color: var(--primary);
                border: none;
                padding: 0.5rem 1rem;
                border-radius: 8px;
                margin-top: 0.5rem;
                cursor: pointer;
            ">تحديث الآن</button>
        `;
        
        document.body.appendChild(updateDiv);
    }
    
    showAccessibilityResults(results) {
        const modal = document.createElement('div');
        modal.className = 'accessibility-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;
        
        const content = document.createElement('div');
        content.className = 'modal-content glass';
        content.style.cssText = `
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
            padding: 2rem;
            margin: 2rem;
        `;
        
        content.innerHTML = `
            <h3>نتائج فحص إمكانية الوصول</h3>
            <div class="accessibility-results">
                ${results.map(result => `
                    <div class="result-item" style="
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 0.5rem;
                        margin: 0.5rem 0;
                        border-radius: 8px;
                        background: ${result.accessible ? 'var(--success)' : 'var(--error)'};
                        color: white;
                    ">
                        <span>${result.color1} × ${result.color2}</span>
                        <span>نسبة التباين: ${result.ratio}</span>
                        <span>${result.accessible ? '✓ مقبول' : '✗ غير مقبول'}</span>
                    </div>
                `).join('')}
            </div>
            <button onclick="this.closest('.accessibility-modal').remove()" style="
                background: var(--primary);
                color: white;
                border: none;
                padding: 0.75rem 1.5rem;
                border-radius: 8px;
                margin-top: 1rem;
                cursor: pointer;
            ">إغلاق</button>
        `;
        
        modal.appendChild(content);
        document.body.appendChild(modal);
    }
    
    handleResize() {
        // Handle responsive layout changes
        const width = window.innerWidth;
        
        if (width < 968) {
            document.body.classList.add('mobile-layout');
        } else {
            document.body.classList.remove('mobile-layout');
        }
    }
    
    handlePageHidden() {
        // Pause animations and reduce activity when page is hidden
        document.body.classList.add('page-hidden');
    }
    
    handlePageVisible() {
        // Resume normal activity when page becomes visible
        document.body.classList.remove('page-hidden');
    }
    
    handleGlobalError(error) {
        // Log error and show user-friendly message
        console.error('Application error:', error);
        
        if (!this.isInitialized) {
            this.showErrorMessage('فشل في تحميل التطبيق. يرجى إعادة تحميل الصفحة.');
        } else {
            this.showNotification('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.', 'error');
        }
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.quantumColorForge = new QuantumColorForge();
});

// Export for testing and external access
if (typeof module !== 'undefined' && module.exports) {
    module.exports = QuantumColorForge;
}

