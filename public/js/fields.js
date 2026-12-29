/* What each database asks for. Change labels, types or checks here. */
window.DB_NAME = { land: "Land and plots", homes: "Flats and bungalows" };
window.TYPES = {
  land: ["Residential plot", "Land parcel", "Large plot", "Plotting development", "Commercial plot"],
  homes: ["Apartment flat", "Bungalow", "Duplex / villa", "Independent house", "Builder floor"]
};
const FACING = ["", "East", "West", "North", "South", "North-East", "North-West", "South-East", "South-West"];
/* [key, label, kind, options, hint, only for these types] */
window.FIELDS = {
  land: [
    ["mauza", "Mauza / village", "text"], ["thana", "Thana no.", "text"], ["khata", "Khata no.", "text"], ["khesra", "Khesra / plot no.", "text"],
    ["front", "Front on road (ft)", "num"], ["depth", "Depth (ft)", "num"], ["road", "Road width (ft)", "num"], ["facing", "Facing", "sel", FACING],
    ["landUse", "Land use", "sel", ["Residential", "Commercial", "Agricultural", "Industrial", "Mixed"]],
    ["boundary", "Boundary wall", "sel", ["", "Complete", "Part", "None"]],
    ["plotsTotal", "Total plots in layout", "num", null, "", "Plotting development"], ["plotsLeft", "Plots available", "num", null, "", "Plotting development"],
    ["plotSizes", "Plot sizes available", "text", null, "For example 1200, 1361 and 1800 sq ft", "Plotting development"]
  ],
  homes: [
    ["project", "Project / building name", "text"], ["bhk", "Bedrooms (BHK)", "num"], ["carpet", "Carpet area (sq ft)", "num"], ["plotSize", "Land under the house", "text", null, "For bungalow, duplex or house"],
    ["floor", "Floor", "text", null, "For example 4 of 7, or G+1"], ["facing", "Facing", "sel", FACING], ["age", "Age / possession", "text", null, "Ready, 3 years old, or under construction"],
    ["parking", "Parking", "text"], ["furnish", "Furnishing", "sel", ["", "Unfurnished", "Semi-furnished", "Furnished"]], ["lift", "Lift", "sel", ["", "Yes", "No"]],
    ["rera", "RERA Bihar number", "text"], ["road", "Road width (ft)", "num"]
  ]
};
/* Hidden on public screens (still part of the main record) */
window.STAFF_ONLY = ["khata", "khesra"];
/* Two separate verifications, each marked by the master.
   by: "loc" = location, by: "pap" = papers. must: true = needed before that one can be marked. */
window.CHECKS = {
  land: [
    { key: "deed", by: "pap", must: true, label: "Registered deed (kewala) seen" },
    { key: "id", by: "pap", must: true, label: "Owner's ID matches the deed" },
    { key: "mutation", by: "pap", must: true, label: "Dakhil-kharij / jamabandi in owner's name" },
    { key: "lagan", by: "pap", must: true, label: "Current lagan receipt seen" },
    { key: "clear", by: "pap", must: true, label: "Not government, acquired or disputed land" },
    { key: "site", by: "loc", must: true, label: "Site visited, map location matches" },
    { key: "lpc", by: "pap", label: "LPC (land possession certificate)" },
    { key: "amin", by: "loc", label: "Measured by amin, boundary marked" },
    { key: "ec", by: "pap", label: "Encumbrance certificate" }
  ],
  homes: [
    { key: "deed", by: "pap", must: true, label: "Registered deed or builder agreement seen" },
    { key: "id", by: "pap", must: true, label: "Owner's ID matches the papers" },
    { key: "plan", by: "pap", must: true, label: "Approved building plan seen" },
    { key: "rera", by: "pap", must: true, label: "RERA Bihar number checked, or not applicable" },
    { key: "loan", by: "pap", must: true, label: "No loan on it, or bank NOC available" },
    { key: "site", by: "loc", must: true, label: "Site visited, map location matches" },
    { key: "inside", by: "loc", label: "Flat or house seen from inside" },
    { key: "oc", by: "pap", label: "Occupancy / completion certificate" },
    { key: "dues", by: "pap", label: "Society and holding tax dues clear" }
  ]
};
window.VERIFY = { loc: { field: "locOk", name: "Location" }, pap: { field: "papersOk", name: "Papers" } };
