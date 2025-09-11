// State Management System for Quantum Color Forge
class ColorState {
    constructor() {
        this._state = {
            palette: [],
            currentHarmony: 'monochromatic',
            baseColor: { h: 220, s: 90, l: 60 },
            colorSpace: 'hex',
            recentPalettes: [],
            projects: [],
            settings: {
                reducedMotion: false,
                hapticFeedback: true,
                autoSave: true,
                theme: 'dark',
                language: 'ar'
            }
        };
        
        this._listeners = {};
        this._init();
    }
    
    _init() {
        // Load from localStorage if available
        const savedState = localStorage.getItem('quantumColorForgeState');
        if (savedState) {
            try {
                const parsed = JSON.parse(savedState);
                this._state = { ...this._state, ...parsed };
            } catch (e) {
                console.error("Failed to parse saved state", e);
            }
        }
        
        // Initialize with a default palette if empty
        if (this._state.palette.length === 0) {
            this.generateNewPalette();
        }
        
        // Check for reduced motion preference
        this._state.settings.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // Initialize IndexedDB
        this._initDB();
    }
    
    _initDB() {
        // Initialize IndexedDB for more robust storage
        const request = indexedDB.open("QuantumColorForgeDB", 1);
        
        request.onerror = (event) => {
            console.error("IndexedDB error:", event.target.error);
        };
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            
            // Create object store for palettes
            if (!db.objectStoreNames.contains('palettes')) {
                const palettesStore = db.createObjectStore('palettes', { keyPath: 'id', autoIncrement: true });
                palettesStore.createIndex('name', 'name', { unique: false });
                palettesStore.createIndex('created', 'created', { unique: false });
            }
            
            // Create object store for projects
            if (!db.objectStoreNames.contains('projects')) {
                const projectsStore = db.createObjectStore('projects', { keyPath: 'id', autoIncrement: true });
                projectsStore.createIndex('name', 'name', { unique: false });
            }
            
            // Create object store for pending sync
            if (!db.objectStoreNames.contains('pendingPalettes')) {
                const pendingStore = db.createObjectStore('pendingPalettes', { keyPath: 'id', autoIncrement: true });
            }
        };
        
        request.onsuccess = (event) => {
            this._db = event.target.result;
            this._loadFromDB();
        };
    }
    
    async _loadFromDB() {
        // Load data from IndexedDB
        try {
            const transaction = this._db.transaction(['palettes'], 'readonly');
            const store = transaction.objectStore('palettes');
            const request = store.getAll();
            
            request.onsuccess = (event) => {
                const palettes = event.target.result;
                if (palettes && palettes.length > 0) {
                    this._state.recentPalettes = palettes.slice(-10); // Keep last 10
                    this._notifyListeners('dbLoaded');
                }
            };
        } catch (e) {
            console.error("Failed to load from IndexedDB", e);
        }
    }
    
    getState() {
        return { ...this._state };
    }
    
    setState(newState) {
        this._state = { ...this._state, ...newState };
        this._saveState();
        this._notifyListeners();
    }
    
    updateBaseColor(h, s, l) {
        this._state.baseColor = { h, s, l };
        this.generateNewPalette();
    }
    
    generateNewPalette() {
        const { baseColor, currentHarmony } = this._state;
        const newPalette = this._generateHarmony(baseColor, currentHarmony);
        this._state.palette = newPalette;
        this._saveState();
        this._notifyListeners();
    }
    
    _generateHarmony(baseColor, harmonyType) {
        const { h, s, l } = baseColor;
        let colors = [];
        
        switch (harmonyType) {
            case 'monochromatic':
                colors = this._generateMonochromatic(h, s, l);
                break;
            case 'analogous':
                colors = this._generateAnalogous(h, s, l);
                break;
            case 'complementary':
                colors = this._generateComplementary(h, s, l);
                break;
            case 'triadic':
                colors = this._generateTriadic(h, s, l);
                break;
            case 'tetradic':
                colors = this._generateTetradic(h, s, l);
                break;
            case 'compound':
                colors = this._generateCompound(h, s, l);
                break;
            default:
                colors = this._generateMonochromatic(h, s, l);
        }
        
        return colors.map((color, index) => ({
            ...color,
            id: `color-${Date.now()}-${index}`,
            hex: this._hslToHex(color.h, color.s, color.l),
            rgb: this._hslToRgb(color.h, color.s, color.l),
            lab: this._hslToLab(color.h, color.s, color.l),
            lch: this._hslToLch(color.h, color.s, color.l)
        }));
    }
    
    _generateMonochromatic(h, s, l) {
        return [
            { h, s, l: Math.max(10, l - 30), name: 'ظل داكن جداً' },
            { h, s, l: Math.max(20, l - 20), name: 'ظل داكن' },
            { h, s, l, name: 'اللون الأساسي' },
            { h, s: Math.max(20, s - 20), l: Math.min(90, l + 15), name: 'ظل فاتح' },
            { h, s: Math.max(10, s - 30), l: Math.min(95, l + 25), name: 'ظل فاتح جداً' }
        ];
    }
    
    _generateAnalogous(h, s, l) {
        return [
            { h: (h - 30 + 360) % 360, s, l, name: 'متشابه يسار' },
            { h: (h - 15 + 360) % 360, s, l, name: 'قريب يسار' },
            { h, s, l, name: 'اللون الأساسي' },
            { h: (h + 15) % 360, s, l, name: 'قريب يمين' },
            { h: (h + 30) % 360, s, l, name: 'متشابه يمين' }
        ];
    }
    
    _generateComplementary(h, s, l) {
        const complementH = (h + 180) % 360;
        return [
            { h, s, l: Math.max(20, l - 20), name: 'أساسي داكن' },
            { h, s, l, name: 'اللون الأساسي' },
            { h, s, l: Math.min(80, l + 20), name: 'أساسي فاتح' },
            { h: complementH, s, l: Math.max(20, l - 20), name: 'مكمل داكن' },
            { h: complementH, s, l, name: 'اللون المكمل' }
        ];
    }
    
    _generateTriadic(h, s, l) {
        return [
            { h, s, l, name: 'اللون الأساسي' },
            { h: (h + 120) % 360, s, l, name: 'ثلاثي أول' },
            { h: (h + 240) % 360, s, l, name: 'ثلاثي ثاني' },
            { h, s: Math.max(30, s - 30), l: Math.min(85, l + 20), name: 'أساسي فاتح' },
            { h: (h + 120) % 360, s: Math.max(30, s - 30), l: Math.min(85, l + 20), name: 'ثلاثي فاتح' }
        ];
    }
    
    _generateTetradic(h, s, l) {
        return [
            { h, s, l, name: 'اللون الأساسي' },
            { h: (h + 90) % 360, s, l, name: 'رباعي أول' },
            { h: (h + 180) % 360, s, l, name: 'رباعي ثاني' },
            { h: (h + 270) % 360, s, l, name: 'رباعي ثالث' },
            { h, s: Math.max(40, s - 20), l: Math.min(80, l + 15), name: 'أساسي معدل' }
        ];
    }
    
    _generateCompound(h, s, l) {
        const splitH1 = (h + 150) % 360;
        const splitH2 = (h + 210) % 360;
        return [
            { h, s, l, name: 'اللون الأساسي' },
            { h: splitH1, s, l, name: 'مركب أول' },
            { h: splitH2, s, l, name: 'مركب ثاني' },
            { h, s: Math.max(30, s - 25), l: Math.min(85, l + 20), name: 'أساسي فاتح' },
            { h: splitH1, s: Math.max(30, s - 25), l: Math.min(85, l + 20), name: 'مركب فاتح' }
        ];
    }
    
    _hslToHex(h, s, l) {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    }
    
    _hslToRgb(h, s, l) {
        h /= 360;
        s /= 100;
        l /= 100;
        
        let r, g, b;
        
        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
            };
            
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }
        
        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        };
    }
    
    _hslToLab(h, s, l) {
        // Simplified conversion to LAB (in a real implementation, this would be more accurate)
        const rgb = this._hslToRgb(h, s, l);
        return {
            l: Math.round((l / 100) * 100),
            a: Math.round((rgb.r - 128) / 1.5),
            b: Math.round((rgb.b - 128) / 1.5)
        };
    }
    
    _hslToLch(h, s, l) {
        // Simplified conversion to LCH (in a real implementation, this would be more accurate)
        return {
            l: Math.round(l),
            c: Math.round(s * 1.5),
            h: Math.round(h)
        };
    }
    
    async savePalette(name) {
        if (!this._db) return false;
        
        try {
            const transaction = this._db.transaction(['palettes'], 'readwrite');
            const store = transaction.objectStore('palettes');
            
            const paletteToSave = {
                name: name || `Palette ${new Date().toLocaleString('ar')}`,
                colors: this._state.palette,
                created: new Date(),
                harmony: this._state.currentHarmony,
                baseColor: this._state.baseColor
            };
            
            const request = store.add(paletteToSave);
            
            return new Promise((resolve, reject) => {
                request.onsuccess = () => {
                    this._state.recentPalettes.push(paletteToSave);
                    if (this._state.recentPalettes.length > 10) {
                        this._state.recentPalettes.shift();
                    }
                    this._notifyListeners('paletteSaved');
                    resolve(true);
                };
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('Failed to save palette:', error);
            return false;
        }
    }
    
    exportPalette(format = 'json') {
        const palette = this._state.palette;
        let exportData;
        
        switch (format) {
            case 'json':
                exportData = JSON.stringify({
                    name: `Palette ${new Date().toLocaleString('ar')}`,
                    colors: palette,
                    harmony: this._state.currentHarmony,
                    created: new Date().toISOString()
                }, null, 2);
                break;
            case 'css':
                exportData = ':root {\n' + 
                    palette.map((color, index) => 
                        `  --color-${index + 1}: ${color.hex};`
                    ).join('\n') + '\n}';
                break;
            case 'scss':
                exportData = palette.map((color, index) => 
                    `$color-${index + 1}: ${color.hex};`
                ).join('\n');
                break;
            case 'ase':
                // Adobe Swatch Exchange format would require binary encoding
                exportData = 'ASE format not implemented yet';
                break;
            default:
                exportData = JSON.stringify(palette);
        }
        
        return exportData;
    }
    
    importPalette(data, format = 'json') {
        try {
            let importedPalette;
            
            switch (format) {
                case 'json':
                    const parsed = JSON.parse(data);
                    importedPalette = parsed.colors || parsed;
                    break;
                default:
                    throw new Error('Unsupported format');
            }
            
            if (Array.isArray(importedPalette)) {
                this._state.palette = importedPalette;
                this._saveState();
                this._notifyListeners();
                return true;
            }
        } catch (error) {
            console.error('Failed to import palette:', error);
            return false;
        }
    }
    
    _saveState() {
        // Save to localStorage
        localStorage.setItem('quantumColorForgeState', JSON.stringify(this._state));
        
        // Auto-save to IndexedDB if enabled
        if (this._state.settings.autoSave && this._db) {
            this._autoSaveToDB();
        }
    }
    
    async _autoSaveToDB() {
        try {
            const transaction = this._db.transaction(['palettes'], 'readwrite');
            const store = transaction.objectStore('palettes');
            
            const autoSave = {
                name: `Auto-save ${new Date().toLocaleString('ar')}`,
                colors: this._state.palette,
                created: new Date(),
                harmony: this._state.currentHarmony,
                isAutoSave: true
            };
            
            store.add(autoSave);
        } catch (error) {
            console.error('Auto-save failed:', error);
        }
    }
    
    addListener(event, callback) {
        if (!this._listeners[event]) {
            this._listeners[event] = [];
        }
        this._listeners[event].push(callback);
    }
    
    removeListener(event, callback) {
        if (this._listeners[event]) {
            this._listeners[event] = this._listeners[event].filter(cb => cb !== callback);
        }
    }
    
    _notifyListeners(event = 'stateChange') {
        if (this._listeners[event]) {
            this._listeners[event].forEach(callback => {
                try {
                    callback(this._state);
                } catch (error) {
                    console.error('Listener error:', error);
                }
            });
        }
    }
    
    // AI-powered color generation
    generateAIPalette(emotion = 'calm', count = 5) {
        const emotions = {
            calm: { baseHue: 220, satRange: [40, 70], lightRange: [50, 80] },
            energetic: { baseHue: 0, satRange: [70, 90], lightRange: [40, 70] },
            happy: { baseHue: 50, satRange: [80, 95], lightRange: [60, 85] },
            professional: { baseHue: 200, satRange: [50, 80], lightRange: [40, 70] },
            creative: { baseHue: 280, satRange: [60, 90], lightRange: [45, 75] },
            nature: { baseHue: 120, satRange: [50, 80], lightRange: [40, 70] }
        };
        
        const config = emotions[emotion] || emotions.calm;
        const colors = [];
        
        for (let i = 0; i < count; i++) {
            const hueVariation = (Math.random() - 0.5) * 60; // ±30 degrees
            const h = (config.baseHue + hueVariation + 360) % 360;
            const s = config.satRange[0] + Math.random() * (config.satRange[1] - config.satRange[0]);
            const l = config.lightRange[0] + Math.random() * (config.lightRange[1] - config.lightRange[0]);
            
            colors.push({
                h: Math.round(h),
                s: Math.round(s),
                l: Math.round(l),
                name: `${emotion} ${i + 1}`
            });
        }
        
        this._state.palette = colors.map((color, index) => ({
            ...color,
            id: `ai-color-${Date.now()}-${index}`,
            hex: this._hslToHex(color.h, color.s, color.l),
            rgb: this._hslToRgb(color.h, color.s, color.l),
            lab: this._hslToLab(color.h, color.s, color.l),
            lch: this._hslToLch(color.h, color.s, color.l)
        }));
        
        this._saveState();
        this._notifyListeners();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ColorState;
}

