import unittest

class TestMultiplication(unittest.TestCase):

    def test_multiplication(self):
        y = 3 * 3
        #Logic error: y should be 10 (wrong expectation)
        self.assertEqual(y, 10, f"y should be 10 but is {y}")

if __name__ == '__main__':
    unittest.main()
