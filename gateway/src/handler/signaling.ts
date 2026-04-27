export function handleSignal(players: Map<string, any>, data: any) {
  const target = players.get(data.to);

  if (target) {
    target.ws.send(JSON.stringify({
      type: "SIGNAL",
      from: data.from,
      signal: data.signal,
    }));
  }
}