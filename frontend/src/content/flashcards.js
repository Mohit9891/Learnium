// The desktop and phone exports share this seven-card deck.
// Word objects mark the answers learners reveal after recalling them.
export const electricityCards = [
  { id: 'ohm', name: 'Ohm’s law', parts: ['V = IR for an ohmic conductor while its ', { word: 'temperature' }, ' stays ', { word: 'constant' }] },
  { id: 'resistivity', name: 'Resistivity', parts: ['Stretch a wire: ', { word: 'resistance' }, ' grows; ', { word: 'resistivity' }, ' stays the same at fixed temperature.'] },
  { id: 'drift', name: 'Drift velocity', parts: ['Electrons drift ', { word: 'against' }, ' the electric field and ', { word: 'faster' }, ' in a stronger field at fixed temperature.'] },
  { id: 'emf', name: 'EMF', parts: ['Terminal voltage equals EMF when the ', { word: 'current' }, ' is ', { word: 'zero' }] },
  { id: 'junction', name: 'Junction rule', parts: ['Total current in equals total current out because ', { word: 'charge' }, ' is conserved.'] },
  { id: 'loop', name: 'Loop rule', parts: ['Signed voltage changes around a closed DC loop add to ', { word: 'zero' }, ' by conservation of ', { word: 'energy', after: '.' }] },
  { id: 'bridge', name: 'Wheatstone bridge', parts: ['When P/Q = ', { word: 'R/S', after: ',' }, ' the ', { word: 'galvanometer' }, ' reads ', { word: 'zero', after: '.' }] },
];

function chapterDeck(id, title, prompts) {
  return {
    id,
    title,
    cards: prompts.map(([name, prompt]) => ({
      id: name,
      name,
      parts: prompt.split(/(\[[^\]]+\][.,]?)/).filter(Boolean).map((part) => {
        if (!part.startsWith('[')) return part;
        const end = part.indexOf(']');
        return { word: part.slice(1, end), after: part.slice(end + 1) };
      }),
    })),
  };
}

export const physicsDecks = [
  chapterDeck('electric-charges-and-fields', 'Electric Charges and Fields', [
    ['Quantization', 'Electric charge comes in [integer] multiples of the elementary charge.'],
    ['Coulomb’s law', 'Double the separation of two point charges and the force drops to [one quarter].'],
    ['Electric field', 'The electric field points along the force on a [positive] test charge.'],
    ['Superposition', 'The net electric field is the [vector] sum of all individual fields.'],
    ['Gauss’s law', 'Net flux through a closed surface is the [enclosed] charge divided by ε₀.'],
  ]),
  chapterDeck('electrostatic-potential-and-capacitance', 'Electrostatic Potential and Capacitance', [
    ['Potential difference', 'Voltage is the change in electric potential [energy] per unit charge.'],
    ['Equipotentials', 'An electrostatic field crosses an equipotential surface at [right angles].'],
    ['Parallel plates', 'With the same plate area, a larger gap gives a [smaller] capacitance.'],
    ['Dielectric', 'Filling the gap with a dielectric [increases] the capacitance.'],
    ['Parallel capacitors', 'Capacitors in parallel share the same [voltage], and their capacitances add.'],
  ]),
  { id: 'current-electricity', title: 'Current electricity', cards: electricityCards },
  chapterDeck('moving-charges-and-magnetism', 'Moving Charges and Magnetism', [
    ['Magnetic force', 'The magnetic force on a moving charge is [perpendicular] to its velocity.'],
    ['Parallel motion', 'A charge moving parallel to a magnetic field feels [zero] magnetic force.'],
    ['Circular motion', 'The magnetic force can change a particle’s direction while its [speed] stays constant.'],
    ['Straight wire', 'The [right-hand] grip rule gives the direction of a straight wire’s magnetic field.'],
    ['Parallel currents', 'Two parallel wires carrying currents in the same direction [attract].'],
  ]),
  chapterDeck('magnetism-and-matter', 'Magnetism and Matter', [
    ['Magnetic field lines', 'Outside a bar magnet, field lines run from [north] to [south].'],
    ['Cutting a magnet', 'Cut a bar magnet in two and each piece still has [two] poles.'],
    ['Diamagnetism', 'Diamagnetic materials are weakly [repelled] by a magnet.'],
    ['Paramagnetism', 'Paramagnetic materials are weakly [attracted] by a magnet.'],
    ['Curie temperature', 'Above its Curie temperature, a ferromagnet becomes [paramagnetic].'],
  ]),
  chapterDeck('electromagnetic-induction', 'Electromagnetic Induction', [
    ['Magnetic flux', 'For a flat loop, the flux is greatest when the field is [perpendicular] to its plane.'],
    ['Faraday’s law', 'Changing the flux through a coil faster induces a [larger] EMF.'],
    ['Lenz’s law', 'An induced current opposes the [change] in flux that produced it.'],
    ['Self-induction', 'A changing current can induce an EMF in the [same] coil.'],
    ['Motional EMF', 'A rod moving along magnetic field lines develops [zero] motional EMF.'],
  ]),
  chapterDeck('alternating-current', 'Alternating Current', [
    ['RMS current', 'For a sine wave, RMS current equals peak current divided by [√2].'],
    ['Inductor phase', 'In a pure inductor, current [lags] voltage by 90°.'],
    ['Capacitor phase', 'In a pure capacitor, current [leads] voltage by 90°.'],
    ['Series resonance', 'At resonance, inductive and capacitive reactances are [equal].'],
    ['Step-up transformer', 'A step-up transformer has more turns on its [secondary] coil.'],
  ]),
  chapterDeck('electromagnetic-waves', 'Electromagnetic Waves', [
    ['Transverse waves', 'The electric and magnetic fields are [perpendicular] to each other.'],
    ['Vacuum speed', 'All electromagnetic waves travel at the [same] speed in empty space.'],
    ['Wave equation', 'In vacuum, increasing the frequency makes the wavelength [shorter].'],
    ['Spectrum', 'In the spectrum, [ultraviolet] lies between visible violet and X-rays.'],
    ['Displacement current', 'Between charging capacitor plates, a changing [electric field] contributes displacement current.'],
  ]),
  chapterDeck('ray-optics-and-optical-instruments', 'Ray Optics and Optical Instruments', [
    ['Reflection', 'Measure from the [normal] when comparing incidence and reflection angles.'],
    ['Refraction', 'Light slows down when it enters a medium with a [higher] refractive index.'],
    ['Total internal reflection', 'From higher to lower index, total internal reflection needs incidence above the [critical] angle.'],
    ['Converging lens', 'Parallel rays meet at the [focus] after passing through a converging lens.'],
    ['Lens power', 'Lens power is 1/f in dioptres when f is measured in [metres].'],
  ]),
  chapterDeck('wave-optics', 'Wave Optics', [
    ['Wavefronts', 'All points on a wavefront have the same [phase].'],
    ['Coherence', 'Coherent sources keep a [constant] phase difference.'],
    ['Bright fringes', 'Bright fringes form where waves from in-phase slits differ by a whole number of [wavelengths].'],
    ['Diffraction', 'A narrower single slit produces a [wider] central diffraction maximum.'],
    ['Polarization', 'Polarization shows that light waves are [transverse].'],
  ]),
  chapterDeck('dual-nature-of-radiation-and-matter', 'Dual Nature of Radiation and Matter', [
    ['Photon energy', 'Photon energy equals Planck’s constant times the [frequency].'],
    ['Work function', 'The minimum energy needed to free an electron from a metal is its [work function].'],
    ['Threshold frequency', 'Below the threshold frequency, increasing intensity [cannot] eject photoelectrons.'],
    ['Stopping potential', 'A larger stopping potential means a [larger] maximum photoelectron kinetic energy.'],
    ['Matter waves', 'Greater momentum gives a [shorter] de Broglie wavelength.'],
  ]),
  chapterDeck('atoms', 'Atoms', [
    ['Rutherford scattering', 'Large deflections revealed a small, dense, positively charged [nucleus].'],
    ['Discrete levels', 'In Bohr’s model, the electron can occupy only certain [energy levels].'],
    ['Emission', 'An electron emits a [photon] when it drops to a lower energy level.'],
    ['Hydrogen spectrum', 'Balmer-series transitions in hydrogen end at [n = 2].'],
    ['Ionization', 'Ionizing hydrogen means taking its electron to the [free] state.'],
  ]),
  chapterDeck('nuclei', 'Nuclei', [
    ['Mass number', 'The mass number is the number of protons plus the number of [neutrons].'],
    ['Isotopes', 'Isotopes of an element have the same number of [protons].'],
    ['Mass defect', 'A bound nucleus has [less] mass than the sum of its separate nucleon masses.'],
    ['Fission', 'Nuclear fission [splits] a heavy nucleus into lighter fragments.'],
    ['Fusion', 'Nuclear fusion [joins] light nuclei to form a heavier nucleus.'],
  ]),
  chapterDeck('semiconductor-electronics', 'Semiconductor Electronics: Materials, Devices and Simple Circuits', [
    ['Intrinsic semiconductor', 'In a pure semiconductor, electron and hole concentrations are [equal].'],
    ['n-type material', 'The majority carriers in n-type material are [electrons].'],
    ['p-type material', 'The majority carriers in p-type material are [holes].'],
    ['Forward bias', 'Forward bias makes the depletion region of a p–n junction [narrower].'],
    ['Rectification', 'A diode rectifier converts AC into [pulsating] DC.'],
  ]),
];
