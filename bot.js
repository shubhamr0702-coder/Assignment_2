require("dotenv").config();

const TelegramBot =
require("node-telegram-bot-api");

const fs = require("fs");
const path = require("path");

const { decodeQR } =
require("./qr");

const {
    extractRollNumber,
    isRegistered
} = require("./parser");

const {
    markPresent,
    getStats
} = require("./attendance");

const token = process.env.BOT_TOKEN;

const bot =
new TelegramBot(token, {
    polling: true
});

console.log("Bot started...");

bot.onText(/\/start/, msg => {

    bot.sendMessage(
        msg.chat.id,
        "Send IITK ID card photo with QR."
    );

});

bot.on("photo", async msg => {

    try {

        const photo =
            msg.photo[msg.photo.length - 1];

        const filePath =
            await bot.downloadFile(
                photo.file_id,
                "./temp"
            );

        const qrString =
            await decodeQR(filePath);
            
        console.log("QR CONTENT:");
        console.log(qrString);        

        const rollNumber =
            extractRollNumber(qrString);
        
        console.log("Roll:", rollNumber);

        if (!rollNumber) {
            return bot.sendMessage(
                msg.chat.id,
                "No roll number found."
            );
        }

        if (!isRegistered(rollNumber)) {
            return bot.sendMessage(
                msg.chat.id,
                "Roll number not registered."
            );
        }

        const result =
            markPresent(rollNumber);

        if (!result.success) {
            return bot.sendMessage(
                msg.chat.id,
                `Already marked at ${result.timestamp}`
            );
        }

        bot.sendMessage(
            msg.chat.id,
            `Attendance marked for ${rollNumber}`
        );

        fs.unlinkSync(filePath);

    } catch (err) {

        if (
            err.message ===
            "No QR code found"
        ) {
            return bot.sendMessage(
                msg.chat.id,
                "No QR code detected."
            );
        }

        bot.sendMessage(
            msg.chat.id,
            `Error: ${err.message}`
        );
    }
});

try {

}
catch (err) {

    if (
        err.message ===
        "No QR code found"
    ) {

        return bot.sendMessage(
            chatId,
            "No QR found in image."
        );
    }

    if (
        err.message ===
        "NO_ROLL"
    ) {

        return bot.sendMessage(
            chatId,
            "Roll number not found."
        );
    }

    return bot.sendMessage(
        chatId,
        "Unexpected error."
    );
}

bot.onText(/\/report/, msg => {

    const stats = getStats();

    let text =
`Total Present: ${stats.total}

Roll Numbers:
${stats.rollNumbers.join("\n")}`;

    bot.sendMessage(
        msg.chat.id,
        text
    );

});

//BONUS

bot.onText(/\/export/, msg => {

    const data =
        JSON.parse(
            fs.readFileSync(
                "attendance.json",
                "utf8"
            )
        );

    const rows = [
        "RollNumber,Timestamp"
    ];

    Object.entries(data)
    .forEach(([roll, time]) => {

        rows.push(
            `${roll},${time}`
        );

    });

    const csv =
        rows.join("\n");

    const file =
        "attendance.csv";

    fs.writeFileSync(
        file,
        csv
    );

    bot.sendDocument(
        msg.chat.id,
        file
    );
});