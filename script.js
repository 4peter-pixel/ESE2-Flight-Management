document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("flight-form");
    const flightsTable = document.getElementById("flights-table").querySelector("tbody");
    const searchInput = document.getElementById("search");
    const sortSelect = document.getElementById("sort");
    const clearBtn = document.getElementById("clear");
    const saveBtn = document.getElementById("save-btn");
    const dialog = document.getElementById("confirm-dialog");
    const confirmYes = document.getElementById("confirm-yes");
    const confirmNo = document.getElementById("confirm-no");

    let flights = JSON.parse(localStorage.getItem("flights")) || [];
    let flightToEditId = null;

    function saveFlights() {
        localStorage.setItem("flights", JSON.stringify(flights));
    }

    function renderFlights(data = flights) {
        flightsTable.innerHTML = "";
        data.forEach(flight => {
            const row = document.createElement("tr");
            const statusClass = `status-${flight.status.toLowerCase().replace(' ', '')}`;
            
             
            const occupancy = flight.seats > 0 ? ((flight.booked / flight.seats) * 100).toFixed(0) : 0;
            let occupancyClass = '';
            if (occupancy >= 80) {
                occupancyClass = 'occupancy-high';
            } else if (occupancy >= 50) {
                occupancyClass = 'occupancy-medium';
            } else {
                occupancyClass = 'occupancy-low';
            }

            row.innerHTML = `
                <td>${flight.number}</td>
                <td>${flight.origin}</td>
                <td>${flight.destination}</td>
                <td>${flight.date}</td>
                <td>${flight.time}</td>
                <td>${flight.aircraft}</td>
                <td>${flight.seats}</td>
                <td>${flight.booked}</td>
                <td class="${occupancyClass}">${occupancy}%</td>
                <td>₹${flight.price}</td>
                <td class="${statusClass}">${flight.status}</td>
                <td class="action-buttons">
                    <button class="edit-btn" data-id="${flight.id}">Edit</button>
                    <button class="delete-btn" data-id="${flight.id}">Delete</button>
                </td>
            `;
            flightsTable.appendChild(row);
        });
    }

    function handleFormSubmit(e) {
        e.preventDefault();

         
        const bookedSeats = parseInt(document.getElementById("booked-seats").value);
        const totalSeats = parseInt(document.getElementById("seats").value);
        if (bookedSeats > totalSeats) {
            alert("Booked seats cannot exceed total seats.");
            return;
        }

        const newFlight = {
            id: flightToEditId || Date.now(),
            number: document.getElementById("flight-number").value.toUpperCase(),
            origin: document.getElementById("origin").value,
            destination: document.getElementById("destination").value,
            date: document.getElementById("departure-date").value,
            time: document.getElementById("departure-time").value,
            aircraft: document.getElementById("aircraft").value,
            seats: totalSeats,
            booked: bookedSeats,
            price: document.getElementById("price").value,
            status: document.getElementById("status").value
        };

        if (flightToEditId) {
            const index = flights.findIndex(f => f.id === flightToEditId);
            if (index !== -1) {
                flights[index] = newFlight;
            }
            flightToEditId = null;
            saveBtn.textContent = "Add Flight";
        } else {
           
            const isDuplicate = flights.some(f => f.number === newFlight.number);
            if (isDuplicate) {
                alert("This flight number already exists.");
                return;
            }
            flights.push(newFlight);
        }

        saveFlights();
        renderFlights();
        form.reset();
    }

    function handleTableClick(e) {
        const target = e.target;
        const flightId = parseInt(target.dataset.id);

        if (target.classList.contains("edit-btn")) {
            const flight = flights.find(f => f.id === flightId);
            if (flight) {
                document.getElementById("flight-number").value = flight.number;
                document.getElementById("origin").value = flight.origin;
                document.getElementById("destination").value = flight.destination;
                document.getElementById("departure-date").value = flight.date;
                document.getElementById("departure-time").value = flight.time;
                document.getElementById("aircraft").value = flight.aircraft;
                document.getElementById("seats").value = flight.seats;
                document.getElementById("booked-seats").value = flight.booked;
                document.getElementById("price").value = flight.price;
                document.getElementById("status").value = flight.status;
                
                flightToEditId = flightId;
                saveBtn.textContent = "Update Flight";
            }
        } else if (target.classList.contains("delete-btn")) {
            dialog.showModal();
            confirmYes.onclick = () => {
                flights = flights.filter(f => f.id !== flightId);
                saveFlights();
                renderFlights();
                dialog.close();
            };
            confirmNo.onclick = () => {
                dialog.close();
            };
        }
    }

    function handleSearchAndSort() {
        const searchTerm = searchInput.value.toLowerCase();
        let filteredFlights = flights.filter(f => 
            f.origin.toLowerCase().includes(searchTerm) ||
            f.destination.toLowerCase().includes(searchTerm) ||
            f.number.toLowerCase().includes(searchTerm)
        );

        const sortBy = sortSelect.value;
        if (sortBy === "date") {
            filteredFlights.sort((a, b) => new Date(a.date) - new Date(b.date));
        } else if (sortBy === "price") {
            filteredFlights.sort((a, b) => a.price - b.price);
        } else if (sortBy === "seats") {
            
            
            filteredFlights.sort((a, b) => (b.seats - b.booked) - (a.seats - a.booked));
        }

        renderFlights(filteredFlights);
    }

    form.addEventListener("submit", handleFormSubmit);
    flightsTable.addEventListener("click", handleTableClick);
    searchInput.addEventListener("input", handleSearchAndSort);
    sortSelect.addEventListener("change", handleSearchAndSort);
    
    clearBtn.addEventListener("click", () => {
        if(confirm("Are you sure you want to clear all flights? This action cannot be undone.")) {
            flights = [];
            saveFlights();
            renderFlights();
        }
    });

    renderFlights();
});