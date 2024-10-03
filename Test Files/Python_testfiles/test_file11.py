import unittest

def factorial(n):
    if n < 0:
        return -1  # Factorial of a negative number isn't valid
    elif n == 0 or n == 1:
        return 1
    else:
        result = 1
        for i in range(2, n + 1):
            result *= i
        return result

class TestFactorial(unittest.TestCase):

    def test_factorial(self):
        # Logic error: Expecting factorial of -5 to be 120 (which is incorrect)
        self.assertEqual(factorial(-5), 120, "Factorial of -5 should not be 120")

if __name__ == '__main__':
    unittest.main()
