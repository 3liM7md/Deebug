import unittest

class TestBoolean(unittest.TestCase):

    def test_boolean_logic(self):
        a = True
        b = False
        # Logic error: Expecting True and False to be True (which is False)
        self.assertTrue(a and b, "a and b should be True but they are not")

if __name__ == '__main__':
    unittest.main()
