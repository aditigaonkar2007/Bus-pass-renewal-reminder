// Get HTML elements
const passForm = document.getElementById("passForm");
const studentName = document.getElementById("studentName");
const passNumber = document.getElementById("passNumber");
const route = document.getElementById("route");
const renewalDate = document.getElementById("renewalDate");

const passList = document.getElementById("passList");
const emptyMessage = document.getElementById("emptyMessage");
const searchInput = document.getElementById("searchInput");

const totalPasses = document.getElementById("totalPasses");
const upcomingPasses = document.getElementById("upcomingPasses");
const expiredPasses = document.getElementById("expiredPasses");


// Load saved passes from localStorage
let passes = JSON.parse(localStorage.getItem("busPasses")) || [];


// Set minimum date as today's date
const today = new Date();

const todayString =
    today.getFullYear() +
    "-" +
    String(today.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(today.getDate()).padStart(2, "0");

renewalDate.min = todayString;


// Add new pass
passForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const newPass = {
        id: Date.now(),
        studentName: studentName.value.trim(),
        passNumber: passNumber.value.trim(),
        route: route.value.trim(),
        renewalDate: renewalDate.value
    };

    passes.push(newPass);

    savePasses();

    passForm.reset();

    renewalDate.min = todayString;

    displayPasses();

    alert("Bus pass added successfully!");

});


// Save data to localStorage
function savePasses() {

    localStorage.setItem(
        "busPasses",
        JSON.stringify(passes)
    );

}


// Calculate number of days between today and renewal date
function getDaysRemaining(dateString) {

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const renewal = new Date(dateString);

    renewal.setHours(0, 0, 0, 0);

    const difference =
        renewal.getTime() - today.getTime();

    return Math.ceil(
        difference / (1000 * 60 * 60 * 24)
    );

}


// Get status
function getStatus(days) {

    if (days < 0) {

        return {
            text: "Expired",
            className: "expired"
        };

    }

    if (days <= 7) {

        return {
            text: "Renew Soon",
            className: "warning"
        };

    }

    return {
        text: "Active",
        className: "active"
    };

}


// Format date
function formatDate(dateString) {

    const date = new Date(dateString);

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

}


// Display passes
function displayPasses(searchText = "") {

    passList.innerHTML = "";

    const search = searchText.toLowerCase();

    const filteredPasses = passes.filter(function(pass) {

        return (
            pass.studentName.toLowerCase().includes(search) ||
            pass.passNumber.toLowerCase().includes(search) ||
            pass.route.toLowerCase().includes(search)
        );

    });


    if (filteredPasses.length === 0) {

        emptyMessage.style.display = "block";

    } else {

        emptyMessage.style.display = "none";

    }


    filteredPasses.forEach(function(pass) {

        const days = getDaysRemaining(pass.renewalDate);

        const status = getStatus(days);

        let remainingText;

        if (days < 0) {

            const expiredDays = Math.abs(days);

            remainingText =
                "Expired " +
                expiredDays +
                " day(s) ago";

        } else if (days === 0) {

            remainingText = "Renewal is today!";

        } else if (days === 1) {

            remainingText = "1 day remaining";

        } else {

            remainingText =
                days +
                " days remaining";

        }


        const passItem = document.createElement("div");

        passItem.className = "pass-item";

        passItem.innerHTML = `

            <div class="pass-top">

                <h3>${escapeHTML(pass.studentName)}</h3>

                <span class="status ${status.className}">
                    ${status.text}
                </span>

            </div>


            <div class="pass-details">

                <div class="detail">
                    <strong>Pass Number:</strong>
                    ${escapeHTML(pass.passNumber)}
                </div>

                <div class="detail">
                    <strong>Route:</strong>
                    ${escapeHTML(pass.route)}
                </div>

                <div class="detail">
                    <strong>Renewal Date:</strong>
                    ${formatDate(pass.renewalDate)}
                </div>

                <div class="detail">
                    <strong>Status:</strong>
                    ${remainingText}
                </div>

            </div>


            <div class="pass-actions">

                <button
                    class="renew-btn"
                    onclick="renewPass(${pass.id})">
                    Renew Date
                </button>

                <button
                    class="delete-btn"
                    onclick="deletePass(${pass.id})">
                    Delete
                </button>

            </div>

        `;

        passList.appendChild(passItem);

    });


    updateSummary();

}


// Update summary numbers
function updateSummary() {

    let upcoming = 0;
    let expired = 0;

    passes.forEach(function(pass) {

        const days = getDaysRemaining(pass.renewalDate);

        if (days < 0) {

            expired++;

        } else if (days <= 7) {

            upcoming++;

        }

    });


    totalPasses.textContent = passes.length;
    upcomingPasses.textContent = upcoming;
    expiredPasses.textContent = expired;

}


// Delete pass
function deletePass(id) {

    const confirmDelete =
        confirm("Are you sure you want to delete this bus pass?");

    if (!confirmDelete) {
        return;
    }

    passes = passes.filter(function(pass) {

        return pass.id !== id;

    });

    savePasses();

    displayPasses();

}


// Renew pass
function renewPass(id) {

    const pass = passes.find(function(pass) {

        return pass.id === id;

    });

    if (!pass) {
        return;
    }


    const newDate = prompt(
        "Enter new renewal date (YYYY-MM-DD):",
        todayString
    );


    if (!newDate) {
        return;
    }


    // Validate date
    const selectedDate = new Date(newDate);

    if (isNaN(selectedDate.getTime())) {

        alert("Please enter a valid date.");

        return;

    }


    pass.renewalDate = newDate;

    savePasses();

    displayPasses();

    alert("Renewal date updated successfully!");

}


// Search
searchInput.addEventListener("input", function() {

    displayPasses(searchInput.value);

});


// Prevent HTML injection
function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// Initial display
displayPasses();