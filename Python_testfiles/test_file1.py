import unittest

class TestLogicErrors(unittest.TestCase):
 
    def test_addition(self):
        x = 1 + 2
        #Logic error: x should be 4 (wrong expectation)
        self.assertEqual(x, 4, f"x should be 4 but is {x}")

if __name__ == '__main__':
    unittest.main()