import logging
import sys
from pathlib import Path
import re
import colorlog
# Define color map
log_colors = {
    'DEBUG': 'cyan',
    'INFO': 'green',
    'WARNING': 'yellow',
    'ERROR': 'red',
    'CRITICAL': 'bold_red',
}

GREEN = "\033[92m"
RESET = "\033[0m"


class PartialColorFormatter(colorlog.ColoredFormatter):
    def format(self, record):
        message = super().format(record)
        # Color only INFO and 200 OK
        message = re.sub(r'INFO', f'{GREEN}INFO{RESET}', message)
        message = re.sub(r'200 OK', f'{GREEN}200 OK{RESET}', message)
        # message = re.sub(r'')
        return message


class IgnoreMetricsFilter(logging.Filter):
    """Filter out logs related to /metrics endpoint."""
    def filter(self, record):
        msg = str(record.getMessage())
        return '/metrics' not in msg


def setup_logging():
    """Setup logging for both console and file, ignoring /metrics endpoint."""
    
    log_dir = Path("./app_logs")
    log_dir.mkdir(exist_ok=True)
    log_file = log_dir / "app.log"

    # Clear existing handlers
    logging.getLogger().handlers = []

    formatter = PartialColorFormatter(
        "%(log_color)s%(levelname)s: %(name)s - %(message)s - %(asctime)s",
        log_colors=log_colors
    )

    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(formatter)
    console_handler.addFilter(IgnoreMetricsFilter())

    # File handler
    # file_handler = logging.FileHandler(log_file, encoding='utf-8')
    # file_handler.setFormatter(formatter)
    # file_handler.addFilter(IgnoreMetricsFilter())

    # Root logger setup
    root_logger = logging.getLogger()
    root_logger.setLevel(logging.INFO)
    root_logger.addHandler(console_handler)
    # root_logger.addHandler(file_handler)

    print(f"✅ Logging configured. File: {log_file.absolute()}")


def get_logger(name: str):
    """Get a logger instance."""
    return logging.getLogger(name)


# Initialize logger
setup_logging()
logger = get_logger(__name__)
