import unittest

class TestListIndex(unittest.TestCase):

    def test_list_index(self):
        my_list = [1, 2, 3, 4]
        # Logic error: Trying to access an index out of range
        self.assertEqual(my_list[4], 5, "List index 4 should give 5")

if __name__ == '__main__':
    unittest.main()
