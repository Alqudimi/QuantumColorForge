// Advanced Color Utilities for Quantum Color Forge
class ColorUtils {
    
    // Color space conversion functions
    static hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    static rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    
    static rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        
        if (max === min) {
            h = s = 0; // achromatic
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        
        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100)
        };
    }
    
    static hslToRgb(h, s, l) {
        h /= 360;
        s /= 100;
        l /= 100;
        
        let r, g, b;
        
        if (s === 0) {
            r = g = b = l; // achromatic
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
    
    // Advanced color space conversions
    static rgbToLab(r, g, b) {
        // Convert RGB to XYZ
        let x = r / 255;
        let y = g / 255;
        let z = b / 255;
        
        // Apply gamma correction
        x = x > 0.04045 ? Math.pow((x + 0.055) / 1.055, 2.4) : x / 12.92;
        y = y > 0.04045 ? Math.pow((y + 0.055) / 1.055, 2.4) : y / 12.92;
        z = z > 0.04045 ? Math.pow((z + 0.055) / 1.055, 2.4) : z / 12.92;
        
        // Convert to XYZ using sRGB matrix
        x = x * 0.4124564 + y * 0.3575761 + z * 0.1804375;
        y = x * 0.2126729 + y * 0.7151522 + z * 0.0721750;
        z = x * 0.0193339 + y * 0.1191920 + z * 0.9503041;
        
        // Normalize for D65 illuminant
        x = x / 0.95047;
        y = y / 1.00000;
        z = z / 1.08883;
        
        // Convert XYZ to LAB
        x = x > 0.008856 ? Math.pow(x, 1/3) : (7.787 * x + 16/116);
        y = y > 0.008856 ? Math.pow(y, 1/3) : (7.787 * y + 16/116);
        z = z > 0.008856 ? Math.pow(z, 1/3) : (7.787 * z + 16/116);
        
        return {
            l: Math.round((116 * y) - 16),
            a: Math.round(500 * (x - y)),
            b: Math.round(200 * (y - z))
        };
    }
    
    static labToRgb(l, a, b) {
        // Convert LAB to XYZ
        let y = (l + 16) / 116;
        let x = a / 500 + y;
        let z = y - b / 200;
        
        x = Math.pow(x, 3) > 0.008856 ? Math.pow(x, 3) : (x - 16/116) / 7.787;
        y = Math.pow(y, 3) > 0.008856 ? Math.pow(y, 3) : (y - 16/116) / 7.787;
        z = Math.pow(z, 3) > 0.008856 ? Math.pow(z, 3) : (z - 16/116) / 7.787;
        
        // Denormalize for D65 illuminant
        x = x * 0.95047;
        y = y * 1.00000;
        z = z * 1.08883;
        
        // Convert XYZ to RGB
        let r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
        let g = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
        let b_rgb = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;
        
        // Apply gamma correction
        r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
        g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
        b_rgb = b_rgb > 0.0031308 ? 1.055 * Math.pow(b_rgb, 1/2.4) - 0.055 : 12.92 * b_rgb;
        
        return {
            r: Math.max(0, Math.min(255, Math.round(r * 255))),
            g: Math.max(0, Math.min(255, Math.round(g * 255))),
            b: Math.max(0, Math.min(255, Math.round(b_rgb * 255)))
        };
    }
    
    static rgbToLch(r, g, b) {
        const lab = this.rgbToLab(r, g, b);
        const c = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
        let h = Math.atan2(lab.b, lab.a) * 180 / Math.PI;
        if (h < 0) h += 360;
        
        return {
            l: lab.l,
            c: Math.round(c),
            h: Math.round(h)
        };
    }
    
    static lchToRgb(l, c, h) {
        const hRad = h * Math.PI / 180;
        const a = c * Math.cos(hRad);
        const b = c * Math.sin(hRad);
        
        return this.labToRgb(l, a, b);
    }
    
    // Color harmony generators
    static generateMonochromatic(baseColor, count = 5) {
        const colors = [];
        const { h, s, l } = baseColor;
        
        for (let i = 0; i < count; i++) {
            const lightness = Math.max(10, Math.min(90, l + (i - 2) * 20));
            const saturation = Math.max(20, Math.min(100, s + (i - 2) * 10));
            colors.push({
                h,
                s: saturation,
                l: lightness,
                name: `أحادي ${i + 1}`
            });
        }
        
        return colors;
    }
    
    static generateAnalogous(baseColor, count = 5) {
        const colors = [];
        const { h, s, l } = baseColor;
        const step = 30;
        
        for (let i = 0; i < count; i++) {
            const hue = (h + (i - 2) * step + 360) % 360;
            colors.push({
                h: hue,
                s,
                l,
                name: `متشابه ${i + 1}`
            });
        }
        
        return colors;
    }
    
    static generateComplementary(baseColor, count = 5) {
        const colors = [];
        const { h, s, l } = baseColor;
        const complementH = (h + 180) % 360;
        
        // Base color variations
        colors.push({ h, s, l: Math.max(20, l - 20), name: 'أساسي داكن' });
        colors.push({ h, s, l, name: 'اللون الأساسي' });
        colors.push({ h, s, l: Math.min(80, l + 20), name: 'أساسي فاتح' });
        
        // Complementary variations
        colors.push({ h: complementH, s, l: Math.max(20, l - 20), name: 'مكمل داكن' });
        colors.push({ h: complementH, s, l, name: 'اللون المكمل' });
        
        return colors.slice(0, count);
    }
    
    static generateTriadic(baseColor, count = 5) {
        const colors = [];
        const { h, s, l } = baseColor;
        
        colors.push({ h, s, l, name: 'اللون الأساسي' });
        colors.push({ h: (h + 120) % 360, s, l, name: 'ثلاثي أول' });
        colors.push({ h: (h + 240) % 360, s, l, name: 'ثلاثي ثاني' });
        
        if (count > 3) {
            colors.push({ h, s: Math.max(30, s - 30), l: Math.min(85, l + 20), name: 'أساسي فاتح' });
        }
        if (count > 4) {
            colors.push({ h: (h + 120) % 360, s: Math.max(30, s - 30), l: Math.min(85, l + 20), name: 'ثلاثي فاتح' });
        }
        
        return colors.slice(0, count);
    }
    
    // Color accessibility functions
    static getContrastRatio(color1, color2) {
        const lum1 = this.getLuminance(color1);
        const lum2 = this.getLuminance(color2);
        
        const brightest = Math.max(lum1, lum2);
        const darkest = Math.min(lum1, lum2);
        
        return (brightest + 0.05) / (darkest + 0.05);
    }
    
    static getLuminance(color) {
        const { r, g, b } = typeof color === 'string' ? this.hexToRgb(color) : color;
        
        const [rs, gs, bs] = [r, g, b].map(c => {
            c = c / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        
        return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    }
    
    static isAccessible(foreground, background, level = 'AA') {
        const ratio = this.getContrastRatio(foreground, background);
        
        switch (level) {
            case 'AA': return ratio >= 4.5;
            case 'AAA': return ratio >= 7;
            case 'AA_LARGE': return ratio >= 3;
            case 'AAA_LARGE': return ratio >= 4.5;
            default: return ratio >= 4.5;
        }
    }
    
    // Color temperature and mood analysis
    static getColorTemperature(color) {
        const { h } = typeof color.h !== 'undefined' ? color : this.rgbToHsl(color.r, color.g, color.b);
        
        if (h >= 0 && h < 60) return 'warm'; // Red-Yellow
        if (h >= 60 && h < 120) return 'warm'; // Yellow-Green
        if (h >= 120 && h < 180) return 'cool'; // Green-Cyan
        if (h >= 180 && h < 240) return 'cool'; // Cyan-Blue
        if (h >= 240 && h < 300) return 'cool'; // Blue-Magenta
        if (h >= 300 && h < 360) return 'warm'; // Magenta-Red
        
        return 'neutral';
    }
    
    static getColorMood(color) {
        const { h, s, l } = typeof color.h !== 'undefined' ? color : this.rgbToHsl(color.r, color.g, color.b);
        
        // High saturation and lightness = energetic
        if (s > 70 && l > 50 && l < 80) return 'energetic';
        
        // Low saturation = calm
        if (s < 30) return 'calm';
        
        // High lightness = cheerful
        if (l > 80) return 'cheerful';
        
        // Low lightness = serious
        if (l < 30) return 'serious';
        
        // Blue hues = professional
        if (h >= 200 && h <= 250) return 'professional';
        
        // Green hues = natural
        if (h >= 90 && h <= 150) return 'natural';
        
        // Red hues = passionate
        if ((h >= 0 && h <= 20) || (h >= 340 && h <= 360)) return 'passionate';
        
        return 'balanced';
    }
    
    // Color blindness simulation
    static simulateColorBlindness(color, type = 'protanopia') {
        const { r, g, b } = typeof color === 'string' ? this.hexToRgb(color) : color;
        
        let matrix;
        switch (type) {
            case 'protanopia': // Red-blind
                matrix = [
                    [0.567, 0.433, 0],
                    [0.558, 0.442, 0],
                    [0, 0.242, 0.758]
                ];
                break;
            case 'deuteranopia': // Green-blind
                matrix = [
                    [0.625, 0.375, 0],
                    [0.7, 0.3, 0],
                    [0, 0.3, 0.7]
                ];
                break;
            case 'tritanopia': // Blue-blind
                matrix = [
                    [0.95, 0.05, 0],
                    [0, 0.433, 0.567],
                    [0, 0.475, 0.525]
                ];
                break;
            default:
                return { r, g, b };
        }
        
        return {
            r: Math.round(Math.max(0, Math.min(255, r * matrix[0][0] + g * matrix[0][1] + b * matrix[0][2]))),
            g: Math.round(Math.max(0, Math.min(255, r * matrix[1][0] + g * matrix[1][1] + b * matrix[1][2]))),
            b: Math.round(Math.max(0, Math.min(255, r * matrix[2][0] + g * matrix[2][1] + b * matrix[2][2])))
        };
    }
    
    // Color mixing and blending
    static mixColors(color1, color2, ratio = 0.5) {
        const rgb1 = typeof color1 === 'string' ? this.hexToRgb(color1) : color1;
        const rgb2 = typeof color2 === 'string' ? this.hexToRgb(color2) : color2;
        
        return {
            r: Math.round(rgb1.r * (1 - ratio) + rgb2.r * ratio),
            g: Math.round(rgb1.g * (1 - ratio) + rgb2.g * ratio),
            b: Math.round(rgb1.b * (1 - ratio) + rgb2.b * ratio)
        };
    }
    
    static blendColors(base, overlay, mode = 'normal') {
        const baseRgb = typeof base === 'string' ? this.hexToRgb(base) : base;
        const overlayRgb = typeof overlay === 'string' ? this.hexToRgb(overlay) : overlay;
        
        switch (mode) {
            case 'multiply':
                return {
                    r: Math.round((baseRgb.r * overlayRgb.r) / 255),
                    g: Math.round((baseRgb.g * overlayRgb.g) / 255),
                    b: Math.round((baseRgb.b * overlayRgb.b) / 255)
                };
            case 'screen':
                return {
                    r: Math.round(255 - ((255 - baseRgb.r) * (255 - overlayRgb.r)) / 255),
                    g: Math.round(255 - ((255 - baseRgb.g) * (255 - overlayRgb.g)) / 255),
                    b: Math.round(255 - ((255 - baseRgb.b) * (255 - overlayRgb.b)) / 255)
                };
            case 'overlay':
                return {
                    r: baseRgb.r < 128 ? Math.round((2 * baseRgb.r * overlayRgb.r) / 255) : Math.round(255 - (2 * (255 - baseRgb.r) * (255 - overlayRgb.r)) / 255),
                    g: baseRgb.g < 128 ? Math.round((2 * baseRgb.g * overlayRgb.g) / 255) : Math.round(255 - (2 * (255 - baseRgb.g) * (255 - overlayRgb.g)) / 255),
                    b: baseRgb.b < 128 ? Math.round((2 * baseRgb.b * overlayRgb.b) / 255) : Math.round(255 - (2 * (255 - baseRgb.b) * (255 - overlayRgb.b)) / 255)
                };
            default:
                return overlayRgb;
        }
    }
    
    // Color name detection
    static getColorName(color) {
        const { h, s, l } = typeof color.h !== 'undefined' ? color : this.rgbToHsl(color.r, color.g, color.b);
        
        // Basic color names in Arabic
        if (s < 10) {
            if (l < 20) return 'أسود';
            if (l > 80) return 'أبيض';
            return 'رمادي';
        }
        
        if (h >= 0 && h < 15) return 'أحمر';
        if (h >= 15 && h < 45) return 'برتقالي';
        if (h >= 45 && h < 75) return 'أصفر';
        if (h >= 75 && h < 105) return 'أصفر مخضر';
        if (h >= 105 && h < 135) return 'أخضر';
        if (h >= 135 && h < 165) return 'أخضر مزرق';
        if (h >= 165 && h < 195) return 'سماوي';
        if (h >= 195 && h < 225) return 'أزرق';
        if (h >= 225 && h < 255) return 'أزرق بنفسجي';
        if (h >= 255 && h < 285) return 'بنفسجي';
        if (h >= 285 && h < 315) return 'وردي';
        if (h >= 315 && h < 345) return 'وردي أحمر';
        if (h >= 345 && h <= 360) return 'أحمر';
        
        return 'لون مخصص';
    }
    
    // Utility functions
    static formatColor(color, format = 'hex') {
        switch (format.toLowerCase()) {
            case 'hex':
                return typeof color === 'string' ? color : this.rgbToHex(color.r, color.g, color.b);
            case 'rgb':
                const rgb = typeof color === 'string' ? this.hexToRgb(color) : color;
                return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
            case 'hsl':
                const hsl = typeof color.h !== 'undefined' ? color : this.rgbToHsl(color.r, color.g, color.b);
                return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
            case 'lab':
                const lab = typeof color === 'string' ? this.rgbToLab(...Object.values(this.hexToRgb(color))) : this.rgbToLab(color.r, color.g, color.b);
                return `lab(${lab.l}%, ${lab.a}, ${lab.b})`;
            case 'lch':
                const lch = typeof color === 'string' ? this.rgbToLch(...Object.values(this.hexToRgb(color))) : this.rgbToLch(color.r, color.g, color.b);
                return `lch(${lch.l}%, ${lch.c}, ${lch.h})`;
            default:
                return color;
        }
    }
    
    static isValidColor(color) {
        if (typeof color === 'string') {
            return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
        }
        
        if (typeof color === 'object') {
            if (color.r !== undefined && color.g !== undefined && color.b !== undefined) {
                return [color.r, color.g, color.b].every(v => v >= 0 && v <= 255);
            }
            if (color.h !== undefined && color.s !== undefined && color.l !== undefined) {
                return color.h >= 0 && color.h <= 360 && color.s >= 0 && color.s <= 100 && color.l >= 0 && color.l <= 100;
            }
        }
        
        return false;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ColorUtils;
}

