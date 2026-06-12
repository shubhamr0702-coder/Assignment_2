const fs = require("fs");

const FILE = "attendance.json";

let attendance = {};

try {
    const data = fs.readFileSync(FILE, "utf8");
    attendance = JSON.parse(data);
}
catch {
    attendance = {};
}

function save() {
    fs.writeFileSync(
        FILE,
        JSON.stringify(attendance, null, 2)
    );
}

function markPresent(rollNumber) {

    if (attendance[rollNumber]) {
        return {
            success: false,
            reason: "already_marked",
            timestamp: attendance[rollNumber]
        };
    }

    attendance[rollNumber] =
        new Date().toISOString();

    save();

    return {
        success: true
    };
}

function getStats() {

    const rollNumbers =
        Object.keys(attendance).sort();

    return {
        total: rollNumbers.length,
        rollNumbers
    };
}

module.exports = {
    markPresent,
    getStats
};