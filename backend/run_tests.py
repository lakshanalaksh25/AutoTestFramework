import unittest
import os
import HtmlTestRunner

# Directory where your tests are located
tests_dir = os.path.join(os.path.dirname(__file__), "tests")
loader = unittest.TestLoader()
suite = loader.discover(start_dir=tests_dir, pattern="test_*.py")

# Generate HTML reports in 'reports' folder
runner = HtmlTestRunner.HTMLTestRunner(
    output=os.path.join(os.path.dirname(__file__), "reports"),
    report_name="TestReport",
    combine_reports=True,
    add_timestamp=True
)
runner.run(suite)
