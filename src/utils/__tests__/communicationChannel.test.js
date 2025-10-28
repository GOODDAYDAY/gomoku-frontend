import { createCommunicationChannel } from "../communicationChannel";

function createMockTransport() {
  const listeners = new Set();
  return {
    received: [],
    postMessage(data) {
      this.received.push(data);
      // simulate async delivery
      setTimeout(() => {
        listeners.forEach((cb) => cb({ data }));
      }, 0);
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
}

describe("communicationChannel", () => {
  test("throws when missing identifiers", () => {
    expect(() => createCommunicationChannel()).toThrow("roomId");
    expect(() =>
      createCommunicationChannel({ roomId: "1" })
    ).toThrow("roomId");
    expect(() =>
      createCommunicationChannel({ playerId: "10" })
    ).toThrow("roomId");
  });

  test("sends structured messages via transport", async () => {
    jest.useFakeTimers();
    const transport = createMockTransport();
    const onEvent = jest.fn();

    const channel = createCommunicationChannel({
      roomId: "room-1",
      playerId: "p1",
      onEvent,
      transportFactory: () => transport,
      heartbeatMs: 50,
    });

    channel.sendChat("Hello");
    channel.sendEmote("🎉");
    channel.sendVoiceChunk({ mimeType: "audio/webm", data: "base64" });

    expect(transport.received).toHaveLength(4); // hello + 3 events
    expect(transport.received[0].type).toBe("hello");
    expect(transport.received[1].type).toBe("chat");
    expect(transport.received[1].payload).toEqual({ message: "Hello" });
    expect(transport.received[2].type).toBe("emote");
    expect(transport.received[3].type).toBe("voice");

    jest.advanceTimersByTime(60);
    expect(transport.received.find((msg) => msg.type === "heartbeat")).toBeTruthy();

    channel.close();
    channel.close();

    jest.useRealTimers();
  });

  test("dispatches incoming messages through callback", async () => {
    const transport = createMockTransport();
    const events = [];
    const channel = createCommunicationChannel({
      roomId: "room-2",
      playerId: "self",
      onEvent: (event) => events.push(event),
      transportFactory: () => transport,
      heartbeatMs: 0,
    });

    transport.postMessage({
      type: "chat",
      roomId: "room-2",
      senderId: "friend",
      payload: { message: "Hi" },
      sentAt: 123,
    });

    transport.postMessage({
      type: "voice",
      roomId: "room-2",
      senderId: "friend",
      payload: { mimeType: "audio/ogg", data: "xyz" },
      sentAt: 456,
    });

    await new Promise((resolve) => setTimeout(resolve, 5));

    const nonHelloEvents = events.filter((evt) => evt.type !== "hello");
    expect(nonHelloEvents).toHaveLength(2);
    expect(nonHelloEvents[0]).toMatchObject({
      type: "chat",
      senderId: "friend",
      payload: { message: "Hi" },
      isSelf: false,
    });
    expect(nonHelloEvents[1]).toMatchObject({
      type: "voice",
      payload: { mimeType: "audio/ogg", data: "xyz" },
    });

    channel.close();
  });

  test("ignores other rooms and self heartbeats", async () => {
    const transport = createMockTransport();
    const events = [];
    const channel = createCommunicationChannel({
      roomId: "room-3",
      playerId: "self",
      onEvent: (event) => events.push(event),
      transportFactory: () => transport,
      heartbeatMs: 0,
    });

    transport.postMessage({
      type: "chat",
      roomId: "room-other",
      senderId: "friend",
      payload: { message: "Should be ignored" },
    });

    transport.postMessage({
      type: "heartbeat",
      roomId: "room-3",
      senderId: "self",
      payload: { status: "alive" },
    });

    await new Promise((resolve) => setTimeout(resolve, 5));
    const relevant = events.filter((evt) => evt.type !== "hello");
    expect(relevant).toHaveLength(0);
    channel.close();
  });

  test("ignores malformed payloads", async () => {
    const transport = createMockTransport();
    const events = [];
    const channel = createCommunicationChannel({
      roomId: "room-err",
      playerId: "self",
      onEvent: (event) => events.push(event),
      transportFactory: () => transport,
      heartbeatMs: 0,
    });

    transport.postMessage("not-an-object");
    transport.postMessage([]);
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(events).toHaveLength(1); // initial hello only
    channel.close();
  });

  test("send helpers skip empty payloads and closed channel", async () => {
    const transport = createMockTransport();
    const channel = createCommunicationChannel({
      roomId: "room-send",
      playerId: "me",
      transportFactory: () => transport,
      heartbeatMs: 0,
    });

    const initialCount = transport.received.length;
    channel.sendChat("");
    channel.sendEmote(null);
    channel.sendVoiceChunk(undefined);
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(transport.received).toHaveLength(initialCount); // only hello

    channel.close();
    channel.sendChat("after-close");
    expect(transport.received.length).toBe(initialCount + 1);
    expect(transport.received.at(-1)?.type).toBe("bye");
  });

  test("handles missing event handler gracefully", async () => {
    const channel = createCommunicationChannel({
      roomId: "room-no-listener",
      playerId: "player",
      heartbeatMs: 0,
    });
    expect(() => channel.sendChat("ok")).not.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 5));
    channel.close();
  });

  test("handles transports that emit raw envelopes", async () => {
    const listeners = new Set();
    const transport = {
      postMessage(data) {
        listeners.forEach((cb) => cb(data));
      },
      addEventListener(event, cb) {
        if (event === "message") {
          listeners.add(cb);
        }
      },
      removeEventListener(event, cb) {
        if (event === "message") {
          listeners.delete(cb);
        }
      },
      close() {
        listeners.clear();
      },
    };

    const events = [];
    const channel = createCommunicationChannel({
      roomId: "room-raw",
      playerId: "me",
      onEvent: (event) => events.push(event),
      transportFactory: () => transport,
      heartbeatMs: 0,
    });

    transport.postMessage({
      type: "chat",
      roomId: "room-raw",
      senderId: "friend",
      payload: { message: "raw" },
      sentAt: Date.now(),
    });

    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(events.some((evt) => evt.type === "chat")).toBe(true);
    channel.close();
  });

  test("uses BroadcastChannel when available", async () => {
    class MockBroadcastChannel {
      constructor(name) {
        this.name = name;
        this.listeners = [];
      }
      postMessage(data) {
        this.listeners.forEach((cb) => cb({ data }));
      }
      addEventListener(event, cb) {
        if (event === "message") {
          this.listeners.push(cb);
        }
      }
      removeEventListener(event, cb) {
        if (event === "message") {
          this.listeners = this.listeners.filter((fn) => fn !== cb);
        }
      }
      close() {
        this.closed = true;
      }
    }

    const originalGlobalBC = global.BroadcastChannel;
    const originalWindowBC = typeof window !== "undefined" ? window.BroadcastChannel : undefined;
    if (typeof window !== "undefined") {
      window.BroadcastChannel = MockBroadcastChannel;
    }
    global.BroadcastChannel = MockBroadcastChannel;

    const events = [];
    const channel = createCommunicationChannel({
      roomId: "room-bc",
      playerId: "p1",
      onEvent: (event) => events.push(event),
    });

    channel.sendChat("Hi");
    await new Promise((resolve) => setTimeout(resolve, 5));

    expect(events.some((evt) => evt.type === "chat")).toBe(true);
    expect(channel.getTransport()).toBeInstanceOf(MockBroadcastChannel);
    channel.close();

    if (typeof window !== "undefined") {
      if (originalWindowBC === undefined) {
        delete window.BroadcastChannel;
      } else {
        window.BroadcastChannel = originalWindowBC;
      }
    }
    if (originalGlobalBC === undefined) {
      delete global.BroadcastChannel;
    } else {
      global.BroadcastChannel = originalGlobalBC;
    }
  });

  test("prefers WebSocket transport when available", async () => {
    const sendSpy = jest.fn();
    const instances = [];
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    function MockSocket(url) {
      this.url = url;
      this.readyState = MockSocket.CONNECTING;
      instances.push(this);
      setTimeout(() => {
        this.readyState = MockSocket.OPEN;
        if (this.onopen) this.onopen();
      }, 0);
    }
    MockSocket.CONNECTING = 0;
    MockSocket.OPEN = 1;
    MockSocket.CLOSED = 3;
    MockSocket.prototype.send = function(payload) {
      sendSpy(payload);
    };
    MockSocket.prototype.close = function() {
      this.readyState = MockSocket.CLOSED;
      if (this.onclose) this.onclose();
    };

    const originalWebSocket = global.WebSocket;
    global.WebSocket = MockSocket;

    const events = [];
    const channel = createCommunicationChannel({
      roomId: "room-ws",
      playerId: "me",
      onEvent: (event) => events.push(event),
      wsUrl: "ws://example.com/api/communication/stream?roomId=room-ws&playerId=me",
      heartbeatMs: 0,
    });

    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(instances).toHaveLength(1);
    expect(sendSpy).toHaveBeenCalled();

    channel.sendEmote("😀");

    instances[0].onmessage?.({
      data: JSON.stringify({
        type: "chat",
        roomId: "room-ws",
        senderId: "other",
        payload: { message: "hello" },
        sentAt: Date.now(),
      }),
    });

    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(events.some((evt) => evt.type === "chat")).toBe(true);

    instances[0].onmessage?.({
      data: {
        type: "emote",
        roomId: "room-ws",
        senderId: "other",
        payload: { emote: "😀" },
        sentAt: Date.now(),
      },
    });

    instances[0].onmessage?.({ data: "not-json" });
    instances[0].onerror?.({ message: "boom" });

    const transport = channel.getTransport();
    const noop = () => {};
    transport.addEventListener("other", noop);
    transport.addEventListener("message", noop);
    transport.removeEventListener("other", noop);
    transport.removeEventListener("message", noop);
    transport.postMessage("raw-string");

    channel.close();
    transport.close();
    global.WebSocket = originalWebSocket;
    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  test("falls back when WebSocket constructor throws", () => {
    const originalWebSocket = global.WebSocket;
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    function ThrowingSocket() {
      throw new Error("constructor failure");
    }

    global.WebSocket = ThrowingSocket;

    const channel = createCommunicationChannel({
      roomId: "room-error",
      playerId: "player",
      wsUrl: "ws://fail",
      heartbeatMs: 0,
    });

    channel.sendChat("fallback");
    channel.close();

    global.WebSocket = originalWebSocket;
    errorSpy.mockRestore();
  });

  test("uses fallback transport when factory returns null", () => {
    const originalWindowBC = typeof window !== "undefined" ? window.BroadcastChannel : undefined;
    if (typeof window !== "undefined") {
      delete window.BroadcastChannel;
    }

    const channel = createCommunicationChannel({
      roomId: "room-null",
      playerId: "player",
      transportFactory: () => null,
      heartbeatMs: 0,
    });

    const transport = channel.getTransport();
    transport.postMessage("raw-string");
    channel.close();

    if (typeof window !== "undefined") {
      if (originalWindowBC === undefined) {
        delete window.BroadcastChannel;
      } else {
        window.BroadcastChannel = originalWindowBC;
      }
    }
  });

  test("supports environments without window object", () => {
    const originalWindow = global.window;
    // eslint-disable-next-line no-undef
    delete global.window;

    const channel = createCommunicationChannel({
      roomId: "room-nowindow",
      playerId: "player",
      heartbeatMs: 0,
    });

    channel.sendChat("fallback");
    channel.close();

    global.window = originalWindow;
  });

  test("falls back to in-memory transport and emits heartbeat", async () => {
    const intervalSpy = jest.spyOn(global, "setInterval");
    const originalGlobalBC = global.BroadcastChannel;
    const originalWindowBC = typeof window !== "undefined" ? window.BroadcastChannel : undefined;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      delete window.BroadcastChannel;
    }
    if ("BroadcastChannel" in global) {
      delete global.BroadcastChannel;
    }

    const events = [];
    const channel = createCommunicationChannel({
      roomId: "room-4",
      playerId: "alice",
      onEvent: (event) => events.push(event),
      heartbeatMs: 20,
    });
    const fallbackTransport = channel.getTransport();
    fallbackTransport.addEventListener("other", () => {});
    fallbackTransport.removeEventListener("other", () => {});

    channel.sendChat("Ping");

    await new Promise((resolve) => setTimeout(resolve, 60));

    const types = events.map((evt) => evt.type);
    expect(types).toContain("hello");
    expect(types).toContain("chat");
    expect(intervalSpy).toHaveBeenCalled();

    channel.close();
    if (typeof window !== "undefined") {
      if (originalWindowBC === undefined) {
        delete window.BroadcastChannel;
      } else {
        Object.defineProperty(window, "BroadcastChannel", {
          configurable: true,
          writable: true,
          value: originalWindowBC,
        });
      }
    }
    if (originalGlobalBC === undefined) {
      delete global.BroadcastChannel;
    } else {
      Object.defineProperty(global, "BroadcastChannel", {
        configurable: true,
        writable: true,
        value: originalGlobalBC,
      });
    }
    intervalSpy.mockRestore();
  });

  test("falls back when WebSocket closes before opening", async () => {
    // Ensure no BroadcastChannel so we use in-memory fallback
    const hadGlobalBC = Object.prototype.hasOwnProperty.call(global, "BroadcastChannel");
    const originalGlobalBC = global.BroadcastChannel;
    if (hadGlobalBC) {
      delete global.BroadcastChannel;
    }

    const events = [];

    function ClosingSocket() {
      this.readyState = 0; // CONNECTING
      setTimeout(() => {
        if (this.onclose) this.onclose({ code: 1006 });
      }, 0);
    }
    ClosingSocket.OPEN = 1;
    ClosingSocket.CONNECTING = 0;
    ClosingSocket.prototype.send = function() {};
    ClosingSocket.prototype.close = function() {
      if (this.onclose) this.onclose({ code: 1000 });
    };

    const originalWebSocket = global.WebSocket;
    global.WebSocket = ClosingSocket;

    const channel = createCommunicationChannel({
      roomId: "room-fb",
      playerId: "me",
      onEvent: (evt) => events.push(evt),
      wsUrl: "ws://example.com/api/communication/stream?roomId=room-fb&playerId=me",
      heartbeatMs: 0,
    });

    // wait for onclose to trigger and fallback to attach
    await new Promise((r) => setTimeout(r, 5));

    channel.sendChat("Ping after close");
    await new Promise((r) => setTimeout(r, 5));

    expect(events.some((e) => e.type === "chat" && e.payload?.message === "Ping after close")).toBe(true);

    channel.close();
    global.WebSocket = originalWebSocket;
    if (hadGlobalBC) {
      global.BroadcastChannel = originalGlobalBC;
    }
  });

  test("falls back when WebSocket errors before opening", async () => {
    const hadGlobalBC = Object.prototype.hasOwnProperty.call(global, "BroadcastChannel");
    const originalGlobalBC = global.BroadcastChannel;
    if (hadGlobalBC) delete global.BroadcastChannel;

    const events = [];
    function ErroringSocket() {
      this.readyState = 0; // CONNECTING
      setTimeout(() => {
        if (this.onerror) this.onerror(new Error("boom"));
      }, 0);
    }
    ErroringSocket.OPEN = 1;
    ErroringSocket.CONNECTING = 0;
    ErroringSocket.prototype.send = function() {};
    ErroringSocket.prototype.close = function() {
      if (this.onclose) this.onclose({ code: 1000 });
    };
    const originalWebSocket = global.WebSocket;
    global.WebSocket = ErroringSocket;

    const channel = createCommunicationChannel({
      roomId: "room-err",
      playerId: "me",
      onEvent: (evt) => events.push(evt),
      wsUrl: "ws://example.com/api/communication/stream?roomId=room-err&playerId=me",
      heartbeatMs: 0,
    });

    await new Promise((r) => setTimeout(r, 5));
    channel.sendChat("Ping after error");
    await new Promise((r) => setTimeout(r, 5));

    expect(events.some((e) => e.type === "chat" && e.payload?.message === "Ping after error")).toBe(true);

    channel.close();
    global.WebSocket = originalWebSocket;
    if (hadGlobalBC) global.BroadcastChannel = originalGlobalBC;
  });

  test("does not attempt fallback after channel is closed (onClose later)", async () => {
    let oncloseCb;
    function LateCloseSocket() {
      this.readyState = 0;
      setTimeout(() => {
        this.readyState = 1;
        if (this.onopen) this.onopen();
      }, 0);
    }
    LateCloseSocket.OPEN = 1;
    LateCloseSocket.CONNECTING = 0;
    LateCloseSocket.prototype.send = function() {};
    LateCloseSocket.prototype.close = function() {
      if (oncloseCb) oncloseCb({ code: 1000 });
    };

    const originalWebSocket = global.WebSocket;
    global.WebSocket = LateCloseSocket;

    const channel = createCommunicationChannel({
      roomId: "room-close",
      playerId: "me",
      wsUrl: "ws://example/ws?roomId=room-close&playerId=me",
      heartbeatMs: 0,
    });

    // tap into created instance to get onclose reference
    const wsInstance = new LateCloseSocket();
    oncloseCb = function(ev) {
      if (wsInstance.onclose) wsInstance.onclose(ev);
    };

    // Close channel which will close underlying socket and may trigger onclose
    channel.close();

    // If fallback executed after close it would throw; just ensure no throw
    await new Promise((r) => setTimeout(r, 5));

    // cleanup
    global.WebSocket = originalWebSocket;
  });

  test("skips WebSocket path when WebSocket is undefined", async () => {
    const originalWebSocket = global.WebSocket;
    // eslint-disable-next-line no-undef
    delete global.WebSocket;

    const events = [];
    const channel = createCommunicationChannel({
      roomId: "room-nowss",
      playerId: "me",
      wsUrl: "ws://should-not-open",
      heartbeatMs: 0,
      onEvent: (e) => events.push(e),
    });
    channel.sendChat("Hi");
    await new Promise((r) => setTimeout(r, 5));
    expect(events.some((e) => e.type === "chat")).toBe(true);
    channel.close();

    global.WebSocket = originalWebSocket;
  });

  test("drains pending messages on WebSocket open", async () => {
    const sendSpy = jest.fn();
    function DelayedOpenSocket() {
      this.readyState = DelayedOpenSocket.CONNECTING;
      setTimeout(() => {
        this.readyState = DelayedOpenSocket.OPEN;
        if (this.onopen) this.onopen();
      }, 2);
    }
    DelayedOpenSocket.CONNECTING = 0;
    DelayedOpenSocket.OPEN = 1;
    DelayedOpenSocket.prototype.send = function(payload) { sendSpy(payload); };
    DelayedOpenSocket.prototype.close = function() { if (this.onclose) this.onclose({ code: 1000 }); };

    const originalWebSocket = global.WebSocket;
    global.WebSocket = DelayedOpenSocket;

    const channel = createCommunicationChannel({
      roomId: "room-queue",
      playerId: "me",
      wsUrl: "ws://example/ws?roomId=room-queue&playerId=me",
      heartbeatMs: 0,
    });

    // Send before open to queue
    channel.sendEmote("🙂");
    await new Promise((r) => setTimeout(r, 10));
    expect(sendSpy).toHaveBeenCalled();
    channel.close();
    global.WebSocket = originalWebSocket;
  });
});
