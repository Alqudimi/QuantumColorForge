/**
 * Sidebar Navigation Controller
 * Handles opening, closing, and interactions with the sidebar navigation
 */

class SidebarController {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.overlay = document.getElementById('sidebarOverlay');
        this.menuToggle = document.getElementById('menuToggle');
        this.sidebarClose = document.getElementById('sidebarClose');
        
        this.isOpen = false;
        
        this.init();
    }
    
    init() {
        // Bind event listeners
        if (this.menuToggle) {
            this.menuToggle.addEventListener('click', () => this.toggleSidebar());
        }
        
        if (this.sidebarClose) {
            this.sidebarClose.addEventListener('click', () => this.closeSidebar());
        }
        
        if (this.overlay) {
            this.overlay.addEventListener('click', () => this.closeSidebar());
        }
        
        // Handle escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closeSidebar();
            }
        });
        
        // Handle window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && this.isOpen) {
                this.closeSidebar();
            }
        });
        
        // Set active navigation item
        this.setActiveNavItem();
    }
    
    toggleSidebar() {
        if (this.isOpen) {
            this.closeSidebar();
        } else {
            this.openSidebar();
        }
    }
    
    openSidebar() {
        if (!this.sidebar || !this.overlay) return;
        
        this.sidebar.classList.add('open');
        this.overlay.classList.add('active');
        this.isOpen = true;
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
        
        // Update menu toggle icon
        if (this.menuToggle) {
            const icon = this.menuToggle.querySelector('i');
            if (icon) {
                icon.className = 'fas fa-times';
            }
        }
        
        // Add animation class
        this.sidebar.classList.add('slide-in-right');
        
        // Focus management for accessibility
        this.sidebarClose?.focus();
    }
    
    closeSidebar() {
        if (!this.sidebar || !this.overlay) return;
        
        this.sidebar.classList.remove('open');
        this.overlay.classList.remove('active');
        this.isOpen = false;
        
        // Restore body scroll
        document.body.style.overflow = '';
        
        // Update menu toggle icon
        if (this.menuToggle) {
            const icon = this.menuToggle.querySelector('i');
            if (icon) {
                icon.className = 'fas fa-bars';
            }
        }
        
        // Remove animation class
        this.sidebar.classList.remove('slide-in-right');
        
        // Return focus to menu toggle
        this.menuToggle?.focus();
    }
    
    setActiveNavItem() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.sidebar-nav a');
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            
            const linkPath = new URL(link.href).pathname;
            
            // Check if current page matches link
            if (currentPath === linkPath || 
                (currentPath.endsWith('/') && linkPath.endsWith('index.html')) ||
                (currentPath.endsWith('index.html') && linkPath.endsWith('/'))) {
                link.classList.add('active');
            }
        });
    }
    
    // Method to programmatically open/close sidebar
    setSidebarState(open) {
        if (open) {
            this.openSidebar();
        } else {
            this.closeSidebar();
        }
    }
    
    // Method to check if sidebar is open
    isSidebarOpen() {
        return this.isOpen;
    }
}

// Initialize sidebar when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.sidebarController = new SidebarController();
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SidebarController;
}

