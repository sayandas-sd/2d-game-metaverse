const socket = new WebSocket("ws://localhost:8080");

type Listener = (data: any) => void;

const listeners: Listener[] = [];

socket.onmessage = (event) => {
  const data = JSON.parse(event.data);

  listeners.forEach((cb) => cb(data));
};

export function subscribe(cb: Listener) {
  listeners.push(cb);

  return () => {
    const index = listeners.indexOf(cb);
    if (index > -1) listeners.splice(index, 1);
  };
}

export function send(data: any) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(data));
  }
}

export { socket };