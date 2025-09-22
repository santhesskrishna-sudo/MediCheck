// Healthcare Application JavaScript

class HealthcareApp {
    constructor() {
        this.currentSection = 'dashboard';
        this.selectedBodyPart = null;
        this.selectedSymptoms = [];
        this.selectedRiskFactors = [];
        this.cameraStream = null;
        
        // Medical data
        this.skinConditions = [
            {
                name: "Acne",
                symptoms: ["red bumps", "whiteheads", "blackheads", "inflammation"],
                description: "Common skin condition affecting hair follicles",
                severity: "low",
                color_patterns: ["red", "white", "dark"],
                affected_areas: ["face", "back", "chest"]
            },
            {
                name: "Eczema",
                symptoms: ["dry patches", "redness", "itching", "scaling"],
                description: "Inflammatory skin condition causing dry, itchy patches",
                severity: "medium",
                color_patterns: ["red", "pink", "brown"],
                affected_areas: ["hands", "arms", "face", "legs"]
            },
            {
                name: "Psoriasis",
                symptoms: ["scaly patches", "silvery scales", "thick skin", "redness"],
                description: "Autoimmune condition causing rapid skin cell buildup",
                severity: "medium",
                color_patterns: ["red", "silver", "white"],
                affected_areas: ["elbows", "knees", "scalp", "lower back"]
            },
            {
                name: "Rosacea",
                symptoms: ["facial flushing", "red bumps", "swollen skin", "visible blood vessels"],
                description: "Chronic condition causing facial redness and inflammation",
                severity: "medium",
                color_patterns: ["red", "pink"],
                affected_areas: ["face", "nose", "cheeks"]
            },
            {
                name: "Melanoma Warning Signs",
                symptoms: ["asymmetric moles", "irregular borders", "color variation", "large diameter"],
                description: "Serious form of skin cancer requiring immediate attention",
                severity: "high",
                color_patterns: ["brown", "black", "red", "blue", "white"],
                affected_areas: ["any area exposed to sun"]
            }
        ];

        this.symptoms = {
            head: ["headache", "dizziness", "fatigue", "confusion", "memory problems", "eye pain", "vision changes"],
            chest: ["chest pain", "shortness of breath", "wheezing", "cough", "palpitations", "difficulty breathing"],
            abdomen: ["abdominal pain", "nausea", "vomiting", "diarrhea", "constipation", "bloating", "heartburn"],
            arms: ["numbness", "tingling", "weakness", "joint pain", "muscle pain", "swelling"],
            legs: ["leg pain", "swelling", "numbness", "weakness", "joint pain", "muscle cramps"],
            skin: ["rash", "redness", "itching", "dry skin", "bumps", "blisters", "discoloration", "scaling", "mole changes"]
        };

        this.conditions = [
            {
                name: "Common Cold",
                symptoms: ["runny nose", "congestion", "cough", "sore throat", "fatigue"],
                severity: "low",
                description: "Viral infection of the upper respiratory tract"
            },
            {
                name: "Gastroenteritis",
                symptoms: ["nausea", "vomiting", "diarrhea", "abdominal pain", "fever"],
                severity: "medium", 
                description: "Inflammation of the stomach and intestines"
            },
            {
                name: "Hypertension",
                symptoms: ["headache", "dizziness", "chest pain", "shortness of breath"],
                severity: "high",
                description: "High blood pressure requiring medical attention"
            },
            {
                name: "Diabetes Type 2",
                symptoms: ["frequent urination", "excessive thirst", "fatigue", "blurred vision"],
                severity: "high",
                description: "Metabolic disorder affecting blood sugar levels"
            }
        ];

        this.riskFactors = [
            "family history", "smoking", "obesity", "sedentary lifestyle", 
            "alcohol consumption", "stress", "poor diet", "high blood pressure"
        ];

        // Delay initialization to ensure DOM is loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.bindEvents();
        this.loadHistory();
        this.populateRiskFactors();
    }

    bindEvents() {
        // Navigation - Fixed to handle both nav buttons and dashboard cards
        document.querySelectorAll('[data-section]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const section = e.currentTarget.getAttribute('data-section');
                this.navigateToSection(section);
            });
        });

        // Dashboard card buttons - Fixed event binding
        document.querySelectorAll('.dashboard__card .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const card = e.currentTarget.closest('[data-section]');
                if (card) {
                    const section = card.getAttribute('data-section');
                    this.navigateToSection(section);
                }
            });
        });

        // Photo Analyzer - Use event delegation for dynamic buttons
        document.addEventListener('click', (e) => {
            if (e.target.id === 'camera-btn') {
                e.preventDefault();
                this.startCamera();
            }
            if (e.target.id === 'upload-btn') {
                e.preventDefault();
                this.uploadImage();
            }
            if (e.target.id === 'capture-photo-btn') {
                e.preventDefault();
                this.capturePhoto();
            }
            if (e.target.id === 'analyze-symptoms') {
                e.preventDefault();
                this.analyzeSymptoms();
            }
            if (e.target.id === 'clear-history') {
                e.preventDefault();
                this.clearHistory();
            }
            if (e.target.id === 'export-history') {
                e.preventDefault();
                this.exportHistory();
            }
        });

        // File input for image upload
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleImageUpload(e));
        }

        // Symptom Checker
        document.querySelectorAll('.body-part').forEach(part => {
            part.addEventListener('click', (e) => {
                e.preventDefault();
                this.selectBodyPart(e.currentTarget.getAttribute('data-part'));
            });
        });

        const severitySlider = document.getElementById('symptom-severity');
        if (severitySlider) {
            severitySlider.addEventListener('input', (e) => {
                const valueDisplay = document.getElementById('severity-value');
                if (valueDisplay) {
                    valueDisplay.textContent = e.target.value;
                }
            });
        }

        // Health Screening - Use event delegation to ensure form submission works
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'screening-form') {
                e.preventDefault();
                this.performHealthScreening();
            }
        });
    }

    navigateToSection(sectionName) {
        console.log('Navigating to:', sectionName); // Debug log
        
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('section--active');
        });

        // Show selected section
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('section--active');
        } else {
            console.error('Section not found:', sectionName);
            return;
        }

        // Update navigation buttons
        document.querySelectorAll('.nav__item').forEach(btn => {
            btn.classList.remove('nav__item--active');
        });
        
        const activeNavBtn = document.querySelector(`.nav__item[data-section="${sectionName}"]`);
        if (activeNavBtn) {
            activeNavBtn.classList.add('nav__item--active');
        }

        this.currentSection = sectionName;

        // Stop camera if leaving photo analyzer
        if (sectionName !== 'photo-analyzer' && this.cameraStream) {
            this.stopCamera();
        }
    }

    // Photo Analyzer Methods
    async startCamera() {
        console.log('Starting camera...'); // Debug log
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { width: 640, height: 480 } 
            });
            
            this.cameraStream = stream;
            const video = document.getElementById('camera-stream');
            const placeholder = document.querySelector('.photo-analyzer__placeholder');
            
            if (video && placeholder) {
                video.srcObject = stream;
                video.classList.remove('hidden');
                video.play();
                placeholder.style.display = 'none';
                this.addCaptureButton();
            }
        } catch (error) {
            console.error('Camera access denied:', error);
            alert('Camera access is required for photo capture. Please allow camera permissions and try again. If you\'re using a browser without camera support, try the upload function instead.');
        }
    }

    addCaptureButton() {
        if (!document.getElementById('capture-photo-btn')) {
            const captureBtn = document.createElement('button');
            captureBtn.id = 'capture-photo-btn';
            captureBtn.className = 'btn btn--primary';
            captureBtn.textContent = '📸 Capture Photo';
            
            const controls = document.querySelector('.photo-analyzer__controls');
            if (controls) {
                controls.appendChild(captureBtn);
            }
        }
    }

    capturePhoto() {
        console.log('Capturing photo...'); // Debug log
        const video = document.getElementById('camera-stream');
        const canvas = document.getElementById('capture-canvas');
        
        if (video && canvas) {
            const ctx = canvas.getContext('2d');
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            ctx.drawImage(video, 0, 0);

            // Convert to data URL and analyze
            const dataURL = canvas.toDataURL();
            this.displayImage(dataURL);
            this.analyzeImage(dataURL);
            this.stopCamera();
        }
    }

    stopCamera() {
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach(track => track.stop());
            this.cameraStream = null;
        }
        
        const video = document.getElementById('camera-stream');
        const placeholder = document.querySelector('.photo-analyzer__placeholder');
        
        if (video) {
            video.classList.add('hidden');
            video.srcObject = null;
        }
        if (placeholder) {
            placeholder.style.display = 'block';
        }
        
        const captureBtn = document.getElementById('capture-photo-btn');
        if (captureBtn) {
            captureBtn.remove();
        }
    }

    uploadImage() {
        console.log('Upload image clicked...'); // Debug log
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.click();
        } else {
            console.error('File input not found');
        }
    }

    handleImageUpload(event) {
        console.log('Handling image upload...'); // Debug log
        const file = event.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.displayImage(e.target.result);
                this.analyzeImage(e.target.result);
            };
            reader.readAsDataURL(file);
        } else {
            alert('Please select a valid image file.');
        }
    }

    displayImage(imageSrc) {
        const preview = document.getElementById('image-preview');
        if (preview) {
            preview.innerHTML = `<img src="${imageSrc}" alt="Uploaded image" style="max-width: 100%; height: auto; border-radius: 8px;">`;
        }
    }

    analyzeImage(imageSrc) {
        console.log('Analyzing image...'); // Debug log
        // Simulate image analysis
        const analysisResults = this.performImageAnalysis();
        this.displayImageResults(analysisResults);
        this.saveResult('photo-analysis', analysisResults);
    }

    performImageAnalysis() {
        // Simulate analysis based on skin conditions data
        const randomCondition = this.skinConditions[Math.floor(Math.random() * this.skinConditions.length)];
        const confidence = Math.floor(Math.random() * 40) + 60; // 60-100%
        
        return {
            primaryCondition: randomCondition,
            confidence: confidence,
            recommendations: [
                "Monitor the area for changes",
                "Keep the area clean and dry",
                "Consult a dermatologist if symptoms persist",
                "Avoid scratching or picking at the area"
            ],
            timestamp: new Date().toISOString()
        };
    }

    displayImageResults(results) {
        const resultsContainer = document.getElementById('analysis-results');
        const content = document.getElementById('results-content');
        
        if (content) {
            content.innerHTML = `
                <div class="result-item">
                    <div class="result-item__header">
                        <h4 class="result-item__title">${results.primaryCondition.name}</h4>
                        <span class="severity-badge severity-badge--${results.primaryCondition.severity}">
                            ${results.primaryCondition.severity.toUpperCase()}
                        </span>
                    </div>
                    <p><strong>Confidence:</strong> ${results.confidence}%</p>
                    <p><strong>Description:</strong> ${results.primaryCondition.description}</p>
                    <div class="recommendations">
                        <h4>📋 Recommendations</h4>
                        <ul>
                            ${results.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            `;
        }
        
        if (resultsContainer) {
            resultsContainer.classList.remove('hidden');
        }
    }

    // Symptom Checker Methods
    selectBodyPart(part) {
        console.log('Selecting body part:', part); // Debug log
        
        // Clear previous selection
        document.querySelectorAll('.body-part').forEach(el => {
            el.classList.remove('body-part--active');
        });

        // Select new part
        const selectedPart = document.querySelector(`[data-part="${part}"]`);
        if (selectedPart) {
            selectedPart.classList.add('body-part--active');
        }
        
        this.selectedBodyPart = part;

        // Update display
        const selectedArea = document.getElementById('selected-area');
        if (selectedArea) {
            selectedArea.textContent = part.charAt(0).toUpperCase() + part.slice(1);
        }

        // Populate symptoms for this body part
        this.populateSymptoms(part);
    }

    populateSymptoms(bodyPart) {
        const symptomsContainer = document.getElementById('symptom-options');
        const symptoms = this.symptoms[bodyPart] || [];
        
        if (symptomsContainer) {
            symptomsContainer.innerHTML = symptoms.map(symptom => `
                <span class="symptom-tag" data-symptom="${symptom}">${symptom}</span>
            `).join('');

            // Add click events to symptom tags using event delegation
            symptomsContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('symptom-tag')) {
                    this.toggleSymptom(e.target);
                }
            });
        }

        this.selectedSymptoms = [];
    }

    toggleSymptom(tag) {
        const symptom = tag.getAttribute('data-symptom');
        
        if (tag.classList.contains('symptom-tag--selected')) {
            tag.classList.remove('symptom-tag--selected');
            this.selectedSymptoms = this.selectedSymptoms.filter(s => s !== symptom);
        } else {
            tag.classList.add('symptom-tag--selected');
            this.selectedSymptoms.push(symptom);
        }
    }

    analyzeSymptoms() {
        console.log('Analyzing symptoms...'); // Debug log
        
        if (!this.selectedBodyPart || this.selectedSymptoms.length === 0) {
            alert('Please select a body area and at least one symptom.');
            return;
        }

        const durationEl = document.getElementById('symptom-duration');
        const severityEl = document.getElementById('symptom-severity');
        
        const duration = durationEl ? durationEl.value : '';
        const severity = severityEl ? severityEl.value : '5';

        const results = this.performSymptomAnalysis(this.selectedSymptoms, duration, severity);
        this.displaySymptomResults(results);
        this.saveResult('symptom-check', results);
    }

    performSymptomAnalysis(symptoms, duration, severity) {
        // Find matching conditions
        const matchingConditions = this.conditions.filter(condition => {
            const matches = condition.symptoms.filter(symptom => 
                symptoms.some(selected => selected.includes(symptom.toLowerCase()))
            ).length;
            return matches > 0;
        }).map(condition => {
            const matchCount = condition.symptoms.filter(symptom => 
                symptoms.some(selected => selected.includes(symptom.toLowerCase()))
            ).length;
            const matchPercentage = (matchCount / condition.symptoms.length) * 100;
            
            return {
                ...condition,
                matchPercentage: Math.round(matchPercentage)
            };
        }).sort((a, b) => b.matchPercentage - a.matchPercentage);

        const urgencyLevel = this.calculateUrgency(severity, duration, matchingConditions[0]?.severity);

        return {
            bodyPart: this.selectedBodyPart,
            symptoms: symptoms,
            duration: duration,
            severity: severity,
            matchingConditions: matchingConditions,
            urgencyLevel: urgencyLevel,
            timestamp: new Date().toISOString()
        };
    }

    calculateUrgency(severity, duration, conditionSeverity) {
        const severityScore = parseInt(severity);
        let urgencyScore = severityScore;

        if (duration === 'hours') urgencyScore += 2;
        else if (duration === 'days') urgencyScore += 1;
        
        if (conditionSeverity === 'high') urgencyScore += 3;
        else if (conditionSeverity === 'medium') urgencyScore += 1;

        if (urgencyScore <= 4) return 'low';
        else if (urgencyScore <= 7) return 'medium';
        else return 'high';
    }

    displaySymptomResults(results) {
        const resultsContainer = document.getElementById('symptom-results');
        const content = document.getElementById('symptom-results-content');
        
        const urgencyColors = { low: 'success', medium: 'warning', high: 'error' };
        
        if (content) {
            content.innerHTML = `
                <div class="result-item">
                    <div class="result-item__header">
                        <h4 class="result-item__title">Assessment Summary</h4>
                        <span class="status status--${urgencyColors[results.urgencyLevel]}">
                            ${results.urgencyLevel.toUpperCase()} PRIORITY
                        </span>
                    </div>
                    <p><strong>Body Area:</strong> ${results.bodyPart}</p>
                    <p><strong>Symptoms:</strong> ${results.symptoms.join(', ')}</p>
                    <p><strong>Duration:</strong> ${results.duration || 'Not specified'}</p>
                    <p><strong>Severity:</strong> ${results.severity}/10</p>
                </div>
                
                <div class="result-item">
                    <h4>Possible Conditions</h4>
                    ${results.matchingConditions.length > 0 ? 
                        results.matchingConditions.map(condition => `
                            <div style="margin-bottom: 16px; padding: 12px; background: var(--color-bg-1); border-radius: 8px;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                    <strong>${condition.name}</strong>
                                    <span class="severity-badge severity-badge--${condition.severity}">
                                        ${condition.matchPercentage}% match
                                    </span>
                                </div>
                                <p style="margin: 0; color: var(--color-text-secondary);">${condition.description}</p>
                            </div>
                        `).join('') : 
                        '<p>No matching conditions found in our database.</p>'
                    }
                </div>

                <div class="recommendations">
                    <h4>📋 Next Steps</h4>
                    <ul>
                        ${this.getSymptomRecommendations(results.urgencyLevel).map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            `;
        }
        
        if (resultsContainer) {
            resultsContainer.classList.remove('hidden');
        }
    }

    getSymptomRecommendations(urgencyLevel) {
        const recommendations = {
            low: [
                "Monitor symptoms for changes",
                "Rest and maintain good hydration",
                "Consider over-the-counter remedies if appropriate",
                "Consult a healthcare provider if symptoms worsen"
            ],
            medium: [
                "Schedule an appointment with your healthcare provider",
                "Monitor symptoms closely",
                "Avoid strenuous activities",
                "Keep a symptom diary"
            ],
            high: [
                "Seek immediate medical attention",
                "Consider visiting urgent care or emergency room",
                "Do not delay medical consultation",
                "Have someone accompany you if possible"
            ]
        };
        
        return recommendations[urgencyLevel] || recommendations.medium;
    }

    // Health Screening Methods
    populateRiskFactors() {
        const container = document.getElementById('risk-factors');
        if (container) {
            container.innerHTML = this.riskFactors.map(factor => `
                <span class="risk-factor" data-factor="${factor}">${factor}</span>
            `).join('');

            // Use event delegation for risk factors
            container.addEventListener('click', (e) => {
                if (e.target.classList.contains('risk-factor')) {
                    this.toggleRiskFactor(e.target);
                }
            });
        }
    }

    toggleRiskFactor(element) {
        const factor = element.getAttribute('data-factor');
        
        if (element.classList.contains('risk-factor--selected')) {
            element.classList.remove('risk-factor--selected');
            this.selectedRiskFactors = this.selectedRiskFactors.filter(f => f !== factor);
        } else {
            element.classList.add('risk-factor--selected');
            this.selectedRiskFactors.push(factor);
        }
    }

    performHealthScreening() {
        console.log('Performing health screening...'); // Debug log
        
        const ageEl = document.getElementById('age');
        const heightEl = document.getElementById('height');
        const weightEl = document.getElementById('weight');
        const systolicEl = document.getElementById('systolic');
        const diastolicEl = document.getElementById('diastolic');

        const age = ageEl ? parseInt(ageEl.value) : 0;
        const height = heightEl ? parseInt(heightEl.value) : 0;
        const weight = weightEl ? parseInt(weightEl.value) : 0;
        const systolic = systolicEl ? systolicEl.value : '';
        const diastolic = diastolicEl ? diastolicEl.value : '';

        if (age === 0 || height === 0 || weight === 0) {
            alert('Please fill in all required fields (age, height, weight).');
            return;
        }

        const results = this.calculateHealthMetrics(age, height, weight, systolic, diastolic);
        this.displayScreeningResults(results);
        this.saveResult('health-screening', results);
    }

    calculateHealthMetrics(age, height, weight, systolic, diastolic) {
        // Calculate BMI
        const heightInMeters = height / 100;
        const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
        
        // BMI category
        let bmiCategory, bmiStatus;
        if (bmi < 18.5) {
            bmiCategory = 'Underweight';
            bmiStatus = 'warning';
        } else if (bmi < 25) {
            bmiCategory = 'Normal';
            bmiStatus = 'success';
        } else if (bmi < 30) {
            bmiCategory = 'Overweight';
            bmiStatus = 'warning';
        } else {
            bmiCategory = 'Obese';
            bmiStatus = 'error';
        }

        // Blood pressure analysis
        let bpCategory, bpStatus;
        if (systolic && diastolic) {
            const sys = parseInt(systolic);
            const dia = parseInt(diastolic);
            
            if (sys < 120 && dia < 80) {
                bpCategory = 'Normal';
                bpStatus = 'success';
            } else if (sys < 130 && dia < 80) {
                bpCategory = 'Elevated';
                bpStatus = 'warning';
            } else if (sys < 140 || dia < 90) {
                bpCategory = 'High (Stage 1)';
                bpStatus = 'warning';
            } else {
                bpCategory = 'High (Stage 2)';
                bpStatus = 'error';
            }
        }

        // Risk assessment
        const riskScore = this.calculateRiskScore(age, bmi, this.selectedRiskFactors);
        
        return {
            bmi: bmi,
            bmiCategory: bmiCategory,
            bmiStatus: bmiStatus,
            bloodPressure: systolic && diastolic ? `${systolic}/${diastolic}` : 'Not provided',
            bpCategory: bpCategory,
            bpStatus: bpStatus,
            riskScore: riskScore,
            riskFactors: this.selectedRiskFactors,
            recommendations: this.getHealthRecommendations(bmiCategory, bpCategory, riskScore),
            timestamp: new Date().toISOString()
        };
    }

    calculateRiskScore(age, bmi, riskFactors) {
        let score = 0;
        
        // Age factor
        if (age > 65) score += 3;
        else if (age > 45) score += 2;
        else if (age > 30) score += 1;
        
        // BMI factor
        if (bmi >= 30) score += 3;
        else if (bmi >= 25) score += 2;
        else if (bmi < 18.5) score += 1;
        
        // Risk factors
        score += riskFactors.length;
        
        if (score <= 3) return 'low';
        else if (score <= 6) return 'medium';
        else return 'high';
    }

    getHealthRecommendations(bmiCategory, bpCategory, riskScore) {
        const recommendations = [];
        
        if (bmiCategory === 'Overweight' || bmiCategory === 'Obese') {
            recommendations.push('Consider a weight management program');
            recommendations.push('Increase physical activity to at least 150 minutes per week');
        }
        
        if (bpCategory && (bpCategory.includes('High') || bpCategory === 'Elevated')) {
            recommendations.push('Monitor blood pressure regularly');
            recommendations.push('Reduce sodium intake and maintain a healthy diet');
        }
        
        if (riskScore === 'high') {
            recommendations.push('Schedule regular check-ups with your healthcare provider');
            recommendations.push('Consider lifestyle modifications to reduce risk factors');
        }
        
        recommendations.push('Maintain a balanced diet rich in fruits and vegetables');
        recommendations.push('Get adequate sleep (7-9 hours per night)');
        recommendations.push('Manage stress through relaxation techniques');
        
        return recommendations;
    }

    displayScreeningResults(results) {
        const resultsContainer = document.getElementById('screening-results');
        const content = document.getElementById('screening-results-content');
        
        if (content) {
            content.innerHTML = `
                <div class="health-metrics">
                    <div class="metric">
                        <span class="metric__value">${results.bmi}</span>
                        <div class="metric__label">BMI</div>
                        <div class="status status--${results.bmiStatus}">${results.bmiCategory}</div>
                    </div>
                    
                    ${results.bpCategory ? `
                    <div class="metric">
                        <span class="metric__value">${results.bloodPressure}</span>
                        <div class="metric__label">Blood Pressure</div>
                        <div class="status status--${results.bpStatus}">${results.bpCategory}</div>
                    </div>
                    ` : ''}
                    
                    <div class="metric">
                        <span class="metric__value">${results.riskScore.toUpperCase()}</span>
                        <div class="metric__label">Overall Risk</div>
                    </div>
                </div>
                
                ${results.riskFactors.length > 0 ? `
                <div class="result-item">
                    <h4>Selected Risk Factors</h4>
                    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                        ${results.riskFactors.map(factor => `
                            <span class="status status--warning">${factor}</span>
                        `).join('')}
                    </div>
                </div>
                ` : ''}
                
                <div class="recommendations">
                    <h4>🎯 Personalized Recommendations</h4>
                    <ul>
                        ${results.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            `;
        }
        
        if (resultsContainer) {
            resultsContainer.classList.remove('hidden');
        }
    }

    // Results History Methods
    saveResult(type, data) {
        try {
            const results = JSON.parse(localStorage.getItem('healthResults') || '[]');
            results.unshift({
                id: Date.now(),
                type: type,
                data: data,
                timestamp: new Date().toISOString()
            });
            
            // Keep only last 50 results
            if (results.length > 50) {
                results.splice(50);
            }
            
            localStorage.setItem('healthResults', JSON.stringify(results));
            this.loadHistory();
        } catch (error) {
            console.error('Error saving result:', error);
        }
    }

    loadHistory() {
        try {
            const results = JSON.parse(localStorage.getItem('healthResults') || '[]');
            const container = document.getElementById('history-list');
            
            if (!container) return;
            
            if (results.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <span>📊</span>
                        <p>No assessment history found. Complete an assessment to see results here.</p>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = results.map(result => `
                <div class="history-item">
                    <div class="history-item__header">
                        <span class="history-item__type">${this.getTypeLabel(result.type)}</span>
                        <span class="history-item__date">${new Date(result.timestamp).toLocaleDateString()}</span>
                    </div>
                    <div class="history-item__summary">
                        ${this.getResultSummary(result)}
                    </div>
                    <div class="history-item__actions">
                        <button class="btn btn--sm btn--outline" onclick="app.viewResult(${result.id})">
                            View Details
                        </button>
                        <button class="btn btn--sm btn--secondary" onclick="app.deleteResult(${result.id})">
                            Delete
                        </button>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('Error loading history:', error);
        }
    }

    getTypeLabel(type) {
        const labels = {
            'photo-analysis': '📷 Photo Analysis',
            'symptom-check': '🩺 Symptom Check',
            'health-screening': '📋 Health Screening'
        };
        return labels[type] || type;
    }

    getResultSummary(result) {
        try {
            switch (result.type) {
                case 'photo-analysis':
                    return `Analysis detected: ${result.data.primaryCondition.name} (${result.data.confidence}% confidence)`;
                case 'symptom-check':
                    return `Checked ${result.data.bodyPart} symptoms - ${result.data.urgencyLevel.toUpperCase()} priority`;
                case 'health-screening':
                    return `BMI: ${result.data.bmi}, Risk Level: ${result.data.riskScore.toUpperCase()}`;
                default:
                    return 'Health assessment completed';
            }
        } catch (error) {
            return 'Health assessment completed';
        }
    }

    viewResult(id) {
        try {
            const results = JSON.parse(localStorage.getItem('healthResults') || '[]');
            const result = results.find(r => r.id === id);
            if (result) {
                // Create modal or detailed view
                alert(`Detailed view for ${this.getTypeLabel(result.type)} from ${new Date(result.timestamp).toLocaleString()}\n\n${this.getResultSummary(result)}`);
            }
        } catch (error) {
            console.error('Error viewing result:', error);
        }
    }

    deleteResult(id) {
        if (confirm('Are you sure you want to delete this result?')) {
            try {
                const results = JSON.parse(localStorage.getItem('healthResults') || '[]');
                const filteredResults = results.filter(r => r.id !== id);
                localStorage.setItem('healthResults', JSON.stringify(filteredResults));
                this.loadHistory();
            } catch (error) {
                console.error('Error deleting result:', error);
            }
        }
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all history? This action cannot be undone.')) {
            try {
                localStorage.removeItem('healthResults');
                this.loadHistory();
            } catch (error) {
                console.error('Error clearing history:', error);
            }
        }
    }

    exportHistory() {
        try {
            const results = JSON.parse(localStorage.getItem('healthResults') || '[]');
            if (results.length === 0) {
                alert('No results to export.');
                return;
            }
            
            const exportData = {
                exportDate: new Date().toISOString(),
                totalResults: results.length,
                results: results
            };
            
            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `health-results-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting history:', error);
            alert('Error exporting results. Please try again.');
        }
    }
}

// Initialize the application
const app = new HealthcareApp();

// Make app globally available for onclick handlers
window.app = app;

// Global error handler
window.addEventListener('error', (error) => {
    console.error('Application error:', error);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (app.cameraStream) {
        app.stopCamera();
    }
});