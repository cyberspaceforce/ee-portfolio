/** Parts on the sample hero board. Positions are in mm on a 68 × 50 mm board; r is rotation in degrees. */
export type BoardPart = {
  id: string;
  m: string; // model file in /public/models/kicad
  x: number;
  z: number;
  r: number;
  name: string;
  pkg: string;
  role: string;
  led?: number;
};

const CAP = { name: 'Decoupling capacitor', pkg: '0603, 1.6 × 0.8 mm', role: 'A tiny local reservoir that keeps the supply steady right at the chip.' };
const RES = { name: 'Resistor', pkg: '0603, 1.6 × 0.8 mm', role: 'Limits current or holds a signal at a known level.' };

export const BOARD_PARTS: BoardPart[] = [
  { id: 'U1', m: 'lqfp', x: -2, z: -2, r: 0, name: 'Microcontroller', pkg: 'LQFP-64, 10 × 10 mm · 32-bit ARM Cortex-M', role: 'The brain of the board. It runs the firmware, reads the inputs and drives everything else.' },
  { id: 'M1', m: 'esp32', x: 22, z: -0.5, r: 0, name: 'Wi-Fi + Bluetooth module', pkg: 'ESP32-WROOM-32E, shielded', role: 'Connects the board to phones and the cloud, with the antenna kept clear of the copper.' },
  { id: 'J1', m: 'usb', x: -26.36, z: -3, r: -90, name: 'USB-C connector', pkg: 'Mid-mount USB-C receptacle', role: 'Powers the board and lets a laptop program it.' },
  { id: 'J2', m: 'sock10', x: -14, z: -21, r: 90, name: 'Digital I/O header', pkg: '1 × 10, 2.54 mm pitch', role: 'Where sensors, motors and add-on boards plug in.' },
  { id: 'J3', m: 'sock8', x: -6, z: 21, r: 90, name: 'Analog header', pkg: '1 × 8, 2.54 mm pitch', role: 'Analog inputs and power pins for sensors.' },
  { id: 'U2', m: 'sot223', x: -20, z: -12, r: 0, name: '3.3 V regulator', pkg: 'SOT-223', role: 'Turns the 5 V from USB into a clean 3.3 V supply for the chips.' },
  { id: 'U3', m: 'qfn', x: -17, z: 8, r: 0, name: 'USB-to-serial bridge', pkg: 'QFN-32, 7 × 7 mm', role: 'Translates USB into serial so the microcontroller can be programmed and talk to a computer.' },
  { id: 'J4', m: 'hdr23', x: -3, z: 11, r: 0, name: 'Debug header', pkg: '2 × 3, 2.54 mm (SWD)', role: 'Lets me step through the firmware line by line while it runs on the board.' },
  { id: 'J5', m: 'jst', x: -27, z: 13, r: 0, name: 'Battery connector', pkg: 'JST PH, 2 pin', role: 'Runs the board from a lithium cell when it is away from USB.' },
  { id: 'SW1', m: 'sw', x: -8, z: 16, r: 0, name: 'Reset button', pkg: 'Tactile switch, 6 × 5 mm', role: 'Restarts the program.' },
  { id: 'Y1', m: 'xtal', x: 1.5, z: -12, r: 0, name: 'Crystal', pkg: '3.2 × 2.5 mm, 16 MHz', role: 'An accurate clock, so timing and USB are reliable.' },
  { id: 'L1', m: 'ind', x: -27, z: -17, r: 0, name: 'Inductor', pkg: '0805', role: 'Filters noise out of the supply.' },
  { id: 'D1', m: 'led', x: -18.5, z: 18, r: 0, name: 'Status LED', pkg: '0603', role: 'Blinks while the firmware is running.', led: 0x2aa8ff },
  { id: 'D2', m: 'led', x: -31, z: -9, r: 90, name: 'Power LED', pkg: '0603', role: 'Lights when the board has power.', led: 0x22e08a },
  { id: 'R1', m: 'res', x: -15, z: 18, r: 0, ...RES },
  { id: 'R2', m: 'res', x: -31, z: -12.5, r: 90, ...RES },
  { id: 'R3', m: 'res', x: 8.5, z: -7, r: 0, ...RES },
  { id: 'C1', m: 'cap', x: -9.6, z: -6.5, r: 90, ...CAP },
  { id: 'C2', m: 'cap', x: 5.6, z: -7, r: 0, ...CAP },
  { id: 'C3', m: 'cap', x: 5.6, z: 5.6, r: 0, ...CAP },
  { id: 'C4', m: 'cap', x: -9.6, z: 5.6, r: 90, ...CAP },
  { id: 'C5', m: 'cap', x: -20, z: -16.6, r: 0, ...CAP },
  { id: 'C6', m: 'cap', x: -20, z: -7.4, r: 0, ...CAP },
  { id: 'C7', m: 'cap', x: -1.2, z: -12, r: 90, ...CAP },
  { id: 'C8', m: 'cap', x: 4.2, z: -12, r: 90, ...CAP },
  { id: 'C9', m: 'cap', x: 11, z: -10, r: 90, ...CAP },
];
