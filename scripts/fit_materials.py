"""Estimate linear material gains from an attenuated WebGL probe per scene."""
import json
import sys
import numpy as np
from fit_lighting import load, rows, Path


def channel_path(samples, probes, targets):
    # Interpolate the observed response in display space. A small penalty
    # discourages rapid tint changes between adjacent positions.
    gains = np.linspace(.76, 1.24, 17, dtype=np.float32)
    slopes = (samples - probes) / (1 - .64**(1/2.2))
    costs = []
    for gain in gains:
        pixels = np.clip(samples + slopes * (gain**(1/2.2)-1), 0, 255)
        color = np.abs(pixels-targets)
        edge = np.abs(np.abs(np.diff(pixels, axis=2))-np.abs(np.diff(targets, axis=2)))
        costs.append(color.mean((1,2)) + .3*edge.mean((1,2)) + .6*(gain-1)**2)
    paths = [(float(cost[0]), [i]) for i,cost in enumerate(costs)]
    for j in range(1,len(samples)):
        paths = [min((total+float(cost[j])+2*float(gains[i]-gains[path[-1]])**2,
                      path+[i]) for total,path in paths)
                 for i,cost in enumerate(costs)]
    return gains[min(paths)[1]]


def estimate(slug, base):
    def stack(stage):
        return np.stack([load(slug,j,stage) for j in range(13)])
    samples, probes, targets = map(stack, (base, "materialProbe", "ref"))
    channels = [channel_path(samples[...,i],probes[...,i],targets[...,i]) for i in range(3)]
    return [[round(float(g), 2) for g in pose] for pose in zip(*channels)]


if __name__ == "__main__":
    base, *names = sys.argv[1:]
    if not names or not set(names).issubset(rows):
        raise SystemExit("Provide the capture stage followed by scene names")
    out = Path("data/material-candidates.json")
    out.write_text(json.dumps({s:estimate(s,base) for s in names}))
