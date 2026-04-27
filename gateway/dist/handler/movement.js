"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleMove = handleMove;
const redis_1 = require("../services/redis");
const grid_1 = require("../services/grid");
function handleMove(user, data) {
    return __awaiter(this, void 0, void 0, function* () {
        user.x = data.x;
        user.y = data.y;
        const { gx, gy } = (0, grid_1.getCell)(user.x, user.y);
        yield redis_1.redis.sadd(`cell:${user.room}:${gx}:${gy}`, user.id);
        redis_1.pub.publish(`room:${user.room}`, JSON.stringify({
            type: "MOVE",
            user,
        }));
    });
}
