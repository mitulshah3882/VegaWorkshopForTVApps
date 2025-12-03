import logging
from typing import Any, Dict, Optional, Union
"""Video TTFVF (Time to First Video Frame) and Video Fluidity Test for Vega Apps"""
import time
 
supportAppiumOptions: bool = True
try:
    from appium.webdriver.webdriver import AppiumOptions
except ImportError:
    supportAppiumOptions = False
 
from appium import webdriver
 
appium_url: str = "http://127.0.0.1"
options: Optional[Union[Dict[str, Any], AppiumOptions]] = None
logger = logging.getLogger(__name__)

# Linux input event codes for D-pad navigation (Vega uses Linux codes)
KEY_LEFT = "105"
KEY_RIGHT = "106"
KEY_UP = "103"
KEY_DOWN = "108"
KEY_SELECT = "96"  # ENTER/Select


class TestRunner:
    def __init__(self, device_serial_number: str, port: int):
        self.__driver: Optional[webdriver.webdriver.WebDriver] = None
        _capabilities: Dict[str, Any] = {
            "platformName": "Kepler",
            "appium:automationName": "automation-toolkit/JSON-RPC",
            "kepler:device": f"vda://{device_serial_number}",
            "kepler:jsonRPCPort": 8383,
            "newCommandTimeout": 500,
            "appium:deviceName": device_serial_number,
        }
        self.appium_url = f"{appium_url}:{port}"

        if supportAppiumOptions:
            self.__driver = webdriver.Remote(
                self.appium_url, 
                options=AppiumOptions().load_capabilities(_capabilities)
            )
        else:
            self.__driver = webdriver.Remote(self.appium_url, _capabilities)

    def _send_key(self, key_code: str, hold_duration: int = 100) -> None:
        """Send a D-pad key event using Linux input event codes"""
        self.__driver.execute_script(
            "jsonrpc: injectInputKeyEvent",
            [{"inputKeyEvent": key_code, "holdDuration": hold_duration}]
        )
        time.sleep(0.3)  # Small delay between key presses

    def prep(self) -> None:
        """Preparation step to navigate to the video player.
        
        Navigation flow:
        1. App starts on HomeScreen with first movie card focused
        2. Press SELECT to go to DetailsScreen
        3. DetailsScreen has "Play" button with hasTVPreferredFocus
        4. Press SELECT to start video playback
        
        Video TTFVF measurement starts when video playback begins.
        """
        # Wait for app to warm up and content to load
        logger.info("Waiting for application to warm up for 5 seconds")
        time.sleep(5)
        
        # Press SELECT to navigate from HomeScreen to DetailsScreen
        # (first movie card is already focused)
        logger.info("Pressing SELECT to open movie details")
        self._send_key(KEY_SELECT)
        
        # Wait for DetailsScreen to load
        time.sleep(2)
        
        # Press SELECT to start video playback
        # (Play button has hasTVPreferredFocus so it's already focused)
        logger.info("Pressing SELECT to start video playback")
        self._send_key(KEY_SELECT)
        
        # Wait a moment for video player to initialize
        time.sleep(1)

    def run(self) -> None:
        """KPI Visualizer's Video Fluidity Test measures video streaming fluidity.
        
        This stage lets the video play for 20 seconds to measure:
        - Time to First Video Frame (TTFVF)
        - Video streaming fluidity (frame drops, etc.)
        """
        logger.info("Video playback started - measuring fluidity for 20 seconds")
        # Wait 20 seconds to measure video streaming fluidity
        time.sleep(20)
        logger.info("Video fluidity test complete")
