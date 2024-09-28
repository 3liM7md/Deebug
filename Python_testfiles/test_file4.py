import unittest

class TestDivision(unittest.TestCase):

    def test_division(self):
        z = 10 / 5
        # Logic error: Expecting 1 instead of 2
        self.assertEqual(z, 1, f"z should be 1 but is {z}")

if __name__ == '__main__':
    unittest.main()
