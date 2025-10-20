import { api } from "./client";

const GAME_ENDPOINTS = ["/api/gomoku/game", "/api/game", "/game"];

async function requestGame(method, suffix, payload) {
  let lastError;
  for (const base of GAME_ENDPOINTS) {
    try {
      if (method === "get") {
        return await api.get(`${base}${suffix}`);
      }
      return await api.post(`${base}${suffix}`, payload);
    } catch (error) {
      lastError = error;
      if (error?.status !== 404 && error?.status !== 405) {
        throw error;
      }
    }
  }
  throw lastError;
}

function normalizeRoomId(roomId) {
  if (roomId == null) {
    throw new Error("Missing roomId");
  }
  const num = Number(roomId);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error("Invalid roomId");
  }
  return num;
}

function normalizePlayerId(playerId) {
  if (playerId == null) {
    throw new Error("Missing playerId");
  }
  const num = Number(playerId);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error("Invalid playerId");
  }
  return num;
}

function buildQuery(params) {
  const search = new URLSearchParams(params);
  return `?${search.toString()}`;
}

export async function fetchGameState(roomId, playerId) {
  const normalizedRoomId = normalizeRoomId(roomId);
  const normalizedPlayerId = normalizePlayerId(playerId);
  const query = buildQuery({ playerId: normalizedPlayerId });
  const res = await requestGame("get", `/${normalizedRoomId}/state${query}`);
  return res?.data || res;
}

export async function sendGameAction(roomId, playerId, action) {
  const normalizedRoomId = normalizeRoomId(roomId);
  const normalizedPlayerId = normalizePlayerId(playerId);
  const payload = {
    type: action?.type,
    ...(action?.position
      ? {
          position: {
            x: Number(action.position.x),
            y: Number(action.position.y),
          },
        }
      : {}),
  };

  if (!payload.type) {
    throw new Error("Missing action type");
  }

  const query = buildQuery({ playerId: normalizedPlayerId });
  const res = await requestGame(
    "post",
    `/${normalizedRoomId}/action${query}`,
    payload
  );
  return res?.data || res;
}

export async function readyUp(roomId, playerId) {
  return sendGameAction(roomId, playerId, { type: "READY" });
}

export async function makeMove(roomId, playerId, x, y) {
  return sendGameAction(roomId, playerId, {
    type: "MOVE",
    position: { x, y },
  });
}

export async function surrender(roomId, playerId) {
  return sendGameAction(roomId, playerId, { type: "SURRENDER" });
}

export async function proposeDraw(roomId, playerId, agree = true) {
  return sendGameAction(roomId, playerId, { type: agree ? "DRAW" : "DRAW_DISAGREE" });
}

export async function respondDraw(roomId, playerId, accept) {
  return sendGameAction(roomId, playerId, { type: accept ? "DRAW_AGREE" : "DRAW_DISAGREE" });
}

export async function requestUndo(roomId, playerId) {
  return sendGameAction(roomId, playerId, { type: "UNDO" });
}

export async function respondUndo(roomId, playerId, accept) {
  return sendGameAction(roomId, playerId, { type: accept ? "UNDO_AGREE" : "UNDO_DISAGREE" });
}

export const gameApi = {
  fetchGameState,
  sendGameAction,
  readyUp,
  makeMove,
  surrender,
  proposeDraw,
  respondDraw,
  requestUndo,
  respondUndo,
};

export default gameApi;
