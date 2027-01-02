"""Exercise the calibration gate without starting Chrome or changing real files."""
from unittest.mock import patch, MagicMock
from copy import deepcopy
import unittest
import json
import numpy as np
import auto_correct as engine


class CorrectionTest(unittest.TestCase):
    def setUp(self):
        camera = {"test": [[0] * 11 for _ in range(13)]}
        lamps = {"test": [[0] * 36 for _ in range(13)]}
        self.lights = MagicMock()
        self.camera = MagicMock()
        self.camera.read_bytes.return_value = json.dumps(camera).encode()
        self.lights.read_bytes.return_value = json.dumps(lamps).encode()
        self.writes = []
        self.scores = {("proposal", 0): (5, 12), ("proposal", 1): (11, 5)}
        self.patch = patch.multiple(
            engine, rig=self.lights, rows=["test"], folder=MagicMock(),
            Path=lambda _: self.camera, render=MagicMock(), run=MagicMock(),
            load=lambda *args: np.zeros((45, 80, 3), dtype="f"),
            propose=lambda pose, *_: pose.__setitem__(0, 0.01),
            fit=lambda *args: [1] * 36,
            write_camera=lambda _, data: self.writes.append(deepcopy(data)),
            metric=lambda slug, j, stage: self.scores.get((stage, j), (10, 10) if stage=="before-fit" or j<2 else (5, 5)),
        )
        self.patch.start()
        self.addCleanup(self.patch.stop)
        argv = patch.object(engine.sys, "argv", ["test"])
        argv.start()
        self.addCleanup(argv.stop)

    def test_reject_either_regression(self):
        engine.main()
        final = self.writes[-1]["test"]
        self.assertEqual([pose[0] for pose in final], [0, 0]+[0.01]*11)
        lights = json.loads(self.lights.write_text.call_args.args[0])["test"]
        self.assertEqual([pose[0] for pose in lights], [0, 0]+[1]*11)

    def test_capture_failure_restores_sources(self):
        engine.render.side_effect = [None, RuntimeError("capture failed")]
        with self.assertRaisesRegex(RuntimeError, "capture failed"):
            engine.main()
        for source in [self.camera, self.lights]:
            source.write_bytes.assert_called_once_with(source.read_bytes.return_value)


if __name__ == "__main__":
    unittest.main()
