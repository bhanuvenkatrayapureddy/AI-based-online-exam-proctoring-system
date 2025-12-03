# AI-Based Online Exam Proctoring System

An intelligent proctoring system that uses AI for real-time monitoring of online exams with face detection and suspicious behavior alerts.

## Features

### Backend (Spring Boot)
- ✅ RESTful API for session management
- ✅ Real-time proctoring event tracking
- ✅ Automated alert generation
- ✅ Session lifecycle management (start/end/suspend)
- ✅ Event statistics and analytics
- ✅ CORS-enabled for frontend integration

### Frontend (HTML/JavaScript + ml5.js)
- ✅ Live webcam feed with face detection
- ✅ Real-time AI-based monitoring using ml5.js
- ✅ Multiple face detection
- ✅ Face distance monitoring (too close/far)
- ✅ No face detection alerts
- ✅ Live alert notifications
- ✅ Session management UI

## Technology Stack

- **Backend:** Java 17, Spring Boot 3.4.0, Maven
- **Frontend:** HTML5, CSS3, JavaScript (ES6+), ml5.js
- **AI/ML:** ml5.js FaceAPI for client-side detection
- **Storage:** In-memory (ConcurrentHashMap) - ready for database integration

## Project Structure

```
online-proctoring-system/
├── backend/
│   └── proctoring-service/
│       ├── src/main/java/.../
│       │   ├── model/          # Data models (ExamSession, ProctoringEvent, ProctoringAlert)
│       │   ├── service/        # Business logic (SessionService, ProctoringService, AlertService)
│       │   ├── controller/     # REST APIs (SessionController, ProctoringController, HealthController)
│       │   └── config/         # Configuration (WebConfig for CORS)
│       └── pom.xml
├── frontend/
│   ├── index.html              # Main UI
│   └── app.js                  # Application logic with ml5.js integration
└── README.md
```

## Getting Started

### Prerequisites
- Java 17 or higher
- Maven (or use included Maven wrapper)
- Modern web browser with camera access

### Running the Backend

1. Navigate to the backend directory:
```bash
cd backend/proctoring-service
```

2. Build the project:
```bash
./mvnw clean install
```

3. Run the application:
```bash
./mvnw spring-boot:run
```

The backend will start on `http://localhost:8080` with API base path `/api`

### Running the Frontend

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Open `index.html` in your browser or serve it with a local web server:
```bash
# Option 1: Direct file access
open index.html  # or double-click the file

# Option 2: Using Python's HTTP server
python3 -m http.server 8000

# Option 3: Using Node.js http-server
npx http-server -p 8000
```

3. Access the application at `http://localhost:8000` (if using a server)

**Important:** Grant camera permissions when prompted by your browser.

## API Endpoints

### Session Management
- `POST /api/sessions/start` - Start a new exam session
- `GET /api/sessions/{sessionId}` - Get session details
- `POST /api/sessions/{sessionId}/end` - End exam session
- `POST /api/sessions/{sessionId}/suspend` - Suspend exam session
- `GET /api/sessions` - Get all sessions

### Proctoring
- `POST /api/proctoring/events` - Submit proctoring event
- `GET /api/proctoring/events/{sessionId}` - Get all events for session
- `GET /api/proctoring/events/{sessionId}/recent` - Get recent events
- `GET /api/proctoring/events/{sessionId}/statistics` - Get event statistics
- `GET /api/proctoring/alerts/{sessionId}` - Get all alerts
- `GET /api/proctoring/alerts/{sessionId}/unacknowledged` - Get unacknowledged alerts
- `POST /api/proctoring/alerts/{alertId}/acknowledge` - Acknowledge an alert

### Health Check
- `GET /api/health` - Service health status

## Usage

1. **Start the backend server** (runs on port 8080)
2. **Open the frontend** in your browser
3. **Enter Student ID and Exam ID**
4. **Click "Start Exam"** - Camera will activate and face detection begins
5. **Take your exam** - The system monitors continuously:
   - Detects if no face is visible
   - Alerts on multiple faces
   - Monitors face position (too close/far)
   - Generates alerts for suspicious behavior
6. **Click "End Exam"** when finished

## Event Types

- `NO_FACE_DETECTED` - Student's face not visible
- `MULTIPLE_FACES_DETECTED` - More than one person detected
- `LOOKING_AWAY` - Student looking away from screen
- `FACE_TOO_CLOSE` - Face too close to camera
- `FACE_TOO_FAR` - Face too far from camera
- `SUSPICIOUS_BEHAVIOR` - General suspicious activity

## Severity Levels

- `LOW` - Minor issues
- `MEDIUM` - Moderate concerns
- `HIGH` - Serious violations
- `CRITICAL` - Immediate attention required

## Future Enhancements

- [ ] Database integration (PostgreSQL/MySQL)
- [ ] User authentication and authorization
- [ ] WebSocket for real-time communication
- [ ] Advanced AI models (gaze tracking, object detection)
- [ ] Audio analysis for additional monitoring
- [ ] Admin dashboard for exam oversight
- [x] Docker containerization
- [x] Kubernetes deployment
- [x] Jenkins CI/CD pipeline
- [ ] Video recording and playback
- [ ] Exam result integration

## Deployment

### Docker (Local Testing)
1. Build and run the services:
```bash
docker-compose up --build
```
2. Access the application:
- Frontend: `http://localhost:80`
- Backend: `http://localhost:8080`

### Kubernetes
1. Ensure you have a Kubernetes cluster running (e.g., Minikube, EKS, GKE).
2. Apply the manifests:
```bash
kubectl apply -f k8s/
```
3. Access the services based on your cluster configuration (NodePort or LoadBalancer).

### Jenkins CI/CD
1. Create a new Pipeline job in Jenkins.
2. Point it to your repository.
3. Ensure Jenkins has the necessary plugins (Docker, Kubernetes) and credentials configured as specified in the `Jenkinsfile`.

### Running Jenkins Locally (Docker)
To run Jenkins locally for testing:
```bash
docker run -d -p 8081:8080 -p 50000:50000 --name jenkins -v /var/run/docker.sock:/var/run/docker.sock -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts
```
- Access at `http://localhost:8081`
- Retrieve initial password: `docker logs jenkins`

## Testing

Run backend tests:
```bash
cd backend/proctoring-service
./mvnw test
```

## Development

### Adding New Event Types
1. Update `ProctoringEvent.EventType` enum in `model/ProctoringEvent.java`
2. Add detection logic in frontend `app.js`
3. Handle the event in `ProctoringService.java`

### Database Integration
1. Add JPA dependencies to `pom.xml`
2. Add `@Entity` annotations to models
3. Create repository interfaces
4. Configure `application.properties` with database settings

## License

This project is for educational purposes.

## Contributors

- Built with Spring Boot and ml5.js
- Face detection powered by ml5.js FaceAPI
