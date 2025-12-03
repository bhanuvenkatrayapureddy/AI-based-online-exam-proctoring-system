# 🔧 How to Access the Application

## ❌ WRONG WAY (Don't do this!)
- Double-clicking `index.html` file
- Opening file:// path in browser
- This will show "connection failed" error

## ✅ CORRECT WAY
1. Make sure both servers are running:
   - Backend: http://localhost:8080
   - Frontend: http://localhost:8000

2. Open your web browser (Chrome, Firefox, Edge, etc.)

3. Type in the address bar:
   ```
   http://localhost:8000
   ```

4. Press Enter

5. You should see the exam proctoring interface!

## 🚀 Quick Start Commands

If servers are not running:

```bash
# Terminal 1 - Start Backend
cd backend/proctoring-service
./mvnw spring-boot:run

# Terminal 2 - Start Frontend
cd frontend
python3 -m http.server 8000
```

Then open: **http://localhost:8000** in your browser

## 📝 Why file:// doesn't work
Browsers block API requests from `file://` URLs for security reasons. You MUST access the application through an HTTP server.

