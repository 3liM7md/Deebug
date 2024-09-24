import unittest

def is_prime(n):
    if n <= 1:
        return False
    for i in range(2, n):
        if n % i == 0:
            return False
    return True

class TestPrimeNumbers(unittest.TestCase):

    def test_is_prime(self):
        # Logic error: Expecting 4 to be prime (which it is not)
        self.assertTrue(is_prime(4), "4 is not a prime number, but it was expected to be prime")

if __name__ == '__main__':
    unittest.main()
