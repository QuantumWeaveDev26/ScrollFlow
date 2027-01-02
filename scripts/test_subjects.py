import unittest
from unittest.mock import patch

import fit_subjects as fit


class SubjectTest(unittest.TestCase):
    def choose(self, scores):
        def measure(slug, j, stage):
            return scores.get((j, stage), (10., 10.))
        with patch.object(fit, "metric", measure):
            return fit.select("example", [fit.ZERO] * 13, "baseline")

    def test_reject_worse_raw_or_edges(self):
        path = self.choose({(3, "nearer"): (9, 11), (6, "broader"): (11, 8)})
        self.assertEqual(path, [fit.ZERO] * 13)

    def test_suppress_single_frame_wobble(self):
        scores = {(j, "broader"): (9, 9) for j in range(13)}
        scores[(4, "slimmer")] = (8.99, 9)
        self.assertEqual(self.choose(scores), [fit.TRIALS["broader"]] * 13)

    def test_allow_sustained_motion(self):
        scores = {(j, "nearer"): (9, 9) for j in range(4, 9)}
        self.assertEqual(self.choose(scores), [fit.ZERO]*4 + [fit.TRIALS["nearer"]]*5 + [fit.ZERO]*4)


if __name__ == "__main__":
    unittest.main()
