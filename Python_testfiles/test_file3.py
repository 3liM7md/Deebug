import unittest

class TestStringConcatenation(unittest.TestCase):
    
    def test_concatenation(self):
        s = "Hello" + "World"
        # Intentional logic error: Expecting a space between "Hello" and "World"
        self.assertEqual(s, "Hello World", f"s should be 'Hello World' but is {s}")

if __name__ == '__main__':
    unittest.main()
