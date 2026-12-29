/* Starting list of areas for Patna district. The master can switch areas off,
   rename them and add new towns from the Areas screen. Centres are approximate:
   they only suggest an area from a location, the entry person confirms it. */
window.AREA_GROUPS = {
  pnn: "Patna Nagar Nigam",
  pma: "Patna Metropolitan Area",
  dist: "Rest of Patna District",
  other: "Other towns and districts"
};
window.DEFAULT_AREAS = [
  ["patliputra", "Patliputra Circle", "pnn", 25.627, 85.100, "Digha, Rajeev Nagar, Kurji, Patliputra Colony"],
  ["new-capital", "New Capital Circle", "pnn", 25.594, 85.108, "Gardanibagh, Anisabad, Rajbanshi Nagar"],
  ["bankipur", "Bankipur Circle", "pnn", 25.617, 85.152, "Gandhi Maidan, Ashok Rajpath, Kadamkuan"],
  ["kankarbagh", "Kankarbagh Circle", "pnn", 25.592, 85.155, "Kankarbagh, Rajendra Nagar, Ramkrishna Nagar"],
  ["azimabad", "Azimabad Circle", "pnn", 25.601, 85.190, "Kumhrar, Agamkuan, Gulzarbagh"],
  ["patna-city", "Patna City Circle", "pnn", 25.592, 85.228, "Chowk, Malsalami, Patna Sahib"],
  ["danapur", "Danapur", "pma", 25.632, 85.045, "Danapur Nizamat, Saguna More, Rupaspur"],
  ["khagaul", "Khagaul", "pma", 25.579, 85.045, "Khagaul, Danapur station side"],
  ["phulwari", "Phulwari Sharif", "pma", 25.572, 85.076, "Phulwari Sharif, AIIMS side"],
  ["maner", "Maner", "pma", 25.645, 84.885, "Maner"],
  ["bihta", "Bihta", "pma", 25.558, 84.872, "Bihta, IIT side, Kanhauli"],
  ["naubatpur", "Naubatpur", "pma", 25.495, 84.960, "Naubatpur"],
  ["sampatchak", "Sampatchak", "pma", 25.540, 85.175, "Sampatchak, Bairiya, Gaurichak"],
  ["fatuha", "Fatuha", "pma", 25.508, 85.307, "Fatuha"],
  ["punpun", "Punpun", "pma", 25.497, 85.107, "Punpun, Parsa"],
  ["masaurhi", "Masaurhi", "pma", 25.354, 85.030, "Masaurhi"],
  ["dhanarua", "Dhanarua", "pma", 25.400, 85.110, "Dhanarua"],
  ["khusrupur", "Khusrupur", "pma", 25.481, 85.385, "Khusrupur"],
  ["daniyawan", "Daniyawan", "pma", 25.410, 85.300, "Daniyawan"],
  ["patna-rural", "Patna Rural", "pma", 25.660, 85.140, "Diara and rural villages of Patna Sadar"],
  ["bikram", "Bikram", "dist", 25.447, 84.850, "Bikram"],
  ["dulhin-bazar", "Dulhin Bazar", "dist", 25.376, 84.860, "Dulhin Bazar"],
  ["paliganj", "Paliganj", "dist", 25.326, 84.806, "Paliganj"],
  ["bakhtiyarpur", "Bakhtiyarpur", "dist", 25.460, 85.532, "Bakhtiyarpur"],
  ["athmalgola", "Athmalgola", "dist", 25.470, 85.620, "Athmalgola"],
  ["barh", "Barh", "dist", 25.483, 85.709, "Barh"],
  ["belchhi", "Belchhi", "dist", 25.400, 85.690, "Belchhi"],
  ["pandarak", "Pandarak", "dist", 25.440, 85.800, "Pandarak"],
  ["mokama", "Mokama", "dist", 25.397, 85.920, "Mokama"],
  ["ghoswari", "Ghoswari", "dist", 25.330, 85.880, "Ghoswari"]
].map(([id, name, group, lat, lng, note]) => ({ id, name, group, lat, lng, note, on: true }));
