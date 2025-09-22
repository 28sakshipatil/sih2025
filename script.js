// Global Variables
let currentStream = null;
let capturedImage = null;

// DOM Elements
const themeToggle = document.getElementById('themeToggle');
const cameraBtn = document.getElementById('cameraBtn');
const fileBtn = document.getElementById('fileBtn');
const fileInput = document.getElementById('fileInput');
const cameraContainer = document.getElementById('cameraContainer');
const video = document.getElementById('video');
const captureBtn = document.getElementById('captureBtn');
const closeCameraBtn = document.getElementById('closeCameraBtn');
const canvas = document.getElementById('canvas');
const previewSection = document.getElementById('previewSection');
const previewImage = document.getElementById('previewImage');
const processBtn = document.getElementById('processBtn');
const resultsSection = document.getElementById('resultsSection');
const langTabs = document.querySelectorAll('.lang-tab');
const detectedText = document.getElementById('detectedText');
const transliteratedText = document.getElementById('transliteratedText');
const copyBtn = document.getElementById('copyBtn');

// Theme Management
function initializeTheme() {
    const savedTheme = getFromStorage('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    saveToStorage('theme', newTheme);
    updateThemeIcon(newTheme);
}

// Storage Functions (using variables instead of localStorage)
const storage = {};

function saveToStorage(key, value) {
    storage[key] = value;
}

function getFromStorage(key) {
    return storage[key];
}

// Camera Functions
async function startCamera() {
    try {
        const constraints = {
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'environment' // Use back camera on mobile
            }
        };

        currentStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = currentStream;
        cameraContainer.style.display = 'block';
        
        // Hide upload options when camera is active
        document.querySelector('.upload-options').style.display = 'none';
        
        // Add success feedback
        showNotification('Camera started successfully!', 'success');
    } catch (error) {
        console.error('Error accessing camera:', error);
        showNotification('Camera access denied or not available. Please try uploading an image instead.', 'error');
        handleError(error, 'Camera access');
    }
}

function stopCamera() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        currentStream = null;
    }
    cameraContainer.style.display = 'none';
    video.srcObject = null;
    
    // Show upload options again
    document.querySelector('.upload-options').style.display = 'flex';
}

function captureImage() {
    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to blob and display
    canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        displayPreview(url);
        capturedImage = blob;
        showNotification('Image captured successfully!', 'success');
    }, 'image/jpeg', 0.8);
    
    stopCamera();
}

// File Upload Functions
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        displayPreview(url);
        capturedImage = file;
        showNotification('Image uploaded successfully!', 'success');
    } else {
        showNotification('Please select a valid image file.', 'error');
    }
    
    // Reset file input
    event.target.value = '';
}

function displayPreview(imageUrl) {
    previewImage.src = imageUrl;
    previewSection.style.display = 'block';
    
    // Smooth scroll to preview section
    previewSection.scrollIntoView({ behavior: 'smooth' });
}

// Image Processing Functions
async function processImage() {
    if (!capturedImage) {
        showNotification('No image to process.', 'error');
        return;
    }
    
    // Show loading state
    processBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    processBtn.disabled = true;
    
    try {
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Mock OCR and transliteration results
        const mockResults = await simulateImageProcessing();
        
        displayResults(mockResults);
        showNotification('Image processed successfully!', 'success');
        
    } catch (error) {
        console.error('Processing error:', error);
        showNotification('Error processing image. Please try again.', 'error');
        handleError(error, 'Image processing');
    } finally {
        // Reset button
        processBtn.innerHTML = '<i class="fas fa-cog"></i> Process Image';
        processBtn.disabled = false;
    }
}

async function simulateImageProcessing() {
    // Mock different street sign texts
    const mockTexts = [
        {
            detected: "महाराष्ट्र राज्य",
            translations: {
              hindi: "महाराष्ट्र राज्य",   // same in Devanagari
            english: "Maharashtra Rajya",
            tamil: "மஹாராஷ்டிர ராஷ்ட்ர",
            bengali: "মহারাষ্ট্র রাজ্য"
            }
        },
        {
            detected: "दिल्ली मेट्रो",
            translations: {
               hindi: "दिल्ली मेट्रो",
            english: "Dilli Metro",
            tamil: "தில்லி மேட்ரோ",
            bengali: "দিল্লি মেট্রো"
            }
        },
        {
            detected: "मुंबई पुलिस",
            translations: {
                hindi: "मुंबई पुलिस",
            english: "Mumbai Police",
            tamil: "மும்பை போலீஸ்",
            bengali: "মুম্বাই পুলিশ"
            }
        },
        {
            detected: "राष्ट्रीय राजमार्ग",
            translations: {
                hindi: "राष्ट्रीय राजमार्ग",
            english: "Rashtriya Rajmarg",
            tamil: "ராஷ்ட்ரிய ராஜ்மார்க்",
            bengali: "রাষ্ট্রীয় রাজমার্গ"
            }
        }
    ];
    
    // Return random result
    return mockTexts[Math.floor(Math.random() * mockTexts.length)];
}

function displayResults(results) {
    detectedText.textContent = results.detected;
    
    // Set initial transliteration (Hindi)
    const activeLang = document.querySelector('.lang-tab.active').dataset.lang;
    transliteratedText.textContent = results.translations[activeLang];
    
    // Store results for language switching
    window.translationResults = results.translations;
    
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Language Tab Functions
function switchLanguage(language) {
    // Update active tab
    langTabs.forEach(tab => tab.classList.remove('active'));
    document.querySelector(`[data-lang="${language}"]`).classList.add('active');
    
    // Update transliteration text
    if (window.translationResults) {
        transliteratedText.textContent = window.translationResults[language];
        
        // Add animation
        transliteratedText.style.opacity = '0.5';
        setTimeout(() => {
            transliteratedText.style.opacity = '1';
        }, 200);
    }
    
    // Save preference
    saveToStorage('defaultLanguage', language);
}

// Copy to Clipboard Function
async function copyToClipboard() {
    try {
        const textToCopy = transliteratedText.textContent;
        
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(textToCopy);
        } else {
            // Fallback for older browsers or non-secure contexts
            const textArea = document.createElement('textarea');
            textArea.value = textToCopy;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            textArea.remove();
        }
        
        // Show feedback
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        copyBtn.style.background = '#28a745';
        
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
            copyBtn.style.background = '';
        }, 2000);
        
        showNotification('Text copied to clipboard!', 'success');
        
    } catch (error) {
        console.error('Failed to copy:', error);
        showNotification('Failed to copy text. Please try again.', 'error');
    }
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${getNotificationIcon(type)}"></i>
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles if not present
    if (!document.querySelector('.notification-styles')) {
        addNotificationStyles();
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.add('notification-fadeout');
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
    
    // Manual close
    notification.querySelector('.notification-close').onclick = () => {
        notification.classList.add('notification-fadeout');
        setTimeout(() => notification.remove(), 300);
    };
}

function getNotificationIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

function addNotificationStyles() {
    const style = document.createElement('style');
    style.className = 'notification-styles';
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--surface-color);
            color: var(--text-color);
            padding: 15px 20px;
            border-radius: var(--border-radius);
            box-shadow: 0 4px 20px var(--shadow);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 1000;
            border-left: 4px solid var(--primary-color);
            max-width: 300px;
            animation: notification-slidein 0.3s ease;
        }
        
        .notification-success {
            border-left-color: #28a745;
        }
        
        .notification-error {
            border-left-color: #dc3545;
        }
        
        .notification-warning {
            border-left-color: #ffc107;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: var(--text-secondary);
            font-size: 1.2rem;
            cursor: pointer;
            margin-left: auto;
            padding: 0;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .notification-fadeout {
            animation: notification-slideout 0.3s ease;
        }
        
        @keyframes notification-slidein {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes notification-slideout {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        @media (max-width: 480px) {
            .notification {
                left: 20px;
                right: 20px;
                max-width: none;
            }
        }
    `;
    document.head.appendChild(style);
}

// Error Handling
function handleError(error, context) {
    console.error(`Error in ${context}:`, error);
    
    // Log error details for debugging
    const errorInfo = {
        context: context,
        message: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
    };
    
    console.log('Detailed error info:', errorInfo);
}

// Accessibility Functions
function initializeAccessibility() {
    // Add keyboard navigation for buttons
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                button.click();
            }
        });
    });
    
    // Add ARIA labels
    themeToggle.setAttribute('aria-label', 'Toggle dark/light theme');
    cameraBtn.setAttribute('aria-label', 'Take photo with camera');
    fileBtn.setAttribute('aria-label', 'Upload image file');
    captureBtn.setAttribute('aria-label', 'Capture photo');
    closeCameraBtn.setAttribute('aria-label', 'Close camera');
    processBtn.setAttribute('aria-label', 'Process uploaded image');
    copyBtn.setAttribute('aria-label', 'Copy transliterated text');
    
    // Add focus indicators
    const style = document.createElement('style');
    style.textContent = `
        button:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 2px;
        }
    `;
    document.head.appendChild(style);
}

// Performance Optimization
function optimizeImages() {
    // Lazy loading for feature icons
    const featureCards = document.querySelectorAll('.feature-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });
    
    featureCards.forEach(card => {
        observer.observe(card);
    });
}

// Mobile Optimization
function initializeMobileFeatures() {
    // Handle orientation changes
    window.addEventListener('orientationchange', () => {
        setTimeout(() => {
            if (currentStream && video.srcObject) {
                video.style.width = '100%';
                video.style.height = 'auto';
            }
        }, 500);
    });
    
    // Prevent zoom on double tap for buttons
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        let touchTime = 0;
        button.addEventListener('touchend', (e) => {
            const currentTime = new Date().getTime();
            const tapLength = currentTime - touchTime;
            if (tapLength < 500 && tapLength > 0) {
                e.preventDefault();
            }
            touchTime = currentTime;
        });
    });
}

// Settings Management
function initializeSettings() {
    // Apply saved settings
    const settings = {
        theme: getFromStorage('theme') || 'light',
        defaultLanguage: getFromStorage('defaultLanguage') || 'hindi'
    };
    
    // Apply default language
    if (settings.defaultLanguage) {
        const defaultTab = document.querySelector(`[data-lang="${settings.defaultLanguage}"]`);
        if (defaultTab) {
            langTabs.forEach(tab => tab.classList.remove('active'));
            defaultTab.classList.add('active');
        }
    }
}

// Drag and Drop Functionality
function initializeDragDrop() {
    const uploadContainer = document.querySelector('.upload-container');
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadContainer.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadContainer.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        uploadContainer.addEventListener(eventName, unhighlight, false);
    });
    
    uploadContainer.addEventListener('drop', handleDrop, false);
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    function highlight() {
        uploadContainer.classList.add('drag-over');
    }
    
    function unhighlight() {
        uploadContainer.classList.remove('drag-over');
    }
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                const url = URL.createObjectURL(file);
                displayPreview(url);
                capturedImage = file;
                showNotification('Image dropped successfully!', 'success');
            } else {
                showNotification('Please drop a valid image file.', 'error');
            }
        }
    }
}

// Event Listeners
function initializeEventListeners() {
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Camera controls
    cameraBtn.addEventListener('click', startCamera);
    captureBtn.addEventListener('click', captureImage);
    closeCameraBtn.addEventListener('click', stopCamera);
    
    // File upload
    fileBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    
    // Processing
    processBtn.addEventListener('click', processImage);
    
    // Language tabs
    langTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const language = tab.dataset.lang;
            switchLanguage(language);
        });
    });
    
    // Copy functionality
    copyBtn.addEventListener('click', copyToClipboard);
}

// Add Additional Styles
function addAdditionalStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .drag-over {
            border-color: var(--primary-color) !important;
            background: rgba(255, 107, 53, 0.1) !important;
            transform: scale(1.02);
        }
        
        .visible {
            opacity: 1;
            transform: translateY(0);
        }
        
        .feature-card {
           .feature-card {
  opacity: 1;
  transform: none;
}

        }
        
        .loading-spinner {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 3px solid rgba(255,255,255,.3);
            border-radius: 50%;
            border-top-color: #fff;
            animation: spin 1s ease-in-out infinite;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        .fade-in {
            animation: fadeIn 0.5s ease-in;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    console.log('Street Sign Transliterator loaded');
    
    try {
        initializeTheme();
        initializeEventListeners();
        initializeAccessibility();
        initializeSettings();
        initializeMobileFeatures();
        initializeDragDrop();
        optimizeImages();
        addAdditionalStyles();
        
        // Add fade-in effect to main content
        document.querySelector('.main').classList.add('fade-in');
        
        showNotification('Application loaded successfully!', 'success');
        console.log('Application initialized successfully');
        
    } catch (error) {
        handleError(error, 'Application initialization');
        showNotification('Failed to initialize application. Please refresh the page.', 'error');
    }
});

// Handle page visibility change
document.addEventListener('visibilitychange', () => {
    if (document.hidden && currentStream) {
        // Stop camera when page is hidden to save battery
        stopCamera();
    }
});

// Clean up resources when page is unloaded
window.addEventListener('beforeunload', () => {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    // Adjust camera preview on resize
    if (currentStream && video.srcObject) {
        setTimeout(() => {
            video.style.width = '100%';
            video.style.height = 'auto';
        }, 100);
    }
});

// Add console welcome message
console.log(`
%c🚀 Street Sign Transliterator - SIH 2025
%cBuilt with ❤️ for Smart India Hackathon
%cFeatures: Camera Capture, OCR, Multi-language Transliteration
`, 
'color: #ff6b35; font-size: 16px; font-weight: bold;',
'color: #666; font-size: 12px;',
'color: #004d7a; font-size: 10px;'
);