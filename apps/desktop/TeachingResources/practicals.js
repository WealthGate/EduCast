// Apparatus entries may supply a classroom label after the slash.
const practicals = {
  chemistry: [
    ["Separate sand and salt", "Recover the insoluble and soluble fractions.", "Beaker Funnel Paper/Filter-paper Flask Rod Dish/Evaporating-dish Hotplate Goggles Mat"],
    ["Paper chromatography", "Compare the distances travelled by spots and the solvent front.", "Beaker Paper/Chromatography-paper Rod/Pencil Rule Dropper Tile/Cover"],
    ["Acid–base titration", "Read the burette at eye level and compare concordant titres.", "Burette Stand Clamp Pipette Filler/Pipette-filler Flask Funnel Tile/White-tile Beaker Dropper Goggles"],
    ["Heating and cooling curves", "Plot temperature against elapsed time and identify a change of state.", "Beaker Tube Thermometer Timer Hotplate Stand Clamp Mat Goggles"],
    ["Diffusion in water", "Observe how the coloured region changes with time.", "Beaker Dropper Timer"],
    ["Osmosis in plant strips", "Compare initial and final mass for strips in different solutions.", "Beaker Balance Forceps Rule Timer Paper/Blotting-paper"],
    ["Simple distillation", "Identify the vapour path, water jacket and receiver.", "Flask/Distillation-flask Bung Thermometer Condenser Tubing/Water-hoses Stand Clamp Hotplate Beaker Goggles Mat"],
    ["Crystallisation", "Distinguish the concentrate, crystals and remaining liquid.", "Beaker Rod Funnel Paper/Filter-paper Dish Hotplate Forceps Mat Goggles"],
    ["Concentration and solubility", "Compare solute mass per measured volume at different temperatures.", "Balance Spatula Beaker Cylinder Thermometer Rod Hotplate Goggles"],
    ["Conductivity and bonding", "Compare the conductivity of solid samples and their solutions.", "Battery Leads Electrodes Lamp Beaker Spatula Goggles"],
    ["Electrolysis", "Identify the two electrode connections and observation sites.", "Battery Leads Electrodes Beaker Tube Rack Stand Clamp Goggles"],
    ["Reaction rate", "Compare gas volume against time for repeated trials.", "Flask Bung Tubing Syringe/Gas-syringe Stand Clamp Balance Cylinder Timer Goggles"],
    ["Heat of neutralisation", "Compare initial and peak temperature in an insulated vessel.", "Cup/Insulated-cup Thermometer Cylinder Rod Beaker Goggles"],
    ["Acids, bases and indicators", "Compare indicator colours across samples.", "Tile/Spotting-tile Dropper Tube Rack Beaker Goggles"],
    ["Metal reactivity", "Compare visible changes in matched samples.", "Tube Rack Dropper Forceps Beaker Goggles"],
    ["Qualitative ion tests", "Organise separate samples and record each observation.", "Tube Rack Dropper Beaker Spatula Goggles"],
    ["Corrosion", "Compare changes to iron samples under different conditions.", "Tube Rack Bung Dropper Forceps Goggles"],
    ["Molecular models", "Compare molecular shape and connectivity.", "Sphere/Atom-models Rod/Bond-rods"]
  ],
  physics: [
    ["Simple pendulum", "Measure from the pivot to the centre of the bob. Compare period with length.", "Stand Clamp Pendulum/String-and-bob Rule Timer"],
    ["Momentum and collisions", "Compare trolley velocities before and after contact.", "Track Trolley Trolley Gate/Light-gate Gate/Light-gate Timer Balance"],
    ["Specific heat capacity", "Compare electrical energy supplied with the temperature rise of a measured mass.", "Block/Calorimeter-block Heater Thermometer Battery Meter/Ammeter Meter/Voltmeter Timer Balance Leads Mat/Insulation"],
    ["Latent heat of fusion", "Use the masses and temperatures in a method-of-mixtures energy balance.", "Cup/Calorimeter Thermometer Balance Beaker Forceps Paper/Blotting-paper Rod"],
    ["Refraction", "Trace incident and refracted rays and measure angles to the normal.", "RayBox/Ray-box Block/Glass-block Paper Rule Protractor"],
    ["Series and parallel circuits", "Compare current at junctions and voltage across components.", "Battery Switch Leads Lamp Lamp Meter/Ammeter Meter/Voltmeter"],
    ["Current–voltage relationships", "Collect paired current and potential difference readings.", "Battery Switch Leads Resistor Variable/Variable-resistor Lamp Meter/Ammeter Meter/Voltmeter"],
    ["Radioactive decay model", "Use dice to represent an ensemble and graph the surviving count by throw.", "Dice/Dice-set Tray Cup"],
    ["Focal length", "Locate a sharp image and measure object and image distances.", "Lamp/Object-lamp Lens/Converging-lens Holder/Lens-holder Screen Rule"],
    ["Hooke’s law", "Measure the change in spring length for each load.", "Stand Clamp Spring Masses Rule"],
    ["Density by displacement", "Compare mass with the change in water volume.", "Balance Cylinder Block/Solid-sample Thread/Suspension-thread"],
    ["Small dimensions", "Compare instrument resolution and check the zero reading.", "Rule Caliper/Vernier-caliper Micrometer Block/Sample"],
    ["Principle of moments", "Compare clockwise and anticlockwise moments at balance.", "Rule Pivot Masses"],
    ["Reflection", "Measure angles from the normal at a plane mirror.", "RayBox/Ray-box Mirror Holder Rule Protractor Paper"],
    ["Magnetic fields", "Trace the field direction at several positions.", "Magnet Compass Paper Rod/Pencil"],
    ["Mechanical advantage", "Compare the effort and load in pulley arrangements.", "Stand Clamp Pulley Masses SpringScale/Spring-balance Thread/Cord"],
    ["Sound and vibration", "Relate vibration to the sound heard.", "Fork/Tuning-fork Beaker Mat/Rubber-pad"],
    ["Dispersion", "Observe the spectrum produced from white light.", "RayBox/Ray-box Prism Screen"]
  ],
  biology: [
    ["Cells under a microscope", "Locate a specimen at low power, then compare visible structures.", "Microscope Slide/Prepared-slide"],
    ["Prepare a plant slide", "Arrange the equipment for mounting and observing an epidermal sample.", "Microscope Slide Slide/Coverslip Dropper Forceps Probe/Mounted-needle"],
    ["Quadrat and transect survey", "Compare abundance and distribution across sampling positions.", "Quadrat Tape/Transect-tape HandLens"],
    ["Osmosis", "Compare mass changes in plant tissue across solutions.", "Balance Beaker Cylinder Rule Forceps Paper/Blotting-paper Timer"],
    ["Diffusion and surface area", "Compare the penetration distance in model cubes of different sizes.", "Block/Agar-cubes Beaker Rule Timer Forceps Goggles"],
    ["Transpiration", "Use bubble displacement per unit time as an estimate of water uptake.", "Potometer Stand Clamp Rule Timer Fan Beaker"],
    ["Food tests", "Organise food samples, indicator droppers and a water bath.", "Tube Rack Dropper Tile Beaker Hotplate Forceps Timer Goggles"],
    ["Photosynthesis and light", "Compare oxygen output from an aquatic plant at measured lamp distances.", "Beaker Funnel Tube Lamp Rule Timer Thermometer"],
    ["Enzyme activity", "Compare reaction times at controlled temperatures.", "Tube Rack Dropper Tile Beaker Thermometer Timer Hotplate Goggles"],
    ["Flower, fruit and seed structure", "Examine and draw the structures visible in the specimen.", "HandLens Forceps Probe Tray Rule"],
    ["Germination and growth", "Record germination and changes in shoot length over time.", "Tray Petri/Petri-dish Rule Dropper Cylinder"],
    ["Exercise and recovery", "Compare resting pulse with readings during recovery.", "Timer"],
    ["Soil drainage and retention", "Compare drainate volume from equal volumes of different soils.", "Funnel Paper/Filter-paper Cylinder Beaker Timer Balance"],
    ["Breathing model", "Identify the chamber, airway and flexible diaphragm.", "Jar/Bell-jar Tubing/Y-tube Bung Balloon/Balloons Mat/Rubber-sheet"]
  ],
  integrated: [
    ["Soil sedimentation", "Compare the layers that settle from a soil suspension.", "Jar Cylinder Rule Rod Timer"],
    ["Soil air and pH", "Compare sample volumes before and after wetting and test a soil suspension.", "Beaker Cylinder Rod Dropper Paper/pH-paper"],
    ["Sound pitch and loudness", "Change vibrating length and compare pitch at different amplitudes.", "Rule Clamp Stand Fork/Tuning-fork"],
    ["Image formation", "Compare converging and diverging lenses.", "RayBox/Ray-box Lens/Convex-lens Diverging/Concave-lens Holder Screen Rule"],
    ["Plant storage organs", "Observe buds and compare modified stems, roots and leaves.", "HandLens Forceps Tray Rule"],
    ["Food preservation", "Compare water loss from samples during drying.", "Balance Tray Timer"],
    ["Stain removal", "Compare treatments on matched fabric swatches.", "Dropper Beaker Forceps Tray Timer Goggles"],
    ["Water filtration", "Compare appearance before and after filtration.", "Beaker Funnel Paper/Filter-paper Flask Rod"],
    ["Heat transfer", "Compare cooling rates in differently insulated containers.", "Beaker Beaker Thermometer Timer Mat/Insulation"]
  ]
};
const integratedTopics = {
  biology: [0, 3, 4, 5, 6, 9, 10, 11, 12, 13],
  chemistry: [0, 4, 13, 14, 16],
  physics: [0, 5, 9, 10, 12, 15]
};
for (const [subject, indices] of Object.entries(integratedTopics)) {
  practicals.integrated.push(...indices.map(index => practicals[subject][index]));
}
practicals.biology.push(
  ["Inheritance model", "Draw paired allele cards and compare offspring frequencies with a prediction.", "Cards/Allele-cards Cup Tray"],
  ["Nutrition and deficiency", "Use anonymised diet records and food labels to compare nutrient intake with a reference table.", "Cards/Diet-records Cards/Food-labels Paper/Reference-table"],
  ["Stomatal distribution", "Compare counts from matched microscope fields.", "Microscope Slide/Prepared-leaf-slides"],
  ["Seed respiration", "Compare temperature in insulated vessels containing germinating seeds and controls.", "Cup/Insulated-vessel Cup/Control-vessel Thermometer Thermometer Timer"]
);
practicals.chemistry.push(
  ["Prepare a standard solution", "Identify the transfer steps and locate the calibration line.", "Balance Spatula Dish/Weighing-dish Beaker Rod Funnel Volumetric/Volumetric-flask WaterBottle/Wash-bottle Dropper Goggles"],
  ["Precipitation of a salt", "Separate the precipitate from the liquid and identify the wash stage.", "Beaker Rod Funnel Paper/Filter-paper Flask WaterBottle/Wash-bottle Spatula Goggles"],
  ["Redox and displacement", "Compare metal surfaces and solution colours before and after contact.", "Tube Rack Dropper Forceps Beaker Goggles"]
);
practicals.integrated.push(
  ["Bread mould observations", "Compare dated specimen photographs and plot changes in visible surface coverage.", "Photo/Specimen-photographs Quadrat/Grid-overlay Paper/Graph-paper"],
  ["Starch in leaves", "Compare starch-test patterns from light-exposed and shaded leaf regions.", "Beaker Hotplate Tube Forceps Tile Dropper Goggles"],
  ["Schoolyard food web", "Record feeding relationships and classify organisms observed within the survey area.", "HandLens Quadrat Paper/Field-sheet Rod/Pencil"],
  ["Food energy", "Compare the change in water temperature per gram of food sample.", "Balance Tube Clamp Stand Thermometer Cylinder Probe/Sample-holder Mat Goggles"],
  ["Enzyme response", "Compare time to the endpoint across temperatures or pH values.", practicals.biology[8][2]],
  ["Tooth structure", "Examine the crown and roots and draw a labelled specimen.", "HandLens Tray Block/Tooth-model"],
  ["Respiration and carbon dioxide", "Compare indicator colour with a control and track temperature changes during germination.", "Tube Rack Dropper Cup/Insulated-vessel Thermometer Timer"],
  ["Stomatal structure", "Draw guard cells and the pore from a prepared leaf slide.", "Microscope Slide/Prepared-leaf-slide"],
  ["Conducting materials", "Compare the response of a low-voltage test circuit.", practicals.chemistry[9][2]],
  ["Resistance and current", practicals.physics[6][1], practicals.physics[6][2]],
  ["Electrical power", "Measure voltage and current for the same lamp and calculate power.", "Lamp Battery Leads Switch Meter/Ammeter Meter/Voltmeter"],
  ["Conduction and convection", "Compare temperature changes along a solid and trace movement within a liquid.", "Rod/Metal-rod Beaker Hotplate Thermometer Dropper Stand Clamp Mat Goggles"],
  ["Salt water and fresh water", "Compare temperatures at phase changes.", practicals.chemistry[3][2]],
  ["Water hardness", "Compare the soap volume required for a persistent lather in equal samples.", "Tube Bung Rack Dropper Cylinder Goggles"],
  ["Water softening", "Compare lather results for untreated and treated samples.", practicals.chemistry[6][2]+" Tube Rack Dropper"],
  ["Dissolved oxygen", "Compare dissolved oxygen readings for aerated and deaerated samples.", "Beaker Probe/Oxygen-probe Meter/Oxygen-meter Thermometer"],
  ["Buoyancy in salt water", "Compare immersion of the same object in fresh and salt water.", "Cylinder Beaker Block/Floating-block Balance Rule"],
  ["Friction and rolling distance", "Compare stopping distances on different surfaces using a common release height.", "Sphere/Ball Track Rule Mat/Surface-samples"],
  ["Centre of gravity", "Suspend a lamina at several points and trace the plumb lines.", "Stand Clamp Paper/Card-lamina Pendulum/Plumb-line Rule Rod/Pencil"],
  ["Balanced forces", "Compare support force and turning moments for a loaded horizontal rule.", "Stand Clamp Rule Pivot SpringScale/Spring-balance Masses Thread/Cord"],
  ["Dropwise neutralisation", "Track indicator colour while counting drops.", "Tube Dropper Rack Beaker Goggles"]
);
practicals.chemistry.push(
  ["Saturated and unsaturated hydrocarbons", "Compare observations for the two sample classes and relate them to bond type.", "Tube Tube Rack Dropper Dropper Goggles"]
);
