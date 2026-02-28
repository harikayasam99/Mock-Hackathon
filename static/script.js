// ---------------- CREATE ALERT ----------------
function createAlert() {
    let message = document.getElementById("message").value;
    let location = document.getElementById("location").value;

    fetch("/create-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            message: message,
            location: location
        })
    })
    .then(res => res.json())
    .then(data => {
        showResult(data.risk_level);
        loadAlerts();
        loadMarkers();
    });
}

// ---------------- SHOW RISK RESULT ----------------
function showResult(risk) {
    let resultDiv = document.getElementById("result");
    resultDiv.innerHTML = `<h2>Risk Level: ${risk}</h2>`;
}

// ---------------- DELETE ALERT ----------------
function deleteAlert(id) {
    fetch(`/alerts/${id}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(() => {
        loadAlerts();
        loadMarkers();
    });
}

// ---------------- UPDATE STATUS ----------------
function updateStatus(id, newStatus) {
    fetch(`/alerts/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
    })
    .then(res => res.json())
    .then(() => {
        loadAlerts();
        loadMarkers();
    });
}

// ---------------- LOAD ALERTS + STATS ----------------
function loadAlerts() {
    fetch("/alerts")
    .then(res => res.json())
    .then(data => {

        let total = data.length;
        let high = 0;
        let medium = 0;
        let low = 0;

        data.forEach(alert => {
            if (alert.risk_level === "High Risk") high++;
            else if (alert.risk_level === "Medium Risk") medium++;
            else if (alert.risk_level === "Low Risk") low++;
        });

        document.getElementById("totalCount").innerText = total;
        document.getElementById("highCount").innerText = high;
        document.getElementById("mediumCount").innerText = medium;
        document.getElementById("lowCount").innerText = low;

        let html = "";

        data.forEach((alert) => {
            let riskClass = alert.risk_level.toLowerCase().split(" ")[0];

            html += `
                <div class="alert-card ${riskClass}">
                    <strong>${alert.message}</strong><br>
                    Location: ${alert.location || "Not Provided"}<br>
                    Risk: ${alert.risk_level}<br>
                    Status: ${alert.status}<br>
                    Time: ${alert.timestamp}<br>

                    <select onchange="updateStatus('${alert.id}', this.value)">
                        <option value="Active" ${alert.status === "Active" ? "selected" : ""}>Active</option>
                        <option value="Resolved" ${alert.status === "Resolved" ? "selected" : ""}>Resolved</option>
                        <option value="Escalated" ${alert.status === "Escalated" ? "selected" : ""}>Escalated</option>
                    </select>

                    <br><br>
                    <button onclick="deleteAlert('${alert.id}')">Delete</button>
                </div>
            `;
        });

        document.getElementById("alerts").innerHTML = html;
    });
}

// ---------------- SEARCH FUNCTION ----------------
function searchAlerts() {
    let input = document.getElementById("searchInput").value.toLowerCase();
    let alertCards = document.getElementsByClassName("alert-card");

    for (let i = 0; i < alertCards.length; i++) {
        let text = alertCards[i].innerText.toLowerCase();
        alertCards[i].style.display = text.includes(input) ? "" : "none";
    }
}

// ---------------- MAP SECTION ----------------
let map;
let markersLayer;

// City to Coordinates Mapping
function getCoordinates(city) {

    if (!city) return [20.5937, 78.9629];

    city = city.trim().toLowerCase();

    const locations = {
        "andhra pradesh": [15.9129, 79.7400],
        "arunachal pradesh": [28.2180, 94.7278],
        "assam": [26.2006, 92.9376],
        "bihar": [25.0961, 85.3131],
        "chhattisgarh": [21.2787, 81.8661],
        "goa": [15.2993, 74.1240],
        "gujarat": [22.2587, 71.1924],
        "haryana": [29.0588, 76.0856],
        "himachal pradesh": [31.1048, 77.1734],
        "jharkhand": [23.6102, 85.2799],
        "karnataka": [15.3173, 75.7139],
        "kerala": [10.8505, 76.2711],
        "madhya pradesh": [22.9734, 78.6569],
        "maharashtra": [19.7515, 75.7139],
        "manipur": [24.6637, 93.9063],
        "meghalaya": [25.4670, 91.3662],
        "mizoram": [23.1645, 92.9376],
        "nagaland": [26.1584, 94.5624],
        "odisha": [20.9517, 85.0985],
        "punjab": [31.1471, 75.3412],
        "rajasthan": [27.0238, 74.2179],
        "sikkim": [27.5330, 88.5122],
        "tamil nadu": [11.1271, 78.6569],
        "telangana": [18.1124, 79.0193],
        "tripura": [23.9408, 91.9882],
        "uttar pradesh": [26.8467, 80.9462],
        "uttarakhand": [30.0668, 79.0193],
        "west bengal": [22.9868, 87.8550],

        "delhi": [28.6139, 77.2090],
        "mumbai": [19.0760, 72.8777],
        "chennai": [13.0827, 80.2707],
        "kolkata": [22.5726, 88.3639],
        "hyderabad": [17.3850, 78.4867],
        "bangalore": [12.9716, 77.5946]
    };

    return locations[city] || [20.5937, 78.9629];
}
// Initialize Map
function initMap() {
    map = L.map('map').setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    markersLayer = L.layerGroup().addTo(map);
    loadMarkers();
}

// Load Markers
function loadMarkers() {
    if (!markersLayer) return;

    markersLayer.clearLayers();

    fetch("/alerts")
    .then(res => res.json())
    .then(data => {
        data.forEach(alert => {

            let coords = getCoordinates(alert.location);
            let lat = coords[0];
            let lng = coords[1];

            let color = "blue";
            if (alert.risk_level === "High Risk") color = "red";
            else if (alert.risk_level === "Medium Risk") color = "orange";
            else if (alert.risk_level === "Low Risk") color = "green";

            L.circleMarker([lat, lng], {
                radius: 8,
                color: color,
                fillColor: color,
                fillOpacity: 0.8
            })
            .addTo(markersLayer)
            .bindPopup(`
                <strong>${alert.message}</strong><br>
                Location: ${alert.location}<br>
                Risk: ${alert.risk_level}<br>
                Status: ${alert.status}
            `);
        });
    });
}

// ---------------- PAGE LOAD ----------------
window.onload = function() {
    loadAlerts();
    initMap();
};