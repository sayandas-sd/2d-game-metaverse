import { redis, pub } from "../services/redis";
import { getCell } from "../services/grid";

export async function handleMove(user: any, data: any) {
  user.x = data.x;
  user.y = data.y;

  const { gx, gy } = getCell(user.x, user.y);

  await redis.sadd(`cell:${user.room}:${gx}:${gy}`, user.id);

  pub.publish(
    `room:${user.room}`,
    JSON.stringify({
      type: "MOVE",
      user,
    })
  );
}