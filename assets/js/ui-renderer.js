// UI Rendering Engine with Virtual DOM for Quantum Color Forge
class UIRenderer {
    constructor(stateManager) {
        this.stateManager = stateManager;
        this.paletteContainer = document.getElementById('palette-container');
        this.virtualDOM = {};
        this.notifications = [];
        
        this.stateManager.addListener('stateChange', this.render.bind(this));
        this.stateManager.addListener('dbLoaded', this._showRecentPalettes.bind(this));
        this.stateManager.addListener('paletteSaved', this._onPaletteSaved.bind(this));
        
        this.render(this.stateManager.getState());
        this._setupEventListeners();
        this._initializeAccessibility();
    }
    
    render(state) {
        this._renderPalette(state.palette);
        this._updateControls(state);
        this._updateTheme(state.settings);
    }
    
    _renderPalette(palette) {
        // Virtual DOM implementation for efficient rendering
        const newVirtualDOM = {};
        let needsUpdate = false;
        
        palette.forEach((color, index) => {
            const colorId = `color-${index}-${color.hex}`;
            newVirtualDOM[colorId] = color;
            
            if (!this.virtualDOM[colorId]) {
                needsUpdate = true;
            }
        });
        
        // Check if we need to update the DOM
        if (needsUpdate || Object.keys(this.virtualDOM).length !== Object.keys(newVirtualDOM).length) {
            this.paletteContainer.innerHTML = '';
            
            palette.forEach((color, index) => {
                const colorCard = this._createColorCard(color, index);
                this.paletteContainer.appendChild(colorCard);
                
                // Add entrance animation
                setTimeout(() => {
                    colorCard.style.animation = 'fadeIn 0.5s ease-out forwards';
                }, index * 100);
            });
            
            this.virtualDOM = newVirtualDOM;
        }
    }
    
    _createColorCard(color, index) {
        const card = document.createElement('div');
        card.className = 'color-card glass panel-3d';
        card.style.animationDelay = `${index * 0.1}s`;
        card.setAttribute('data-color-id', color.id);
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `اللون ${color.name}, القيمة ${color.hex}`);
        
        const colorPreview = document.createElement('div');
        colorPreview.className = 'color-preview';
        colorPreview.style.backgroundColor = `hsl(${color.h}, ${color.s}%, ${color.l}%)`;
        
        // Add accessibility text
        const colorText = document.createElement('span');
        colorText.className = 'sr-only';
        colorText.textContent = `اللون: ${color.name}, HEX: ${color.hex}`;
        colorPreview.appendChild(colorText);
        
        // Add color actions
        const colorActions = document.createElement('div');
        colorActions.className = 'color-actions';
        
        const copyBtn = this._createActionButton('fas fa-copy', 'نسخ اللون', () => {
            this._copyToClipboard(color.hex, `تم نسخ ${color.hex}`);
        });
        
        const editBtn = this._createActionButton('fas fa-pen', 'تعديل اللون', () => {
            this._editColor(color, index);
        });
        
        const deleteBtn = this._createActionButton('fas fa-trash', 'حذف اللون', () => {
            this._deleteColor(index);
        });
        
        const favoriteBtn = this._createActionButton('fas fa-heart', 'إضافة للمفضلة', () => {
            this._toggleFavorite(color);
        });
        
        colorActions.appendChild(copyBtn);
        colorActions.appendChild(editBtn);
        colorActions.appendChild(favoriteBtn);
        colorActions.appendChild(deleteBtn);
        
        // Color information section
        const colorInfo = document.createElement('div');
        colorInfo.className = 'color-info';
        
        const colorName = document.createElement('div');
        colorName.className = 'color-name';
        colorName.innerHTML = `<i class="fas fa-palette"></i> ${color.name}`;
        
        const colorValue = document.createElement('div');
        colorValue.className = 'color-value';
        
        const state = this.stateManager.getState();
        let colorTextValue = this._formatColorValue(color, state.colorSpace);
        
        colorValue.innerHTML = `
            <span>${colorTextValue}</span>
            <button class="copy-btn" aria-label="نسخ قيمة اللون">
                <i class="fas fa-copy"></i>
            </button>
        `;
        
        colorValue.querySelector('.copy-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this._copyToClipboard(colorTextValue, `تم نسخ ${colorTextValue}`);
        });
        
        // Add contrast ratio information
        const contrastInfo = document.createElement('div');
        contrastInfo.className = 'contrast-info';
        contrastInfo.innerHTML = `
            <small>
                <i class="fas fa-eye"></i> 
                نسبة التباين: ${this._calculateContrastRatio(color)}
            </small>
        `;
        
        colorInfo.appendChild(colorName);
        colorInfo.appendChild(colorValue);
        colorInfo.appendChild(contrastInfo);
        
        colorPreview.appendChild(colorActions);
        card.appendChild(colorPreview);
        card.appendChild(colorInfo);
        
        // Add keyboard support
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this._copyToClipboard(color.hex, `تم نسخ ${color.hex}`);
            }
        });
        
        // Add click to copy
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.color-actions')) {
                this._copyToClipboard(color.hex, `تم نسخ ${color.hex}`);
            }
        });
        
        return card;
    }
    
    _createActionButton(iconClass, ariaLabel, onClick) {
        const button = document.createElement('button');
        button.className = 'color-btn';
        button.innerHTML = `<i class="${iconClass}"></i>`;
        button.setAttribute('aria-label', ariaLabel);
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            onClick();
        });
        return button;
    }
    
    _formatColorValue(color, colorSpace) {
        switch (colorSpace) {
            case 'rgb':
                return `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`;
            case 'hsl':
                return `hsl(${color.h}, ${color.s}%, ${color.l}%)`;
            case 'lab':
                return `lab(${color.lab.l}%, ${color.lab.a}, ${color.lab.b})`;
            case 'lch':
                return `lch(${color.lch.l}%, ${color.lch.c}, ${color.lch.h})`;
            default:
                return color.hex;
        }
    }
    
    _calculateContrastRatio(color) {
        // Simplified contrast ratio calculation
        const luminance = (0.299 * color.rgb.r + 0.587 * color.rgb.g + 0.114 * color.rgb.b) / 255;
        const ratio = luminance > 0.5 ? (luminance + 0.05) / 0.05 : 0.05 / (luminance + 0.05);
        return ratio.toFixed(1);
    }
    
    _updateControls(state) {
        // Update sliders and values
        const hueSlider = document.getElementById('hue');
        const saturationSlider = document.getElementById('saturation');
        const lightnessSlider = document.getElementById('lightness');
        
        if (hueSlider) {
            hueSlider.value = state.baseColor.h;
            document.getElementById('hue-value').textContent = `${state.baseColor.h}°`;
        }
        
        if (saturationSlider) {
            saturationSlider.value = state.baseColor.s;
            document.getElementById('saturation-value').textContent = `${state.baseColor.s}%`;
        }
        
        if (lightnessSlider) {
            lightnessSlider.value = state.baseColor.l;
            document.getElementById('lightness-value').textContent = `${state.baseColor.l}%`;
        }
        
        // Update harmony buttons
        document.querySelectorAll('.harmony-btn[data-harmony]').forEach(btn => {
            if (btn.dataset.harmony === state.currentHarmony) {
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
            } else {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            }
        });
        
        // Update color format
        const colorFormatSelect = document.getElementById('color-format');
        if (colorFormatSelect) {
            colorFormatSelect.value = state.colorSpace;
        }
    }
    
    _updateTheme(settings) {
        if (settings.theme === 'light') {
            document.documentElement.classList.add('light-theme');
        } else {
            document.documentElement.classList.remove('light-theme');
        }
        
        if (settings.reducedMotion) {
            document.documentElement.classList.add('reduced-motion');
        }
    }
    
    _setupEventListeners() {
        // Harmony buttons
        document.querySelectorAll('.harmony-btn[data-harmony]').forEach(button => {
            button.addEventListener('click', (e) => {
                const harmonyType = e.currentTarget.dataset.harmony;
                
                // Update active button
                document.querySelectorAll('.harmony-btn[data-harmony]').forEach(btn => {
                    btn.classList.remove('active');
                    btn.setAttribute('aria-pressed', 'false');
                });
                e.currentTarget.classList.add('active');
                e.currentTarget.setAttribute('aria-pressed', 'true');
                
                // Update state
                this.stateManager.setState({ currentHarmony: harmonyType });
                this.stateManager.generateNewPalette();
                
                this._showNotification(`تم تغيير نظام الألوان إلى: ${this._getHarmonyName(harmonyType)}`);
            });
        });
        
        // Color sliders
        this._setupSliderListeners();
        
        // Color format selector
        const colorFormatSelect = document.getElementById('color-format');
        if (colorFormatSelect) {
            colorFormatSelect.addEventListener('change', (e) => {
                this.stateManager.setState({ colorSpace: e.target.value });
                this._showNotification(`تم تغيير تنسيق الألوان إلى: ${e.target.value.toUpperCase()}`);
            });
        }
        
        // Action buttons
        this._setupActionButtons();
        
        // Color picker
        this._setupColorPicker();
        
        // Keyboard shortcuts
        this._setupKeyboardShortcuts();
    }
    
    _setupSliderListeners() {
        const hueSlider = document.getElementById('hue');
        const saturationSlider = document.getElementById('saturation');
        const lightnessSlider = document.getElementById('lightness');
        
        if (hueSlider) {
            hueSlider.addEventListener('input', () => {
                const state = this.stateManager.getState();
                document.getElementById('hue-value').textContent = `${hueSlider.value}°`;
                this.stateManager.updateBaseColor(
                    parseInt(hueSlider.value),
                    state.baseColor.s,
                    state.baseColor.l
                );
            });
        }
        
        if (saturationSlider) {
            saturationSlider.addEventListener('input', () => {
                const state = this.stateManager.getState();
                document.getElementById('saturation-value').textContent = `${saturationSlider.value}%`;
                this.stateManager.updateBaseColor(
                    state.baseColor.h,
                    parseInt(saturationSlider.value),
                    state.baseColor.l
                );
            });
        }
        
        if (lightnessSlider) {
            lightnessSlider.addEventListener('input', () => {
                const state = this.stateManager.getState();
                document.getElementById('lightness-value').textContent = `${lightnessSlider.value}%`;
                this.stateManager.updateBaseColor(
                    state.baseColor.h,
                    state.baseColor.s,
                    parseInt(lightnessSlider.value)
                );
            });
        }
    }
    
    _setupActionButtons() {
        const saveBtn = document.getElementById('save-palette');
        const exportBtn = document.getElementById('export-palette');
        const importBtn = document.getElementById('import-palette');
        const clearBtn = document.getElementById('clear-palette');
        
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this._savePalette());
        }
        
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this._exportPalette());
        }
        
        if (importBtn) {
            importBtn.addEventListener('click', () => this._importPalette());
        }
        
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this._clearPalette());
        }
    }
    
    _setupColorPicker() {
        const colorPicker = document.getElementById('color-picker');
        const pickerClose = document.querySelector('.picker-close');
        
        if (colorPicker) {
            colorPicker.addEventListener('input', (e) => {
                this._handleColorPickerChange(e.target.value);
            });
        }
        
        if (pickerClose) {
            pickerClose.addEventListener('click', () => {
                document.querySelector('.color-picker-container').style.display = 'none';
            });
        }
    }
    
    _setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + S: Save palette
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                this._savePalette();
            }
            
            // Ctrl/Cmd + E: Export palette
            if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
                e.preventDefault();
                this._exportPalette();
            }
            
            // Ctrl/Cmd + I: Import palette
            if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
                e.preventDefault();
                this._importPalette();
            }
            
            // Space: Generate new palette
            if (e.key === ' ' && !e.target.matches('input, textarea, select')) {
                e.preventDefault();
                this.stateManager.generateNewPalette();
                this._showNotification('تم توليد لوحة ألوان جديدة');
            }
        });
    }
    
    _initializeAccessibility() {
        // Add ARIA labels and roles
        document.querySelectorAll('.harmony-btn').forEach(btn => {
            btn.setAttribute('role', 'button');
            btn.setAttribute('aria-pressed', 'false');
        });
        
        // Add focus management
        this._setupFocusManagement();
        
        // Add screen reader announcements
        this._setupScreenReaderSupport();
    }
    
    _setupFocusManagement() {
        // Trap focus in color picker when open
        const colorPickerContainer = document.querySelector('.color-picker-container');
        if (colorPickerContainer) {
            colorPickerContainer.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    colorPickerContainer.style.display = 'none';
                }
            });
        }
    }
    
    _setupScreenReaderSupport() {
        // Create live region for announcements
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        liveRegion.id = 'live-region';
        document.body.appendChild(liveRegion);
    }
    
    _announceToScreenReader(message) {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
        }
    }
    
    _copyToClipboard(text, successMessage = 'تم النسخ بنجاح') {
        navigator.clipboard.writeText(text).then(() => {
            this._showNotification(successMessage, 'success');
            this._announceToScreenReader(successMessage);
            
            // Haptic feedback if enabled
            const state = this.stateManager.getState();
            if (state.settings.hapticFeedback && navigator.vibrate) {
                navigator.vibrate(50);
            }
        }).catch(err => {
            console.error('Failed to copy: ', err);
            this._showNotification('فشل في النسخ', 'error');
        });
    }
    
    _editColor(color, index) {
        const picker = document.getElementById('color-picker');
        if (picker) {
            picker.value = color.hex;
            document.querySelector('.color-picker-container').style.display = 'flex';
            this._showNotification(`فتح محرر للون: ${color.name}`);
        }
    }
    
    _deleteColor(index) {
        const state = this.stateManager.getState();
        const newPalette = state.palette.filter((_, i) => i !== index);
        this.stateManager.setState({ palette: newPalette });
        this._showNotification('تم حذف اللون');
    }
    
    _toggleFavorite(color) {
        // Implementation for favorites would go here
        this._showNotification(`تم إضافة ${color.name} للمفضلة`);
    }
    
    async _savePalette() {
        const name = prompt('اسم اللوحة:', `لوحة ${new Date().toLocaleDateString('ar')}`);
        if (name) {
            const success = await this.stateManager.savePalette(name);
            if (success) {
                this._showNotification(`تم حفظ اللوحة: ${name}`, 'success');
            } else {
                this._showNotification('فشل في حفظ اللوحة', 'error');
            }
        }
    }
    
    _exportPalette() {
        const format = prompt('تنسيق التصدير (json, css, scss):', 'json');
        if (format) {
            const exportData = this.stateManager.exportPalette(format);
            this._downloadFile(exportData, `palette.${format}`, 'text/plain');
            this._showNotification(`تم تصدير اللوحة بتنسيق ${format.toUpperCase()}`, 'success');
        }
    }
    
    _importPalette() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const success = this.stateManager.importPalette(e.target.result);
                    if (success) {
                        this._showNotification('تم استيراد اللوحة بنجاح', 'success');
                    } else {
                        this._showNotification('فشل في استيراد اللوحة', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    _clearPalette() {
        if (confirm('هل أنت متأكد من مسح جميع الألوان؟')) {
            this.stateManager.setState({ palette: [] });
            this._showNotification('تم مسح جميع الألوان');
        }
    }
    
    _handleColorPickerChange(hexValue) {
        // Convert hex to HSL and update base color
        const rgb = this._hexToRgb(hexValue);
        const hsl = this._rgbToHsl(rgb.r, rgb.g, rgb.b);
        this.stateManager.updateBaseColor(hsl.h, hsl.s, hsl.l);
    }
    
    _hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    _rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        
        if (max === min) {
            h = s = 0;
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
    
    _downloadFile(content, filename, contentType) {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
    }
    
    _showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 3000);
        
        // Store for cleanup
        this.notifications.push(notification);
        
        // Clean up old notifications
        if (this.notifications.length > 5) {
            const oldNotification = this.notifications.shift();
            if (document.body.contains(oldNotification)) {
                document.body.removeChild(oldNotification);
            }
        }
    }
    
    _showRecentPalettes(state) {
        // Implementation for showing recent palettes
        console.log('Recent palettes loaded:', state.recentPalettes);
    }
    
    _onPaletteSaved(state) {
        this._announceToScreenReader('تم حفظ اللوحة بنجاح');
    }
    
    _getHarmonyName(harmonyType) {
        const names = {
            monochromatic: 'أحادي اللون',
            analogous: 'متشابه',
            complementary: 'مكمل',
            triadic: 'ثلاثي',
            tetradic: 'رباعي',
            compound: 'مركب'
        };
        return names[harmonyType] || harmonyType;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIRenderer;
}

