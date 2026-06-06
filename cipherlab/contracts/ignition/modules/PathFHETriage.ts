import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("PathFHETriageModule", (m) => {
  const pathFHETriage = m.contract("PathFHETriage", []);

  return { pathFHETriage };
});
