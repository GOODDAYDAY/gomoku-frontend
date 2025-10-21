/**
 * Lightweight in-browser communication channel for the game room.
 *
 * It uses the BroadcastChannel API when present so multiple tabs or browser
 * windows can communicate, and gracefully falls back to a simple event target
 * transport (good enough for unit tests and environments without BroadcastChannel).
 *
 * Messages follow a small envelope format:
 * {
 *   type: "chat" | "emote" | "voice" | "hello" | "bye" | "heartbeat",
 *   roomId: string,
 *   senderId: string,
 *   payload: any,
 *   sentAt: number
 * }
 */

const CHANNEL_PREFIX = "gomoku-room-";
const HEARTBEAT_INTERVAL = 15_000;
const FALLBACK_TRANSPORT = () => {
  const listeners = new Set();
  return {
    postMessage(data) {
      queueMicrotask(() => {
        listeners.forEach((cb) => cb({ data }));
      });
    },
    addEventListener(event, cb) {
      if (event !== "message") return;
      listeners.add(cb);
    },
    removeEventListener(event, cb) {
      if (event !== "message") return;
      listeners.delete(cb);
    },
    close() {
      listeners.clear();
    },
  };
};

function defaultTransportFactory(roomId) {
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    return new BroadcastChannel(roomId);
  }
  return FALLBACK_TRANSPORT();
}

function safeParse(message) {
  if (!message || typeof message !== "object") {
    return null;
  }
  if (Array.isArray(message)) {
    return null;
  }
  return {
    type: message.type,
    roomId: message.roomId,
    senderId: message.senderId,
    payload: message.payload,
    sentAt: message.sentAt,
  };
}

function buildEnvelope(type, { roomId, senderId }, payload) {
  return {
    type,
    roomId,
    senderId,
    payload,
    sentAt: Date.now(),
  };
}

export function createCommunicationChannel(options) {
  const {
    roomId,
    playerId,
    onEvent,
    transportFactory = defaultTransportFactory,
    heartbeatMs = HEARTBEAT_INTERVAL,
  } = options || {};

  if (!roomId || !playerId) {
    throw new Error("roomId and playerId are required to open a communication channel.");
  }

  const channelName = `${CHANNEL_PREFIX}${roomId}`;
  const transport = transportFactory(channelName);
  let closed = false;
  let heartbeatTimer = null;

  const emit = (event) => {
    if (typeof onEvent === "function") {
      onEvent(event);
    }
  };

  const send = (type, payload) => {
    if (closed) return;
    const envelope = buildEnvelope(type, { roomId, senderId: playerId }, payload);
    transport.postMessage(envelope);
  };

  const handleMessage = (event) => {
    const envelope = safeParse(event?.data ?? event);
    if (!envelope) return;
    if (envelope.roomId !== roomId) return;
    // Ignore self heartbeat echoes
    if (envelope.type === "heartbeat" && envelope.senderId === playerId) {
      return;
    }
    emit({
      type: envelope.type,
      roomId: envelope.roomId,
      senderId: envelope.senderId,
      payload: envelope.payload,
      sentAt: envelope.sentAt,
      isSelf: envelope.senderId === playerId,
    });
  };

  transport.addEventListener?.("message", handleMessage);

  const startHeartbeat = () => {
    if (heartbeatTimer || heartbeatMs <= 0) return;
    heartbeatTimer = setInterval(() => {
      send("heartbeat", { status: "alive" });
    }, heartbeatMs);
  };

  const stopHeartbeat = () => {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  };

  // announce presence
  send("hello", { playerId });
  startHeartbeat();

  return {
    sendChat(message) {
      if (!message || !String(message).trim()) return;
      send("chat", { message: String(message).trim() });
    },
    sendEmote(emote) {
      if (!emote) return;
      send("emote", { emote });
    },
    sendVoiceChunk(chunk) {
      if (!chunk) return;
      send("voice", chunk);
    },
    close() {
      if (closed) return;
      stopHeartbeat();
      send("bye", { playerId });
      transport.removeEventListener?.("message", handleMessage);
      transport.close?.();
      closed = true;
    },
    getTransport() {
      return transport;
    },
  };
}

export default createCommunicationChannel;
