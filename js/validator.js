export function validateStaircase(model) {
  const { stats, path, config } = model;
  const messages = [];
  const slope = stats.totalHeight / Math.max(1, stats.arcLength);

  if (stats.arcLength < stats.totalHeight * 2) {
    messages.push({
      level: "fail",
      text: "The run is short for the requested height. Increase radius, turns, or reduce height."
    });
  } else if (slope > 0.42) {
    messages.push({
      level: "warn",
      text: "The effective slope is steep. Slabs or a longer curve will feel smoother."
    });
  } else {
    messages.push({ level: "ok", text: "Effective slope is within a comfortable walking range." });
  }

  let maxRise = 0;
  for (let i = 1; i < path.length; i += 1) {
    maxRise = Math.max(maxRise, Math.abs(path[i].y - path[i - 1].y));
  }

  if (maxRise > 1) {
    messages.push({
      level: "fail",
      text: "Some adjacent walking positions rise more than one block. Extend the path or lower the height."
    });
  } else {
    messages.push({ level: "ok", text: "Adjacent steps stay within one block of vertical change." });
  }

  if (config.type === "spiral") {
    const risePerTurn = stats.totalHeight / Math.max(1, Number(config.turns));
    if (risePerTurn < 3) {
      messages.push({
        level: "fail",
        text: "Spiral headroom is too tight between turns. Increase height per turn or reduce turns."
      });
    } else if (risePerTurn < 4) {
      messages.push({
        level: "warn",
        text: "Spiral headroom is close. Test in-game if adding upper decoration."
      });
    } else {
      messages.push({ level: "ok", text: "Spiral turn spacing leaves about two blocks of headroom." });
    }
  } else {
    messages.push({ level: "ok", text: "No upper turn overlaps detected for this non-spiral curve." });
  }

  if (stats.width < 2) {
    messages.push({ level: "warn", text: "One-block width works, but wider stairs are easier to navigate." });
  }

  return {
    slope,
    maxRise,
    messages,
    isFunctional: messages.every((message) => message.level !== "fail")
  };
}
