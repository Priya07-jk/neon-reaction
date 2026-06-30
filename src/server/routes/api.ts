import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import type {
  LevelConfig,
  WinResponse,
} from '../../shared/api';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

// Fetch the daily puzzle configuration
api.get('/level', async (c) => {
  const { postId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    // Track solves for this specific post puzzle.
    const solvesKey = `solves:${postId}`;
    const solves = await redis.get(solvesKey);

    const config: LevelConfig = {
      ballStartX: 100,
      ballStartY: 100,
      targetX: 900,
      targetY: 650,
      ramps: [
        { x: 300, y: 300, width: 250, height: 15, angle: 0.4, color: 0xff007f, bouncy: true },
        { x: 650, y: 450, width: 250, height: 15, angle: -0.4, color: 0x00f3ff, bouncy: false },
        { x: 400, y: 650, width: 300, height: 15, angle: 0.1, color: 0xff007f, bouncy: true }
      ],
      windmills: [
        { x: 500, y: 400, width: 200, height: 15, color: 0xff8800 }
      ],
      totalSolves: solves ? parseInt(solves) : 0,
    };

    return c.json<LevelConfig>(config);
  } catch (error) {
    console.error('API /level Error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load level' }, 500);
  }
});

// Record a victory
api.post('/win', async (c) => {
  const { postId } = context;

  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }

  try {
    const solvesKey = `solves:${postId}`;
    // Increment the global solves counter for this specific post
    const newTotal = await redis.incrBy(solvesKey, 1);

    return c.json<WinResponse>({
      success: true,
      totalSolves: newTotal,
    });
  } catch (error) {
    console.error('API /win Error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to record win' }, 500);
  }
});
