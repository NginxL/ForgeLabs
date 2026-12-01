import unittest

from invoice import to_cents


class InvoiceTests(unittest.TestCase):
    def test_converts_dollars_to_cents(self):
        self.assertEqual(to_cents("12.34"), 1234)

    def test_handles_an_exact_tenth(self):
        self.assertEqual(to_cents("2.50"), 250)


if __name__ == "__main__":
    unittest.main()
