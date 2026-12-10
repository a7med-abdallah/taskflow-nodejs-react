import mongoose from 'mongoose';
import { logger } from '../config/logger.js';
import { canJoinBoard, canJoinWorkspace } from './guards.js';

// Room names in one place, so we never mistype them
export const rooms = {
  user: (id) => `user:${id}`,
  workspace: (id) => `workspace:${id}`,
  board: (id) => `board:${id}`,
};

// Each room type + the guard that decides if a user can join
const roomTypes = {
  workspace: canJoinWorkspace,
  board: canJoinBoard,
};

// Client usage:
//   socket.emit('board:join', boardId, (res) => { if (!res.ok) console.log(res.code) })
export function registerRoomHandlers(socket) {
  for (const [type, canJoin] of Object.entries(roomTypes)) {
    socket.on(`${type}:join`, async (id, ack = () => {}) => {
      if (!mongoose.isValidObjectId(id)) {
        return ack({ ok: false, code: 'VALIDATION_FAILED' });
      }

      try {
        const allowed = await canJoin(socket.data.userId, id);
        if (!allowed) {
          return ack({ ok: false, code: 'FORBIDDEN' });
        }

        await socket.join(rooms[type](id));
        ack({ ok: true });
      } catch (err) {
        logger.error({ err, type, id }, 'Failed to join room');
        ack({ ok: false, code: 'INTERNAL_ERROR' });
      }
    });

    socket.on(`${type}:leave`, async (id, ack = () => {}) => {
      await socket.leave(rooms[type](id));
      ack({ ok: true });
    });
  }
}
