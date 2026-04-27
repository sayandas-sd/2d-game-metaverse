"use client";

import * as Phaser from "phaser";
import { socket, send } from "@/lib/socket";
import { handleSignal, startVideoCall, stopVideoCall } from "@/webrtc/peer";

function getSpawn() {
  return {
    x: 100 + Math.random() * 600,
    y: 100 + Math.random() * 400,
  };
}

export default class WorldScene extends Phaser.Scene {
  player!: Phaser.Physics.Arcade.Sprite;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

  otherPlayers = new Map<string, any>();
  userId = "";
  currentPeer: string | null = null;

  otherGroup!: Phaser.Physics.Arcade.Group;
  walls!: Phaser.Physics.Arcade.StaticGroup;

  preload() {
    this.load.image("player", "/player.jpeg");
    this.load.image("tiles", "/tiles.webp");
  }

  create() {
    const spawn = getSpawn();
    // ✅ PLAYER
   this.player = this.physics.add.sprite(spawn.x, spawn.y, "player");
    this.player.setScale(0.5);
    this.player.setCollideWorldBounds(true);

    // 🔥 REAL SMOOTH MOVEMENT
    this.player.setDamping(true);
    this.player.setDrag(0.95);
    this.player.setMaxVelocity(200);

    // 👇 groups
    this.otherGroup = this.physics.add.group();
    this.walls = this.physics.add.staticGroup();

    // 👇 map
    this.createWalls();

    // ✅ COLLISIONS
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.player, this.otherGroup);

    this.cursors = this.input.keyboard!.createCursorKeys();

    // ✅ SOCKET HANDLER
    const handler = async (event: MessageEvent) => {
      const data = JSON.parse(event.data);

      if (data.type === "WELCOME") {
        this.userId = data.userId;
      }

      if (data.type === "STATE") {
        this.updatePlayers(data.players);
      }

      if (data.type === "SIGNAL") {
        await handleSignal(data, send);
      }

      if (data.type === "START_VIDEO") {
        if (this.currentPeer === data.peer) return;

        console.log("🎥 START VIDEO with", data.peer);

        this.currentPeer = data.peer;

        startVideoCall(data.peer, send, data.caller);
      }

      if (data.type === "STOP_VIDEO") {
        if (this.currentPeer !== data.peer) return;

        console.log("🛑 STOP VIDEO with", data.peer);

        this.currentPeer = null;

        stopVideoCall(data.peer);
      }
    };

    socket.addEventListener("message", handler);

    this.events.on("shutdown", () => {
      socket.removeEventListener("message", handler);
    });
  }

  createWalls() {
    // boundaries
    this.walls.create(400, 0, "tiles").setScale(20, 1).refreshBody();
    this.walls.create(400, 600, "tiles").setScale(20, 1).refreshBody();
    this.walls.create(0, 300, "tiles").setScale(1, 20).refreshBody();
    this.walls.create(800, 300, "tiles").setScale(1, 20).refreshBody();

    // obstacle
    this.walls.create(400, 300, "tiles").setScale(3, 3).refreshBody();
  }

  update() {
    if (!this.player) return;

    const speed = 200;

    // ✅ RESET VELOCITY
    this.player.setVelocity(0);

    // ✅ SMOOTH PHYSICS MOVEMENT
    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-speed);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(speed);
    }

    if (this.cursors.up.isDown) {
      this.player.setVelocityY(-speed);
    } else if (this.cursors.down.isDown) {
      this.player.setVelocityY(speed);
    }

    // ✅ SEND INPUT TO SERVER
    send({
      type: "INPUT",
      left: this.cursors.left.isDown,
      right: this.cursors.right.isDown,
      up: this.cursors.up.isDown,
      down: this.cursors.down.isDown,
    });

    // ✅ SMOOTH REMOTE PLAYERS
    this.otherPlayers.forEach((p) => {
      p.sprite.x = Phaser.Math.Linear(p.sprite.x, p.targetX, 0.15);
      p.sprite.y = Phaser.Math.Linear(p.sprite.y, p.targetY, 0.15);
    });
  }

  updatePlayers(players: any) {
    const ids = Object.keys(players);

    // remove disconnected
    this.otherPlayers.forEach((p, id) => {
      if (!ids.includes(id)) {
        p.sprite.destroy();
        this.otherPlayers.delete(id);
      }
    });

    ids.forEach((id) => {
      const data = players[id];

      // ✅ SELF (server correction)
      if (id === this.userId) {
        this.player.x = Phaser.Math.Linear(this.player.x, data.x, 0.2);
        this.player.y = Phaser.Math.Linear(this.player.y, data.y, 0.2);
        return;
      }

      // ✅ NEW PLAYER
      if (!this.otherPlayers.has(id)) {
        const sprite = this.physics.add.sprite(data.x, data.y, "player");
        sprite.body.setAllowGravity(false);
        sprite.body.setImmovable(true);
        sprite.body.setVelocity(0, 0);

        sprite.setScale(0.4);
        sprite.body.enable = false; // 🔥 IMPORTANT (no physics)

        this.otherGroup.add(sprite);

        this.otherPlayers.set(id, {
          sprite,
          targetX: data.x,
          targetY: data.y,
        });
      }

      const p = this.otherPlayers.get(id);
      p.targetX = data.x;
      p.targetY = data.y;
    });
  }
}