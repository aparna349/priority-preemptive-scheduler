let processes = [];

function addProcess() {
    let pid = document.getElementById("pid").value;
    let arrival = document.getElementById("arrival").value;
    let burst = document.getElementById("burst").value;
    let priority = document.getElementById("priority").value;

    if (pid === "" || arrival === "" || burst === "" || priority === "") {
        alert("Please fill all fields!");
        return;
    }

    let process = {
        pid: parseInt(pid),
        arrival: parseInt(arrival),
        burst: parseInt(burst),
        priority: parseInt(priority),
        waitingTime: 0,
        turnaroundTime: 0
    };

    processes.push(process);
    updateProcessTable();

    document.getElementById("pid").value = "";
    document.getElementById("arrival").value = "";
    document.getElementById("burst").value = "";
    document.getElementById("priority").value = "";
}

function updateProcessTable() {
    let table = document.getElementById("processTable");
    table.innerHTML = `
        <tr>
            <th>PID</th>
            <th>Arrival Time</th>
            <th>Burst Time</th>
            <th>Priority</th>
        </tr>`;

    processes.forEach(process => {
        let row = table.insertRow();
        row.insertCell(0).innerText = process.pid;
        row.insertCell(1).innerText = process.arrival;
        row.insertCell(2).innerText = process.burst;
        row.insertCell(3).innerText = process.priority;
    });
}

function scheduleProcesses() {
    if (processes.length === 0) {
        alert("No processes added!");
        return;
    }

    processes.sort((a, b) => a.arrival - b.arrival || a.priority - b.priority);

    let time = 0;
    let scheduled = [];
    let remainingProcesses = [...processes];

    while (remainingProcesses.length > 0) {
        let availableProcesses = remainingProcesses.filter(p => p.arrival <= time);

        if (availableProcesses.length === 0) {
            time++;
            continue;
        }

        availableProcesses.sort((a, b) => a.priority - b.priority);

        let currentProcess = availableProcesses[0];
        let startTime = time;
        let endTime = startTime + currentProcess.burst;

        scheduled.push({
            pid: currentProcess.pid,
            start: startTime,
            end: endTime
        });

        time = endTime;
        remainingProcesses = remainingProcesses.filter(p => p.pid !== currentProcess.pid);
    }

    updateScheduledTable(scheduled);
    displayResults(scheduled);
    displayGanttChart(scheduled);
    calculateAverages();
}

function updateScheduledTable(scheduled) {
    let table = document.getElementById("scheduledTable");
    table.innerHTML = `
        <tr>
            <th>PID</th>
            <th>Start Time</th>
            <th>End Time</th>
        </tr>`;

    scheduled.forEach(entry => {
        let row = table.insertRow();
        row.insertCell(0).innerText = entry.pid;
        row.insertCell(1).innerText = entry.start;
        row.insertCell(2).innerText = entry.end;
    });
}
function calculateAverages(processList) {
    let totalWT = 0, totalTAT = 0;
    let n = processList.length;

    processList.forEach(p => {
        totalWT += p.waitingTime;
        totalTAT += p.turnaroundTime;
    });

    document.getElementById("avgWT").innerText = (totalWT / n).toFixed(2);
    document.getElementById("avgTAT").innerText = (totalTAT / n).toFixed(2);
}
function displayGanttChart(scheduled) {
    let ganttDiv = document.getElementById("ganttChart");
    ganttDiv.innerHTML = ""; // Clear previous chart

    if (scheduled.length === 0) {
        console.log("No scheduled processes to display.");
        return;
    }

    scheduled.forEach(p => {
        let block = document.createElement("div");
        block.classList.add("gantt-block"); // Apply existing CSS class
        block.innerText = "P" + p.pid; // Only add process ID

        ganttDiv.appendChild(block);
    });
}


function displayResults(scheduled) {
    let waitingTimes = {};
    let turnaroundTimes = {};

    scheduled.forEach(entry => {
        let process = processes.find(p => p.pid === entry.pid);
        let waitingTime = entry.start - process.arrival;
        let turnaroundTime = entry.end - process.arrival;

        process.waitingTime = waitingTime;
        process.turnaroundTime = turnaroundTime;

        
        waitingTimes[process.pid] = waitingTime;
        turnaroundTimes[process.pid] = turnaroundTime;
    });

    let table = document.getElementById("resultTable");
    table.innerHTML = `
        <tr>
            <th>PID</th>
            <th>Waiting Time</th>
            <th>Turnaround Time</th>
        </tr>`;

    Object.keys(waitingTimes).forEach(pid => {
        let row = table.insertRow();
        row.insertCell(0).innerText = pid;
        row.insertCell(1).innerText = waitingTimes[pid];
        row.insertCell(2).innerText = turnaroundTimes[pid];
    });
calculateAverages(processes);
}
