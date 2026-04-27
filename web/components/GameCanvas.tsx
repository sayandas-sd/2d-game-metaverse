"use client";

import { useEffect, useRef } from "react";

export default function GameCanvas() {
  const gameRef = useRef<any>(null);

  useEffect(() => {
    let game: any;

    const initPhaser = async () => {
      const Phaser = await import("phaser"); // ✅ dynamic import
      const WorldScene = (await import("@/games/scenes/WorldScene")).default;

      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        width: 800,
        height: 600,
        parent: "game-container",
        physics: {
          default: "arcade",
          arcade: {
            debug: false,
          },
        },
        scene: [WorldScene],
      };

      game = new Phaser.Game(config);
      gameRef.current = game;
    };

    initPhaser();

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return (
    <div className="flex items-center justify-center h-screen bg-black">
      <div id="game-container" />
    </div>
  );
}