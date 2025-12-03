import logging
from typing import Any, Dict, Optional, Union
import time
 
supportAppiumOptions: bool = True
try:
    from appium.webdriver.webdriver import AppiumOptions
except ImportError:
    supportAppiumOptions = False
 
from appium import webdriver
 
# For W3C actions
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.actions import interaction
from selenium.webdriver.common.actions.action_builder import ActionBuilder
from selenium.webdriver.common.actions.pointer_input import PointerInput
 
appium_url: str = "http://127.0.0.1"
options: Optional[Union[Dict[str, Any], AppiumOptions]] = None
logger = logging.getLogger(__name__)

# Linux input event codes for D-pad navigation (Vega uses Linux codes, not Android)
KEY_LEFT = "105"
KEY_RIGHT = "106"
KEY_UP = "103"
KEY_DOWN = "108"
KEY_SELECT = "96"  # PENTER/Select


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
        """Preparation stage - wait for app to be ready"""
        logger.info("Waiting for application to warm up")
        time.sleep(3)
 
    def run(self) -> None:
        """UI fluidity test - simulate scrolling through content rows"""
        logger.info("Starting UI fluidity test - D-pad navigation")
        
        # Horizontal scrolling - navigate right through items in a row
        for i in range(5):
            logger.info(f"Pressing RIGHT key {i+1}/5")
            self._send_key(KEY_RIGHT)
        
        # Navigate back left
        for i in range(3):
            logger.info(f"Pressing LEFT key {i+1}/3")
            self._send_key(KEY_LEFT)
        
        # Vertical scrolling - navigate down to next row
        for i in range(3):
            logger.info(f"Pressing DOWN key {i+1}/3")
            self._send_key(KEY_DOWN)
        
        # More horizontal scrolling in the new row
        for i in range(5):
            logger.info(f"Pressing RIGHT key {i+1}/5")
            self._send_key(KEY_RIGHT)
        
        # Navigate back up
        for i in range(2):
            logger.info(f"Pressing UP key {i+1}/2")
            self._send_key(KEY_UP)
        
        # Final horizontal scroll
        for i in range(4):
            logger.info(f"Pressing RIGHT key {i+1}/4")
            self._send_key(KEY_RIGHT)
        
        logger.info("UI fluidity test complete")
