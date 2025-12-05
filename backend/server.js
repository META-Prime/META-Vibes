const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.get("/stream/:id", (req, res) => {
    console.log("Streaming request:", req.params.id);

    const filePath = path.join(__dirname, "songs", req.params.id);

    if (!fs.existsSync(filePath)) {
        return res.status(404).send("Song not found");
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;

    const range = req.headers.range;
    if (!range) {
        res.writeHead(200, {
            "Content-Length": fileSize,
            "Content-Type": "audio/mpeg"
        });
        return fs.createReadStream(filePath).pipe(res);
    }

    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

    const chunkSize = (end - start) + 1;
    const file = fs.createReadStream(filePath, { start, end });

    res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunkSize,
        "Content-Type": "audio/mpeg"
    });

    file.pipe(res);
});

app.listen(5000, () => console.log("Streaming server running on port 5000"));
