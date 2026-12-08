// Classroom stock families. Entries sharing a body use the same schematic with their own label.
Object.assign(apparatus, {
  Manometer:"M26 8h8v43a16 16 0 0 0 32 0V8h8v43a24 24 0 0 1-48 0z M28 32h5m34 8h6",
  Overflow:"M22 14h50v11l15 8-3 6-12-6v30H22z",
  BallRing:"M14 21h34a9 9 0 1 0 0-3H14z M14 52h35a13 13 0 1 0 0-3z",
  Bell:"M25 49q7-1 8-17t17-16 17 16 8 17z M45 53q5 11 10 0 M20 65h60",
  Pump:"M20 61h57v6H20z M32 58V25h22v33z M43 24V10m-14 0h28 M54 47q25-7 31 10",
  Coil:"M6 44h16q-6-29 3-27t5 27q-5-30 4-27t5 27q-5-30 4-27t5 27q-5-30 4-27t5 27h28",
  Motor:"M20 24h52l8 8v23H20z M80 37h12v5H80 M13 30h7m-7 19h7",
  Diode:"M5 39h26v-9h40v18H31v-9m40 0h24 M62 30v18",
  Fuse:"M5 39h15V29h59v20H20V39 M79 39h16 M29 30v18m40-18v18m-40-9h40",
  Plug:"M28 32h44v20q-20 16-44 0z M35 32V15h5v17m20 0V15h5v17 M50 59v12",
  Speaker:"M21 30h15l32-17v53L36 50H21z M73 25q12 15 0 30",
  Transformer:"M24 13h53v53H24z M37 24h27v30H37z M15 25h22m-22 6h22m-22 6h22m-22 6h22m-22 6h22 M64 25h22m-22 8h22m-22 8h22m-22 8h22",
  Clip:"M14 51l60-36 8 9-63 37z M39 44l-8-18 39-8",
  ToolHandle:"M12 60l32-26 5 6-33 26z M42 31l29-22 10 12-30 23z",
  Net:"M9 68l34-27 M37 31q26-27 48-5-5 36-32 31z M45 31l19 20m-7-29 17 18",
  Shears:"M17 55a8 8 0 1 0 .1 0 M32 60a8 8 0 1 0 .1 0 M22 51l55-38-40 43m-2 0 44-26",
  Brush:"M18 67l45-46m-15 3 19 14m-14-20 19 14m-13-21 19 14",
  Cabinet:"M22 8h56v61H22z M29 16h42v32H29z M32 55h9m12 0h12",
  Kit:"M15 23h70v42H15z M36 22v-8h28v8 M43 41h5v-6h7v6h6v7h-6v6h-7v-6h-5z",
  Extinguisher:"M35 34q0-10 12-12v-8h9v8q13 3 13 12v34H35z M46 11l20-3 M40 20q-18 0-16 29",
  Camera:"M12 26h18l7-9h20l7 9h23v34H12z M53 31a11 11 0 1 0 .1 0",
  Board:"M12 12h76v49H12z M49 61v9m-15 0h30",
  Bucket:"M21 23h58l-8 43H29z M24 24q26-36 52 0",
  Borer:"M25 28h8v38h-8z M43 19h10v47H43z M64 10h13v56H64z",
  Desiccator:"M14 35h72q-4 31-36 31T14 35z M17 32q4-15 27-17v-5h12v5q23 2 27 17z",
  Pooter:"M30 29h39v38H30z M38 38V17H16m43 23V11h21",
  Shelf:"M17 58l8-28h49l10 28z M43 58v-8q7-13 15 0v8 M46 33h8",
  Triangle:"M12 60l38-50 38 50z M25 54l25-31 25 31z",
  Scope:"M10 15h80v52H10z M17 22h46v35H17z M18 42q8-22 16 0t16 0 12-1 M72 28h9m-9 12h9",
  Sonometer:"M8 43l68-20 14 10-68 20z M17 39l62-19m-52 9 6 9m34-23 6 9",
  YTube:"M47 70V39L21 12l5-5 24 24L74 7l5 5-26 27v31z",
  Reagent:"M32 12h36v8h-5v9l10 9v30H27V38l10-9v-9h-5z M33 44h34v16H33z",
  Counter:"M15 25h70v38H15z M23 32h35v14H23z M65 34h10m-10 9h10",
  SourceDisc:"M27 36a23 12 0 1 0 46 0 23 12 0 1 0-46 0 M27 36v9a23 12 0 0 0 46 0v-9",
  Logic:"M24 23h30q30 17 0 34H24z M7 30h17m-17 19h17m45-9h22",
  Microphone:"M38 16q12-15 24 0v27q-12 16-24 0z M29 35q0 28 21 26 21 2 21-26 M50 61v9m-15 0h30"
});
const equipmentGroups = {
  physics: [
    ["Mechanics and pressure", "Rule Rule/Half-metre-rule Caliper/Outside-callipers Caliper/Vernier-callipers Micrometer Balance SpringScale/2.5-N-spring-balance SpringScale/10-N-spring-balance Timer Stand Clamp Pendulum Overflow Block Pivot/Knife-edge Spring Thread Probe/Straight-pin Masses/Slotted-masses-and-hanger Trolley Timer/Electronic-timer Pulley Pulley/Double-pulley Manometer Tubing/PVC-tube Masses/Brass-masses"],
    ["Thermal physics", "Thermometer Thermometer/Clinical-thermometer Probe/Thermocouple BallRing/Ball-and-ring Rod/Bimetallic-strip Burner Tripod Gauze Beaker/100-mL-beaker Beaker/250-mL-beaker Beaker/400-mL-beaker Cylinder/100-mL-cylinder Tube/Glass-tube Funnel Rod/Metal-rods"],
    ["Waves and optics", "RippleTank Slinky Jar/Bell-jar Bell Pump/Vacuum-pump Board/Pinboard RayBox/Ray-optics-kit Probe/Optical-pins Block/Glass-block Prism/Right-angle-prism Prism/Equilateral-prism Tubing/Light-pipe Lens/10-cm-converging-lens Lens/15-cm-converging-lens Diverging Mirror"],
    ["Electricity and magnetism", "Battery/DC-power-pack Coil/Insulated-copper-wire Meter/Ammeter Meter/Voltmeter Meter/Analogue-multimeter Clip/Crocodile-clips ToolHandle/Screwdriver Shears/Wire-cutters Lamp/2.5-V-lamp Holder/Lamp-holder Motor Variable Coil/Constantan-SWG-26 Coil/Constantan-SWG-28 Resistor Switch Diode Reagent/Copper-sulfate-pentahydrate Electrodes/Copper-electrodes Fuse/Fuse-wire Plug/110-V-plug Plug/220-V-plug Leads/PVC-connecting-wire"],
    ["Atomic physics", "Counter/Geiger-counter Tube/GM-tube SourceDisc/Alpha-source-(virtual) SourceDisc/Beta-source-(virtual) SourceDisc/Gamma-source-(virtual) Tile/Aluminium-absorber Tile/Lead-absorber Jar/Cloud-chamber Dice"]
  ],
  chemistry:[
    ["Measurement and handling", "Balance Beaker/100-mL-beaker Beaker/250-mL-beaker Beaker/400-mL-beaker Tube/Boiling-tube Burner Burette/50-mL-burette Brush/Burette-brush Clamp/Burette-clamp Tube/Capillary-tube Flask/250-mL-conical-flask Tongs Dropper Dish Funnel Paper/Filter-paper Kit/First-aid-kit Extinguisher Cylinder/20-mL-cylinder Cylinder/100-mL-cylinder Cylinder/1-L-cylinder Filler Pipette/20-mL-pipette Pipette/25-mL-pipette Reagent/Reagent-bottle"],
    ["Separation, heating and gas collection", "Condenser Tube/Fractionating-column Syringe/Gas-syringe Rod Tube/Glass-tube Stand Tubing/Rubber-tubing SeparatingFunnel Electrodes Battery Leads Spatula Bung Tube Brush/Test-tube-brush Holder/Test-tube-holder Rack Thermometer Tripod Volumetric/250-mL-volumetric-flask Volumetric/1-L-volumetric-flask Volumetric/2-L-volumetric-flask WaterBottle Dish/Watch-glass Gauze Tubing/Delivery-tube Clamp/Boss-head Crucible Timer Jar/Gas-jar Rod/Wooden-splint Tray/Pneumatic-trough Shelf/Beehive-shelf"]
  ],
  biology:[
    ["Specimens and observation", "Tray/Aquarium Balance Beaker/500-mL-beaker Beaker/400-mL-beaker Beaker/250-mL-beaker Jar/Bell-jar Bung Reagent/Reagent-bottle Bucket Burner Borer/Cork-borers Board/Eye-chart Board/Skeleton-chart Board/Skin-chart Board/Female-reproductive-system-chart Board/Male-reproductive-system-chart Slide/Coverslip Crucible Cylinder Desiccator Dish Petri Flask Funnel Forceps Holder/Test-tube-holder Jar/Covered-gas-jar Jar/Screw-top-jar Scalpel HandLens Microscope/Dissecting-microscope Microscope/Compound-microscope Mirror Net Cabinet/Drying-oven Pooter Potometer Pump/Filter-pump Quadrat"],
    ["Field and laboratory equipment", "Rack Scalpel/Razor-blade Cabinet/Refrigerator Rule Shears/Scissors Shears/Secateurs Shelf/Beehive-shelf Slide/Cavity-slide Slide Stand Clamp Tripod Timer Bung Tape Thermometer Tongs Triangle/Pipe-clay-triangle Tray/Pneumatic-trough Tube/Boiling-tube Tube/Glass-tube Tube YTube Tube/Capillary-tube Tubing/Rubber-tubing Gauze"]
  ],
  integrated:[
    ["Life and environment", "Tray/Aquarium Board/Ear-model-chart Board/Eye-model-chart Board/Heart-model-chart Board/Skeleton-chart Board/Vertebrae-chart Jar/Bell-jar-lung-model Net Probe/Dissecting-needle Potometer Quadrat Cabinet/Plant-press Slide/Leaf-cross-section Slide/Blood-smear-slide Slide/Dicot-root-slide Slide/Coverslip Microscope/300x-microscope HandLens"],
    ["Equipment and materials", "Tile/Abrasive-block Balance SpringScale Reagent/Dropping-bottle Reagent/Reagent-bottle Bucket Rod/Brass-sample Rod/Bronze-sample Paper/Poster-board Compass Meter/Ammeter Scope/Oscilloscope Battery/DC-power-pack Paper/Chromatography-paper Paper/Filter-paper Clip Crucible Cylinder Desiccator Petri Dropper Rule/Equal-arm-beam Fuse/Household-fuse Plug/Three-pin-plug Camera/Box-camera Board/Computer Tray/Sorting-tray Pump/Filter-pump Pulley Resistor RippleTank Holder/Lamp-socket Rod/Solder Sonometer Board/Solar-system-chart"],
    ["Optics, circuits and teaching aids", "Board/Projector Board/Flash-drive Microphone/Carbon-microphone Speaker/Telephone-earpiece Microphone/Telephone-mouthpiece Cards/Hi-fi-specifications Mirror/Plane-mirror Mirror/Concave-mirror Mirror/Convex-mirror Prism/Rectangular-prism Prism/Triangular-prism Lens/Convex-cylindrical-lens Lens/5-cm-convex-lens Lens/30-cm-convex-lens Diverging/Concave-spherical-lens Diverging/Concave-cylindrical-lens Holder/Lens-holder Holder/Mirror-holder Tube/Capillary-tube YTube Tubing/Rubber-tubing Rod/White-metal-sample Leads/Colour-coded-flex Coil/Nichrome-wire Magnet/Bar-magnet Masses/Slotted-mass-set Meter/Joulemeter"]
  ]
};
practicals.physics.push(
  ["Pressure difference", "Relate the height difference to the pressure difference in a liquid column.", "Manometer Rule Tubing"],
  ["Thermal expansion", "Compare expansion of a solid sphere and strips of different metals.", "BallRing Rod/Bimetallic-strip Burner Stand Clamp Mat"],
  ["Waves and diffraction", "Compare wavefronts on opposite sides of a gap.", "RippleTank Block/Barrier Slinky Rule"],
  ["Sound in a vacuum", "Discuss how the bell signal changes as the air pressure falls.", "Jar/Bell-jar Bell Pump Battery Switch Leads"],
  ["Electromagnetic induction", "Predict the deflection for opposite directions of magnet motion.", "Coil Magnet Meter/Galvanometer Leads"],
  ["Diode polarity", "Compare forward and reverse bias in a low-voltage circuit.", "Diode Battery Variable Meter/Ammeter Meter/Voltmeter Leads Switch"],
  ["Transformers and motors", "Identify the primary and secondary windings and trace the energy transfers.", "Transformer Battery/AC-supply Meter/AC-voltmeter Motor Magnet Coil Leads"],
  ["Logic gates", "Predict output states for different binary inputs.", "Logic/AND-gate Logic/OR-gate Logic/NOT-gate Logic/NAND-gate Logic/NOR-gate Switch Lamp Battery Leads"],
  ["Radiation and shielding", "Compare the roles of the source, absorber and detector in a virtual setup.", equipmentGroups.physics[4][1]]
);
equipmentGroups.integrated.push(
  ["General laboratory stock", "Beaker/250-mL-beaker Beaker/500-mL-beaker Jar/Bell-jar Bung Tube/Boiling-tube Burner Burner/Alcohol-burner Paper/Filter-paper Flask Forceps Funnel Cabinet/Desiccator Jar/Covered-gas-jar Jar/Screw-top-jar Lamp/Low-voltage-lamp Rule Rule/Half-metre-rule Mirror/Plane-mirror Masses Scalpel Shears/Scissors Rack Gauze Thermometer WaterBottle Tongs Tripod Stand Clamp Tube Tube/Glass-tube Holder/Test-tube-holder Switch Trolley Meter/DC-voltmeter Timer Spatula Shelf/Beehive-shelf"]
);
