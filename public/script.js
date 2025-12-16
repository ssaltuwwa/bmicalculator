document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const form = document.getElementById('bmi-form');
    const resultSection = document.getElementById('result');
    const errorSection = document.getElementById('error');
    const dialValue = document.getElementById('dial-value');
    const bmiDial = document.querySelector('.bmi-dial');
    const dialProgress = document.querySelector('.dial-progress');
    
    // Height quick select buttons
    const heightButtons = document.querySelectorAll('.select-button');
    heightButtons.forEach(button => {
        button.addEventListener('click', function() {
            const heightValue = this.getAttribute('data-height');
            document.getElementById('height').value = heightValue;
            
            // Update active state
            heightButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Slider sync with input
    const weightSlider = document.getElementById('weight-slider');
    const weightInput = document.getElementById('weight');
    
    weightSlider.addEventListener('input', function() {
        weightInput.value = this.value;
        animateValueChange(weightInput);
    });
    
    weightInput.addEventListener('input', function() {
        weightSlider.value = this.value;
        animateValueChange(this);
    });
    
    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get and validate inputs
        const weight = parseFloat(document.getElementById('weight').value);
        const height = parseFloat(document.getElementById('height').value);
        
        // Validate
        if (!validateInputs(weight, height)) {
            return;
        }
        
        // Show loading state
        showLoading();
        
        try {
            // Send to server
            const response = await fetch('/calculate-bmi', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ weight, height })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Server error');
            }
            
            // Display result with animations
            await displayResultWithAnimations(data, weight, height);
            
        } catch (error) {
            showError(error.message);
        } finally {
            hideLoading();
        }
    });
    
    // Input validation
    function validateInputs(weight, height) {
        if (!weight || !height || weight <= 0 || height <= 0) {
            showError('Please enter valid positive numbers');
            return false;
        }
        
        if (weight < 20 || weight > 300) {
            showError('Weight should be between 20 and 300 kg');
            return false;
        }
        
        if (height < 0.5 || height > 2.5) {
            showError('Height should be between 0.5 and 2.5 meters');
            return false;
        }
        
        return true;
    }
    
    // Display result with animations
    async function displayResultWithAnimations(data, weight, height) {
        const bmi = parseFloat(data.bmi);
        const bmiValue = document.getElementById('bmi-value');
        const bmiCategory = document.getElementById('bmi-category');
        const bmiMessage = document.getElementById('bmi-message');
        const bmiIndicator = document.getElementById('bmi-indicator');
        const detailWeight = document.getElementById('detail-weight');
        const detailHeight = document.getElementById('detail-height');
        const detailAnalysis = document.getElementById('detail-analysis');
        const scalePosition = document.getElementById('scale-position');
        const bmiStatus = document.getElementById('bmi-status');
        
        // Hide previous error
        hideError();
        
        // Update details
        detailWeight.textContent = `${weight.toFixed(1)} kg`;
        detailHeight.textContent = `${height.toFixed(2)} m`;
        detailAnalysis.textContent = data.category;
        
        // 1. Animate dial first
        await animateDial(bmi, data.color);
        
        // 2. Animate main BMI value
        await animateValue(bmiValue, 0, bmi, 1000);
        
        // 3. Update category with color animation
        bmiCategory.textContent = data.category;
        bmiCategory.style.color = data.color;
        
        // 4. Update status message
        const statusMessages = {
            'blue': 'Consider nutritional counseling',
            'green': 'Excellent health indicators',
            'orange': 'Moderate lifestyle adjustments needed',
            'red': 'Medical consultation recommended'
        };
        
        bmiStatus.textContent = statusMessages[data.color] || '';
        bmiStatus.style.color = data.color;
        
        // 5. Update scale position
        scalePosition.textContent = `${data.bmi} (${data.category})`;
        
        // 6. Update message
        bmiMessage.textContent = data.message;
        
        // 7. Move indicator on scale
        moveIndicatorWithSpring(bmiIndicator, bmi);
        
        // 8. Show result section with animation
        showResultWithAnimation();
    }
    
    // Animate dial with progress ring
    function animateDial(targetBMI, color) {
        return new Promise(resolve => {
            let current = 0;
            const increment = targetBMI / 60; // 60 frames for 1 second
            const colors = {
                'blue': '#007AFF',
                'green': '#98e698',
                'orange': '#FF9500',
                'red': '#FF3B30'
            };
            
            // Calculate angle for progress ring (0-360 degrees)
            const maxAngle = 270; // 270 degrees for visual effect
            const targetAngle = Math.min((targetBMI / 40) * maxAngle, maxAngle);
            
            const animate = () => {
                current += increment;
                if (current >= targetBMI) {
                    dialValue.textContent = targetBMI.toFixed(2);
                    
                    // Set final progress ring
                    dialProgress.style.background = `conic-gradient(
                        ${colors[color] || colors.blue} 0deg,
                        ${colors[color] || colors.blue} ${targetAngle}deg,
                        transparent ${targetAngle}deg,
                        transparent 360deg
                    )`;
                    
                    resolve();
                } else {
                    dialValue.textContent = current.toFixed(2);
                    
                    // Animate progress ring
                    const currentAngle = Math.min((current / 40) * maxAngle, maxAngle);
                    dialProgress.style.background = `conic-gradient(
                        ${colors[color] || colors.blue} 0deg,
                        ${colors[color] || colors.blue} ${currentAngle}deg,
                        transparent ${currentAngle}deg,
                        transparent 360deg
                    )`;
                    
                    requestAnimationFrame(animate);
                }
            };
            
            // Reset dial first
            dialProgress.style.background = 'conic-gradient(transparent 0deg, transparent 360deg)';
            requestAnimationFrame(animate);
        });
    }
    
    // Animate value counting
    function animateValue(element, start, end, duration) {
        return new Promise(resolve => {
            element.textContent = start.toFixed(2);
            
            let current = start;
            const range = end - start;
            const increment = range / (duration / 16); // 60fps
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= end) {
                    element.textContent = end.toFixed(2);
                    clearInterval(timer);
                    resolve();
                } else {
                    element.textContent = current.toFixed(2);
                }
            }, 16);
        });
    }
    
    // Move indicator with spring animation
    function moveIndicatorWithSpring(indicator, bmi) {
        let position;
        
        // Calculate position based on BMI
        if (bmi < 18.5) position = 12.5;
        else if (bmi < 25) position = 37.5;
        else if (bmi < 30) position = 62.5;
        else position = 87.5;
        
        // Add fine-tuning
        if (bmi < 18.5) position = 10 + (bmi / 18.5 * 15);
        else if (bmi < 25) position = 25 + ((bmi - 18.5) / 6.5 * 25);
        else if (bmi < 30) position = 50 + ((bmi - 25) / 5 * 25);
        else position = 75 + Math.min(((bmi - 30) / 20 * 25), 20);
        
        // Spring animation
        indicator.style.transition = 'left 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
        indicator.style.left = `${position}%`;
        
        // Add bounce effect
        setTimeout(() => {
            indicator.style.transform = 'translateX(-50%) scale(1.1)';
            setTimeout(() => {
                indicator.style.transform = 'translateX(-50%) scale(1)';
            }, 150);
        }, 1200);
    }
    
    // Show result with animation
    function showResultWithAnimation() {
        resultSection.classList.remove('hidden');
        resultSection.style.opacity = '0';
        resultSection.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            resultSection.style.transition = 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)';
            resultSection.style.opacity = '1';
            resultSection.style.transform = 'translateY(0)';
        }, 100);
    }
    
    // Error handling
    function showError(message) {
        const errorMessage = document.getElementById('error-message');
        errorMessage.textContent = message;
        
        errorSection.classList.remove('hidden');
        errorSection.style.opacity = '0';
        errorSection.style.transform = 'scale(0.9)';
        
        setTimeout(() => {
            errorSection.style.transition = 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
            errorSection.style.opacity = '1';
            errorSection.style.transform = 'scale(1)';
        }, 100);
    }
    
    function hideError() {
        errorSection.classList.add('hidden');
    }
    
    // Loading state
    function showLoading() {
        const button = form.querySelector('button[type="submit"]');
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Calculating...</span>';
        button.disabled = true;
        
        // Add pulsing animation to dial
        bmiDial.style.animation = 'pulse 1s infinite';
    }
    
    function hideLoading() {
        const button = form.querySelector('button[type="submit"]');
        button.innerHTML = '<i class="fas fa-calculator"></i><span>Calculate BMI</span><i class="fas fa-arrow-right"></i>';
        button.disabled = false;
        
        // Remove pulsing animation
        bmiDial.style.animation = 'rotateDial 20s linear infinite';
    }
    
    // Input animation
    function animateValueChange(input) {
        input.style.transform = 'scale(1.02)';
        input.style.boxShadow = '0 0 0 3px rgba(0, 122, 255, 0.2)';
        
        setTimeout(() => {
            input.style.transition = 'all 0.2s';
            input.style.transform = 'scale(1)';
            input.style.boxShadow = 'none';
        }, 200);
    }
    
    // Add CSS for spinner animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.8; }
        }
        
        .fa-spinner {
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    
    // Add input change listeners
    document.getElementById('weight').addEventListener('input', () => {
        hideError();
        if (!resultSection.classList.contains('hidden')) {
            resultSection.classList.add('hidden');
        }
    });
    
    document.getElementById('height').addEventListener('input', () => {
        hideError();
        if (!resultSection.classList.contains('hidden')) {
            resultSection.classList.add('hidden');
        }
    });
    
    // Initialize with some animation
    setTimeout(() => {
        document.querySelector('.hero-badge').classList.add('fade-in');
        document.querySelector('.hero-title').classList.add('fade-in');
        document.querySelector('.hero-description').classList.add('fade-in');
        document.querySelector('.hero-stats').classList.add('fade-in');
    }, 300);
});