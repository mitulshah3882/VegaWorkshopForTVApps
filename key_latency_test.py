"""
Key Pressed/Released Latency Test for DetailsScreen

This test navigates to the DetailsScreen and rapidly navigates between
the action buttons (Play, Add to Watchlist, Back) to measure input latency.

Usage:
    kepler exec perf kpi-visualizer --kpi ui-fluidity --iterations 3 \
        --app-name com.amazondeveloper.vegaworkshopfortvapps \
        --test-scenario key_latency_test.py
"""

import logging
from typing import Any, Dict, Optional, Union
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

# Linux input event codes for D-pad navigation
KEY_LEFT = "105"
KEY_RIGHT = "106"
KEY_UP = "103"
KEY_DOWN = "108"
KEY_SELECT = "96"  # Enter/Select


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
        time.sleep(0.2)  # Small delay between key presses

    def prep(self) -> None:
        """Preparation stage - navigate to DetailsScreen"""
        logger.info("Waiting for application to warm up")
        time.sleep(3)

        # Navigate to first content item and select it to go to DetailsScreen
        logger.info("Navigating to DetailsScreen...")
        
        # Press DOWN to get to content row (if starting from header/nav)
        self._send_key(KEY_DOWN)
        time.sleep(0.3)
        
        # Select the first item to navigate to DetailsScreen
        logger.info("Selecting item to open DetailsScreen")
        self._send_key(KEY_SELECT)
        
        # Wait for DetailsScreen to load
        time.sleep(2)
        logger.info("DetailsScreen should now be visible")

    def run(self) -> None:
        """
        Key latency test - rapidly navigate between buttons on DetailsScreen
        
        The DetailsScreen has 3 buttons in a row:
        [Play] [Add to Watchlist] [Back]
        
        Focus starts on Play (hasTVPreferredFocus).
        We navigate RIGHT/LEFT between buttons to trigger focus events.
        """
        logger.info("Starting key latency test - button navigation")

        # Cycle 1: Navigate right through all buttons, then back
        logger.info("Cycle 1: Play -> Watchlist -> Back -> Watchlist -> Play")
        for i in range(2):
            logger.info(f"Pressing RIGHT key {i+1}/2")
            self._send_key(KEY_RIGHT)
        
        for i in range(2):
            logger.info(f"Pressing LEFT key {i+1}/2")
            self._send_key(KEY_LEFT)

        # Cycle 2: Rapid navigation (shorter delays)
        logger.info("Cycle 2: Rapid button navigation")
        for i in range(3):
            self._send_key(KEY_RIGHT)
            self._send_key(KEY_LEFT)

        # Cycle 3: Full traversal multiple times
        logger.info("Cycle 3: Multiple full traversals")
        for cycle in range(3):
            logger.info(f"Full traversal {cycle+1}/3")
            # Go right to end
            self._send_key(KEY_RIGHT)
            self._send_key(KEY_RIGHT)
            # Go left to start
            self._send_key(KEY_LEFT)
            self._send_key(KEY_LEFT)

        # Cycle 4: Single button focus changes (most sensitive to latency)
        logger.info("Cycle 4: Single step navigation")
        for i in range(5):
            logger.info(f"Single step {i+1}/5")
            self._send_key(KEY_RIGHT)
            time.sleep(0.3)
            self._send_key(KEY_LEFT)
            time.sleep(0.3)

        logger.info("Key latency test complete")
