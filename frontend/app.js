// Configuration
const API_BASE_URL = 'http://localhost:8080/api';

// Global variables
let sessionId = null;
let studentId = null;
let examId = null;
let video;
let canvas;
let ctx;
let facemesh;
let detectionInterval;
let alertPollInterval;
let eventCount = 0;
let lastEventType = null;
let lastEventTime = 0;
let modelsLoaded = false;
let editor; // CodeMirror instance

// DOM Elements
const setupSection = document.getElementById('setupSection');
const examSection = document.getElementById('examSection');
const startExamBtn = document.getElementById('startExamBtn');
const endExamBtn = document.getElementById('endExamBtn');
const detectionStatus = document.getElementById('detectionStatus');
const faceCountEl = document.getElementById('faceCount');
const eventCountEl = document.getElementById('eventCount');
const alertsList = document.getElementById('alertsList');
const displayStudentId = document.getElementById('displayStudentId');

// Event Listeners
startExamBtn.addEventListener('click', startExam);
endExamBtn.addEventListener('click', endExam);

// Check if page is opened via file:// protocol
function checkProtocol() {
    if (window.location.protocol === 'file:') {
        const setupSection = document.getElementById('setupSection');
        if (setupSection) {
            setupSection.innerHTML = `
                <div style="padding: 20px; background: #fff3cd; border: 2px solid #ffc107; border-radius: 8px; margin-bottom: 20px;">
                    <h2 style="color: #856404; margin-bottom: 15px;">⚠️ Incorrect Access Method</h2>
                    <p style="color: #856404; margin-bottom: 10px; font-size: 16px;"><strong>You opened this file directly from your file system.</strong></p>
                    <p style="color: #856404; margin-bottom: 15px;">This application must be accessed through a web server for security reasons.</p>
                    <h3 style="color: #856404; margin-top: 20px; margin-bottom: 10px;">✅ How to Fix:</h3>
                    <ol style="color: #856404; line-height: 2; font-size: 15px;">
                        <li>Open your web browser</li>
                        <li>Type in the address bar: <code style="background: white; padding: 4px 8px; border-radius: 3px; font-size: 14px;">http://localhost:8000</code></li>
                        <li>Press Enter</li>
                    </ol>
                    <p style="color: #856404; margin-top: 15px; font-style: italic; font-weight: bold;">❌ Do NOT double-click the HTML file - use the URL above instead!</p>
                </div>
            `;
        }
        alert('🚨 ERROR: This page must be accessed via HTTP server!\n\n❌ You are using: file:// protocol\n✅ Please use: http://localhost:8000\n\nDo NOT open the HTML file directly. Use the URL in your browser!');
        return false;
    }
    return true;
}

// Check backend connection on page load
window.addEventListener('DOMContentLoaded', async () => {
    // First check protocol - stop if using file://
    if (!checkProtocol()) {
        return;
    }

    // Show connection status in UI
    const setupSection = document.getElementById('setupSection');
    let statusDiv = document.getElementById('connectionStatus');
    if (!statusDiv) {
        statusDiv = document.createElement('div');
        statusDiv.id = 'connectionStatus';
        statusDiv.style.cssText = 'padding: 15px; margin-bottom: 20px; border-radius: 8px; font-weight: 600;';
        setupSection.insertBefore(statusDiv, setupSection.firstChild);
    }
    statusDiv.innerHTML = '🔄 Checking backend connection...';
    statusDiv.style.background = '#fff3cd';
    statusDiv.style.border = '2px solid #ffc107';
    statusDiv.style.color = '#856404';

    try {
        const response = await fetch(`${API_BASE_URL}/health`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            },
            cache: 'no-cache'
        });
        if (response.ok) {
            const data = await response.json();
            console.log('✓ Backend connection successful:', data);
            statusDiv.innerHTML = '✅ Backend connected successfully! You can start the exam.';
            statusDiv.style.background = '#d4edda';
            statusDiv.style.border = '2px solid #c3e6cb';
            statusDiv.style.color = '#155724';

            // Auto-hide after 3 seconds
            setTimeout(() => {
                statusDiv.style.display = 'none';
            }, 3000);
        } else {
            throw new Error(`Backend returned status ${response.status}`);
        }
    } catch (error) {
        console.error('✗ Cannot connect to backend:', error.message);
        statusDiv.innerHTML = `
            ❌ <strong>Cannot connect to backend!</strong><br><br>
            <strong>Please ensure:</strong><br>
            1. Backend server is running on <code>http://localhost:8080</code><br>
            2. You accessed this page via <code>http://localhost:8000</code> (not file://)<br><br>
            <strong>Error:</strong> ${error.message}<br>
            Check the browser console (F12) for more details.
        `;
        statusDiv.style.background = '#f8d7da';
        statusDiv.style.border = '2px solid #f5c6cb';
        statusDiv.style.color = '#721c24';

        console.warn('Please ensure:');
        console.warn('1. Backend is running on http://localhost:8080');
        console.warn('2. Frontend is served via HTTP server (not file://)');
        console.warn('3. Check browser console for CORS errors');
    }
});

// Start Exam Function
async function startExam() {
    studentId = document.getElementById('studentId').value.trim();
    examId = document.getElementById('examId').value.trim();

    if (!studentId || !examId) {
        alert('Please enter both Student ID and Exam ID');
        return;
    }

    startExamBtn.disabled = true;
    startExamBtn.textContent = 'Starting...';

    try {
        console.log('Attempting to start session...', { studentId, examId, url: `${API_BASE_URL}/sessions/start` });

        // Create session on backend
        const response = await fetch(`${API_BASE_URL}/sessions/start`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ studentId, examId }),
            mode: 'cors',
            cache: 'no-cache'
        });

        console.log('Response received:', response.status, response.statusText);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Backend error response:', errorText);
            throw new Error(`Server returned ${response.status}: ${errorText || 'Failed to start session'}`);
        }

        const session = await response.json();
        console.log('Session created:', session);
        sessionId = session.sessionId;

        // Display session info
        // Update session info in sidebar
        if (displayStudentId) displayStudentId.textContent = studentId;

        // Initialize CodeMirror
        if (!editor) {
            editor = CodeMirror.fromTextArea(document.getElementById('codeEditor'), {
                mode: 'javascript',
                theme: 'dracula',
                lineNumbers: true,
                autoCloseBrackets: true,
                matchBrackets: true,
                tabSize: 2
            });
            editor.setValue(`function twoSum(nums, target) {
  // Write your solution here
  const map = new Map();
  
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
};`);
        }

        // Refresh editor after layout change
        setTimeout(() => {
            if (editor) editor.refresh();
        }, 100);

        // Setup camera and face detection
        await setupCamera();

        // Try to setup face detection, but don't block exam start if it fails
        try {
            await setupFaceDetection();
        } catch (faceDetectionError) {
            console.warn('⚠️ Face detection setup failed, but continuing with exam:', faceDetectionError);
            console.warn('Error details:', {
                message: faceDetectionError.message,
                stack: faceDetectionError.stack,
                name: faceDetectionError.name
            });
            detectionStatus.textContent = '⚠️ Face detection unavailable. Exam can still proceed.';
            detectionStatus.className = 'detection-status detection-warning';
            modelsLoaded = false; // Mark as not loaded so detection loop won't try to use it

            // Show user-friendly message
            setTimeout(() => {
                if (detectionStatus) {
                    detectionStatus.textContent = 'Face detection disabled - Exam continues normally';
                }
            }, 3000);
        }

        // Switch to exam view
        // Switch to exam view
        setupSection.classList.add('hidden');
        examSection.classList.remove('hidden');

        // Start detection loop (will handle case where models aren't loaded)
        startDetectionLoop();

        // Start polling for alerts
        startAlertPolling();

    } catch (error) {
        console.error('Error starting exam:', error);
        console.error('Error details:', {
            name: error.name,
            message: error.message,
            stack: error.stack
        });

        let errorMessage = 'Failed to start exam: ' + error.message;

        // Provide more helpful error messages
        if (error.message.includes('fetch') || error.message === 'Failed to fetch' || error.name === 'TypeError') {
            errorMessage = `Connection failed! Please ensure:
1. Backend server is running on http://localhost:8080
2. Frontend is served via a web server (not opened as file://)
3. Check browser console (F12) for more details
   
Current URL: ${window.location.href}
Backend URL: ${API_BASE_URL}/sessions/start

Try running: python3 -m http.server 8000
Then access: http://localhost:8000`;
        }

        alert(errorMessage);
        startExamBtn.disabled = false;
        startExamBtn.textContent = 'Start Exam';
    }
}

// Setup Camera
async function setupCamera() {
    video = document.getElementById('video');
    canvas = document.getElementById('canvas');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        video.srcObject = stream;

        // Ensure video plays
        video.play().catch(err => console.error('Video play error:', err));

        return new Promise((resolve) => {
            video.onloadedmetadata = () => {
                // Setup canvas after video is loaded
                if (canvas) {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    ctx = canvas.getContext('2d');
                }

                // Wait for video to actually start playing
                video.onplaying = () => {
                    console.log('Video is playing, dimensions:', video.videoWidth, 'x', video.videoHeight);
                    resolve();
                };

                // Fallback: resolve after metadata loads if playing event doesn't fire
                setTimeout(() => {
                    if (video.readyState >= 2) {
                        resolve();
                    }
                }, 1000);
            };
        });
    } catch (error) {
        console.error('Error accessing camera:', error);
        throw new Error('Camera access denied. Please allow camera access.');
    }
}

// Setup Face Detection using ml5.js FaceMesh
async function setupFaceDetection() {
    detectionStatus.textContent = 'Loading face detection model...';
    detectionStatus.className = 'detection-status detection-warning';

    // Wait for ml5 to be available
    if (typeof ml5 === 'undefined') {
        throw new Error('ml5.js library not loaded. Please check your internet connection.');
    }

    // Ensure video is ready and playing
    if (!video) {
        throw new Error('Video element not found.');
    }

    console.log('Initializing ml5.js FaceMesh...');

    // Ensure video is playing
    if (video.paused) {
        await video.play();
    }

    // Initialize ml5.js FaceMesh with error handling
    try {
        const options = {
            maxFaces: 1,
            refineLandmarks: true,
            flipHorizontal: false
        };

        // Initialize ml5.js FaceMesh (v1.x style uses promise)
        facemesh = await ml5.faceMesh(options);

        console.log('✅ FaceMesh model ready!');
        modelsLoaded = true;
        detectionStatus.textContent = 'Model loaded - Starting detection...';

        // Start continuous detection
        if (facemesh && typeof facemesh.detectStart === 'function') {
            console.log('Starting continuous detection with detectStart...');
            facemesh.detectStart(video, gotFaces);
        } else {
            console.warn('detectStart not found, falling back to manual detection loop');
        }

    } catch (initError) {
        console.error('FaceMesh initialization error:', initError);
        throw new Error('FaceMesh initialization failed: ' + initError.message);
    }
}

// Callback function for face detection results
function gotFaces(results) {
    console.log('🔍 gotFaces callback triggered!', results);

    // Handle different result formats from ml5.js FaceMesh
    let faces = [];

    if (results !== null && results !== undefined) {
        // ml5.js FaceMesh returns an array directly, or an object with faces property
        if (Array.isArray(results)) {
            faces = results;
            console.log('Results is array with', faces.length, 'faces');
        } else if (results.faces && Array.isArray(results.faces)) {
            faces = results.faces;
            console.log('Results has faces array with', faces.length, 'faces');
        } else if (results.predictions && Array.isArray(results.predictions)) {
            faces = results.predictions;
            console.log('Results has predictions array with', faces.length, 'faces');
        } else if (typeof results === 'object' && results.scaledMesh) {
            // Single face object with landmarks
            faces = [results];
            console.log('Results is single face object with landmarks');
        } else if (typeof results === 'object') {
            // Try to extract face data from object
            console.log('Results is object, keys:', Object.keys(results));
            // Check if it has landmark data
            if (results.landmarks || results.keypoints || results.scaledMesh) {
                faces = [results];
            }
        }
    } else {
        console.log('Results is null/undefined - no faces detected');
    }

    console.log('Final faces array:', faces.length, 'faces');

    if (faces.length === 0 && results) {
        console.warn('No faces found in results, but results exists:', results);
        console.warn('Result type:', typeof results, 'Is array:', Array.isArray(results));
    }

    processFaceDetections(faces);
}

// Detection Loop
function startDetectionLoop() {
    // Only start detection loop if models are loaded
    if (!modelsLoaded) {
        console.log('Skipping detection loop - models not loaded');
        return;
    }

    // ml5.js FaceMesh uses event-based detection via 'predict' event
    // Set up periodic checks and manual detection as backup
    if (!detectionInterval) {
        detectionInterval = setInterval(async () => {
            // Ensure canvas matches video dimensions
            if (canvas && video && video.readyState === 4) {
                if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                }
            }

            // Manual detection fallback - try calling detect directly
            if (facemesh && typeof facemesh.detect === 'function' && modelsLoaded) {
                try {
                    // In ml5.js 1.x, detect() requires the video element
                    const results = await facemesh.detect(video);
                    if (results) {
                        gotFaces(results);
                    }
                } catch (err) {
                    // Silent fail - event-based detection should work
                    console.debug('Manual detection attempt failed:', err.message);
                }
            }
        }, 1000); // Check every second
    }
}

// Process face detections from ml5.js FaceMesh
function processFaceDetections(predictions) {
    // Handle empty or invalid predictions
    if (!predictions) {
        predictions = [];
    }

    if (!Array.isArray(predictions)) {
        // If predictions is not an array, try to extract faces from the object
        if (predictions.faces && Array.isArray(predictions.faces)) {
            predictions = predictions.faces;
        } else {
            console.warn('Unexpected predictions format:', predictions);
            predictions = [];
        }
    }

    try {
        const faceCount = predictions.length;
        faceCountEl.textContent = faceCount;

        // Determine event type based on detection
        let eventType = null;
        let severity = null;
        let message = '';
        let statusClass = 'detection-ok';

        if (faceCount === 0) {
            eventType = 'NO_FACE_DETECTED';
            severity = 'HIGH';
            message = '⚠️ No face detected!';
            statusClass = 'detection-error';
        } else if (faceCount > 1) {
            eventType = 'MULTIPLE_FACES_DETECTED';
            severity = 'CRITICAL';
            message = '🚨 Multiple faces detected!';
            statusClass = 'detection-error';
        } else {
            // Single face detected - check position
            const prediction = predictions[0];

            // ml5.js FaceMesh provides landmarks, calculate bounding box from them
            let boundingBox = null;

            // Try different possible property names for landmarks
            const landmarks = prediction.scaledMesh || prediction.landmarks || prediction.keypoints || [];

            if (landmarks.length > 0) {
                const xs = landmarks.map(p => Array.isArray(p) ? p[0] : p.x);
                const ys = landmarks.map(p => Array.isArray(p) ? p[1] : p.y);
                const minX = Math.min(...xs.filter(x => !isNaN(x)));
                const maxX = Math.max(...xs.filter(x => !isNaN(x)));
                const minY = Math.min(...ys.filter(y => !isNaN(y)));
                const maxY = Math.max(...ys.filter(y => !isNaN(y)));

                if (!isNaN(minX) && !isNaN(maxX) && !isNaN(minY) && !isNaN(maxY)) {
                    boundingBox = {
                        x: minX,
                        y: minY,
                        width: maxX - minX,
                        height: maxY - minY
                    };
                }
            }

            // Also check if boundingBox is directly provided
            if (!boundingBox && prediction.boundingBox) {
                boundingBox = prediction.boundingBox;
            }

            if (boundingBox && boundingBox.width > 0 && boundingBox.height > 0 && video && video.videoWidth > 0) {
                const faceArea = boundingBox.width * boundingBox.height;
                const videoArea = video.videoWidth * video.videoHeight;
                const faceRatio = faceArea / videoArea;

                if (faceRatio > 0.6) {
                    eventType = 'FACE_TOO_CLOSE';
                    severity = 'MEDIUM';
                    message = '⚠️ Face too close to camera';
                    statusClass = 'detection-warning';
                } else if (faceRatio < 0.05) {
                    eventType = 'FACE_TOO_FAR';
                    severity = 'MEDIUM';
                    message = '⚠️ Face too far from camera';
                    statusClass = 'detection-warning';
                } else {
                    message = '✓ Face detected - Looking good!';
                    statusClass = 'detection-ok';
                }
            } else {
                message = '✓ Face detected - Looking good!';
                statusClass = 'detection-ok';
            }
        }

        // Update detection status
        detectionStatus.textContent = message;
        detectionStatus.className = 'detection-status ' + statusClass;

        // Debug logging (remove in production)
        if (faceCount > 0) {
            console.log('Face detected:', {
                count: faceCount,
                prediction: predictions[0],
                landmarks: predictions[0].scaledMesh ? predictions[0].scaledMesh.length : 0
            });
        }

        // Draw detections on canvas
        if (canvas && ctx && canvas.width > 0 && canvas.height > 0) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (predictions.length > 0) {
                ctx.strokeStyle = '#00FF00';
                ctx.lineWidth = 2;
                ctx.fillStyle = '#00FF00';

                predictions.forEach(prediction => {
                    // Calculate bounding box from landmarks
                    const landmarks = prediction.scaledMesh || prediction.landmarks || prediction.keypoints || [];

                    if (landmarks.length > 0) {
                        const xs = landmarks.map(p => Array.isArray(p) ? p[0] : (p.x || 0));
                        const ys = landmarks.map(p => Array.isArray(p) ? p[1] : (p.y || 0));
                        const validXs = xs.filter(x => !isNaN(x) && x > 0);
                        const validYs = ys.filter(y => !isNaN(y) && y > 0);

                        if (validXs.length > 0 && validYs.length > 0) {
                            const minX = Math.min(...validXs);
                            const maxX = Math.max(...validXs);
                            const minY = Math.min(...validYs);
                            const maxY = Math.max(...validYs);

                            // Draw bounding box
                            ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);

                            // Draw landmarks (sample every 5th point for performance)
                            landmarks.forEach((point, index) => {
                                if (index % 5 === 0) {
                                    const x = Array.isArray(point) ? point[0] : (point.x || 0);
                                    const y = Array.isArray(point) ? point[1] : (point.y || 0);
                                    if (!isNaN(x) && !isNaN(y) && x > 0 && y > 0) {
                                        ctx.beginPath();
                                        ctx.arc(x, y, 1, 0, 2 * Math.PI);
                                        ctx.fill();
                                    }
                                }
                            });
                        }
                    }
                });
            }
        }

        // Send event to backend if needed
        if (eventType) {
            const now = Date.now();
            if (eventType !== lastEventType || (now - lastEventTime) > 10000) {
                sendEvent(eventType, severity, message);
                lastEventType = eventType;
                lastEventTime = now;
            }
        } else {
            lastEventType = null;
        }

    } catch (error) {
        console.error('Error processing face detections:', error);
    }
}

// Detect Faces using ml5.js FaceMesh (backup method)
async function detectFaces() {
    if (!modelsLoaded || !facemesh || !video || video.readyState !== 4) {
        return;
    }

    // ml5.js FaceMesh runs automatically via event listener
    // This function is just a backup check
    try {
        // Resize canvas if needed
        if (canvas && ctx) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        }
    } catch (error) {
        console.error('Error in detectFaces:', error);
    }
}

// Send Event to Backend
async function sendEvent(eventType, severity, details) {
    try {
        const response = await fetch(`${API_BASE_URL}/proctoring/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sessionId,
                eventType,
                severity,
                details
            })
        });

        if (response.ok) {
            eventCount++;
            eventCountEl.textContent = eventCount;
            console.log('Event sent:', eventType);
        }
    } catch (error) {
        console.error('Error sending event:', error);
    }
}

// Start Alert Polling
function startAlertPolling() {
    alertPollInterval = setInterval(async () => {
        await fetchAlerts();
    }, 5000); // Poll every 5 seconds
}

// Fetch Alerts
async function fetchAlerts() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/proctoring/alerts/${sessionId}/unacknowledged`
        );

        if (response.ok) {
            const alerts = await response.json();
            // alertCountEl.textContent = alerts.length; // Removed in new UI

            if (alerts.length > 0) {
                displayAlerts(alerts);
            }
        }
    } catch (error) {
        console.error('Error fetching alerts:', error);
    }
}

// Display Alerts
function displayAlerts(alerts) {
    if (alerts.length === 0) {
        alertsList.innerHTML = '<p style="color: #666; font-style: italic;">No alerts yet</p>';
        return;
    }

    alertsList.innerHTML = alerts.map(alert => {
        const severity = alert.alertType.includes('CRITICAL') ||
            alert.alertType.includes('MULTIPLE') ? 'high' : '';
        const time = new Date(alert.timestamp).toLocaleTimeString();

        return `
            <div class="alert-item ${severity}">
                <strong>${alert.alertType}</strong>
                <div>${alert.description}</div>
                <div class="alert-time">${time}</div>
            </div>
        `;
    }).join('');
}

// End Exam
async function endExam() {
    if (!confirm('Are you sure you want to end the exam?')) {
        return;
    }

    endExamBtn.disabled = true;
    endExamBtn.textContent = 'Ending...';

    try {
        // Stop detection and polling
        if (detectionInterval) clearInterval(detectionInterval);
        if (alertPollInterval) clearInterval(alertPollInterval);

        // Stop camera
        if (video && video.srcObject) {
            video.srcObject.getTracks().forEach(track => track.stop());
        }

        // End session on backend
        const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/end`, {
            method: 'POST'
        });

        if (response.ok) {
            alert('Exam ended successfully!');
            location.reload();
        }
    } catch (error) {
        console.error('Error ending exam:', error);
        alert('Failed to end exam properly');
        location.reload();
    }
}

// Error handling
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});
