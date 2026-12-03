
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

const PORT = process.env.PORT || 3000;
const players = {};

app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {
  players[socket.id] = {
    id: socket.id,
    name: "玩家",
    color: "#35a7ff",
    x: 0,
    z: 0,
    yaw: 0,
    inCar: false,
    carId: null
  };

  socket.emit("welcome", {
    id: socket.id,
    players
  });

  socket.broadcast.emit("playerJoined", players[socket.id]);

  socket.on("update", (data) => {
    const player = players[socket.id];
    if (!player || !data || typeof data !== "object") return;

    for (const key of ["x", "z", "yaw"]) {
      if (Number.isFinite(data[key])) {
        player[key] = Math.max(-5000, Math.min(5000, data[key]));
      }
    }

    if (typeof data.name === "string") {
      player.name = data.name.slice(0, 16);
    }

    if (typeof data.color === "string" &&
        /^#[0-9a-fA-F]{6}$/.test(data.color)) {
      player.color = data.color;
    }

    player.inCar = !!data.inCar;
    player.carId = typeof data.carId === "string"
      ? data.carId.slice(0, 30)
      : null;

    socket.broadcast.emit("playerUpdate", player);
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("playerLeft", socket.id);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("GTA Taiwan online server started!");
  console.log("Port: " + PORT);
});

