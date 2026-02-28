function createAlert() {
    let message = document.getElementById("message").value;

    fetch("/create-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message })
    })
    .then(res => res.json())
    .then(data => {
        showResult(data.risk_level);
        loadAlerts();
    });
}

function showResult(risk) {
    let resultDiv = document.getElementById("result");
    resultDiv.innerHTML = `<h2>Risk Level: ${risk}</h2>`;
}

function createAlert() {
    let message = document.getElementById("message").value;

    fetch("/create-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message })
    })
    .then(res => res.json())
    .then(() => loadAlerts());
}

function deleteAlert(id) {
    fetch(`/alerts/${id}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(() => loadAlerts());
}

function updateStatus(id, newStatus) {
    fetch(`/alerts/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
    })
    .then(res => res.json())
    .then(() => loadAlerts());
}

/* 🔥 REPLACE OLD loadAlerts() WITH THIS FULL VERSION */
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

window.onload = loadAlerts;
function deleteAlert(id) {
    fetch(`/alerts/${id}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(() => loadAlerts());
}

window.onload = loadAlerts;
function updateStatus(id, newStatus) {
    fetch(`/alerts/${id}/status`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
    })
    .then(res => res.json())
    .then(() => loadAlerts());
}
function searchAlerts() {
    let input = document.getElementById("searchInput").value.toLowerCase();
    let alertCards = document.getElementsByClassName("alert-card");

    for (let i = 0; i < alertCards.length; i++) {
        let text = alertCards[i].innerText.toLowerCase();
        if (text.includes(input)) {
            alertCards[i].style.display = "";
        } else {
            alertCards[i].style.display = "none";
        }
    }
}
function initMap() {
    var map = L.map('map').setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    fetch("/alerts")
    .then(res => res.json())
    .then(data => {
        data.forEach(alert => {
            let lat = 20 + Math.random() * 10;
            let lng = 75 + Math.random() * 10;

            L.marker([lat, lng])
                .addTo(map)
                .bindPopup(`<b>${alert.message}</b><br>${alert.risk_level}`);
        });
    });
}

window.onload = function() {
    loadAlerts();
    initMap();
};
function initMap() {
    // India center coordinates
    var map = L.map('map').setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Load alerts and place markers
    fetch("/alerts")
    .then(res => res.json())
    .then(data => {
        data.forEach(alert => {

            // Temporary random location (we will improve later)
            let lat = 20 + Math.random() * 10;
            let lng = 75 + Math.random() * 10;

            let markerColor = "blue";

            if (alert.risk_level === "High Risk") markerColor = "red";
            else if (alert.risk_level === "Medium Risk") markerColor = "orange";
            else if (alert.risk_level === "Low Risk") markerColor = "green";

            var marker = L.circleMarker([lat, lng], {
                radius: 8,
                color: markerColor,
                fillColor: markerColor,
                fillOpacity: 0.8
            }).addTo(map);

            marker.bindPopup(`
                <strong>${alert.message}</strong><br>
                Risk: ${alert.risk_level}<br>
                Status: ${alert.status}
            `);
        });
    });
}