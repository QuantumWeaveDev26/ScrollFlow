import unittest
import numpy as np
from fit_materials import channel_path


class MaterialPathTests(unittest.TestCase):
    def test_static_background_stays_neutral(self):
        image = np.full((13, 6, 6), 95., dtype=np.float32)
        np.testing.assert_array_equal(channel_path(image, image, image * 2), np.ones(13))

    def test_bounded_gain_and_direction(self):
        image = np.full((13, 6, 6), 95., dtype=np.float32)
        probe = image * .8
        for target, limit in [(image * 2, 1.24), (image * .3, .76)]:
            np.testing.assert_allclose(channel_path(image, probe, target), limit)

    def test_brief_occlusion(self):
        image = np.full((13, 6, 6), 95., dtype=np.float32)
        probe = image * .8
        probe[6] = image[6]
        gains = channel_path(image, probe, image * 1.07)
        self.assertGreater(gains[6], 1.)
        self.assertLess(abs(gains[6] - gains[5]), .05)


if __name__ == "__main__":
    unittest.main()
