var step = 0;

var guideSteps = [
    ["Welcome", "This system records attendance for DCSE SEM III students."],
    ["Step 1", "Select subject, date and time for the class session."],
    ["Step 2", "Enter present student PIN numbers separated by commas."],
    ["Step 3", "Click Save Attendance to store the record locally."],
    ["Step 4", "Use Filter History to view saved attendance reports."],
    ["Done", "You are ready to use the system. Click Skip to exit."]
];

function startGuide() {
    document.getElementById("gTitle").innerText = guideSteps[0][0];
    document.getElementById("gText").innerText = guideSteps[0][1];
}

function nextStep() {
    step++;
    if (step >= guideSteps.length) {
        document.getElementById("guide").style.display = "none";
        return;
    }
    document.getElementById("gTitle").innerText = guideSteps[step][0];
    document.getElementById("gText").innerText = guideSteps[step][1];
}

function skipGuide() {
    document.getElementById("guide").style.display = "none";
}

setInterval(function () {
    document.getElementById("ist").innerHTML =
        new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}, 1000);

function save() {

    var subjectValue = document.getElementById("subject").value;
    var parts = subjectValue.split("|");

    var code = parts[0];
    var subject = parts[1];

    var date = document.getElementById("date").value;
    var time = document.getElementById("time").value;

    var presentText = document.getElementById("present").value;
    var presentArray = presentText.split(",");

    var present = [];

    for (var i = 0; i < presentArray.length; i++) {
        var num = parseInt(presentArray[i].trim());
        if (!isNaN(num)) present.push(num);
    }

    var data = JSON.parse(localStorage.getItem("att"));
    if (data == null) data = [];

    data.push({
        code: code,
        subject: subject,
        date: date,
        time: time,
        present: present
    });

    localStorage.setItem("att", JSON.stringify(data));

    alert("Saved Successfully");
}

function history() {

    var sub = document.getElementById("hSubject").value;
    var date = document.getElementById("hDate").value;

    var data = JSON.parse(localStorage.getItem("att"));
    if (data == null) data = [];

    var html = "";

    for (var i = 0; i < data.length; i++) {

        var item = data[i];

        if ((sub == "" || item.code == sub) &&
            (date == "" || item.date == date)) {

            var presentList = [];
            var absentList = [];

            for (var j = 1; j <= 132; j++) {

                var found = false;

                for (var k = 0; k < item.present.length; k++) {
                    if (item.present[k] == j) {
                        found = true;
                        break;
                    }
                }

                if (found) presentList.push(j);
                else absentList.push(j);
            }

            html += "<div class='card'>";
            html += "<b>" + item.code + " - " + item.subject + "</b><br>";
            html += "<small>" + item.date + " | " + item.time + "</small>";

            html += "<div class='flex'>";

            html += "<div class='box'><h4>Present (Total: " + presentList.length + ")</h4><table>";
            html += "<tr><th>PIN</th><th>Status</th></tr>";

            for (var a = 0; a < presentList.length; a++) {
                html += "<tr class='present'><td>" +
                presentList[a].toString().padStart(3, "0") +
                "</td><td>PRESENT</td></tr>";
            }

            html += "</table></div>";

            html += "<div class='box'><h4>Absent (Total: " + absentList.length + ")</h4><table>";
            html += "<tr><th>PIN</th><th>Status</th></tr>";

            for (var b = 0; b < absentList.length; b++) {
                html += "<tr class='absent'><td>" +
                absentList[b].toString().padStart(3, "0") +
                "</td><td>ABSENT</td></tr>";
            }

            html += "</table></div>";

            html += "</div></div>";
        }
    }

    document.getElementById("output").innerHTML = html;
}

function exportCSV() {

    var data = JSON.parse(localStorage.getItem("att"));
    if (!data || data.length === 0) {
        alert("No data to export");
        return;
    }

    var csv = "Code,Subject,Date,Time,Present PINs\n";

    for (var i = 0; i < data.length; i++) {
        var item = data[i];

        csv += item.code + ",";
        csv += "\"" + item.subject + "\",";
        csv += item.date + ",";
        csv += item.time + ",";
        csv += "\"" + item.present.join(" ") + "\"\n";
    }

    var blob = new Blob([csv], { type: "text/csv" });
    var url = URL.createObjectURL(blob);

    var a = document.createElement("a");
    a.href = url;
    a.download = "attendance_report.csv";
    a.click();

    URL.revokeObjectURL(url);
}