🚨 Disaster Alert & Emergency Response System

A real-time disaster monitoring and alert management system built using Flask and Leaflet.js.

This system allows users to:
- Create disaster alerts
- Classify risk levels (High / Medium / Low)
- Track alerts on a live interactive map
- Update alert status (Active / Resolved / Escalated)
- Search and filter alerts
- View live statistics dashboard

 Features

✅ Create Alert with Location  
✅ Automatic Risk Classification  
✅ Real-Time Statistics Panel  
✅ Live Disaster Map (Leaflet.js)  
✅ Status Update (CRUD Operations)  
✅ Delete Alerts  
✅ Search Functionality  
✅ Timestamp Tracking  
✅ Validation & Error Handling  
✅ Debug Logging  
✅ JSON-based Data Storage  
✅ Unit Testing with PyTest 

🛠️ Tech Stack

**Backend**
- Python 3
- Flask

**Frontend**
- HTML
- CSS
- JavaScript

**Map Integration**
- Leaflet.js
- OpenStreetMap

**Testing**
- PyTest

**Project Structure**
disaster-alert-system/
│
├── app.py # Main Flask backend application
├── requirements.txt # Python dependencies
├── README.md # Project documentation
│
├── data/
│ └── alerts.json # JSON storage (acts as database)
│
├── templates/
│ └── index.html # Main UI page
│
├── static/
│ ├── style.css # Styling
│ └── script.js # Frontend logic
│
├── test_app.py # Unit test cases
│
└── venv/ # Virtual environment (not pushed to GitHub)

Installation & Setup

1.Clone Repository
git clone <your-repo-link>
cd disaster-alert-system
2. Create Virtual Environment
python -m venv venv
3. Install Dependencies
pip install -r requirements.txt
4. Run Application
python app.py
Open browser:http://127.0.0.1:5000

🔌 API Endpoints
Method	Endpoint	Description
GET	/	Load dashboard
GET	/alerts	Get all alerts
POST	/create-alert	Create new alert
DELETE	/alerts/<id>	Delete alert
PUT	/alerts/<id>/status	Update alert status

Running Tests
pytest test_app.py
