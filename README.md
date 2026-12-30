# Spacetime Lab

Explore special and general relativity in three interactive experiments. [Play on SurfingCoder](https://surfingcoder.com/apps/spacetime-lab/).

- **Twin trip.** Change a destination’s distance and cruise speed, then scrub or play the journey. Track the Earth and ship clocks along their worldlines, see the ship’s line of simultaneity, trace when Earth receives light from the turnaround, or plan a 100-year return while aging at most 10 years.
- **Event order.** Move two events and change reference frames. Watch how the Lorentz transformation changes their time separation while preserving their spacetime interval.
- **Gravity clocks.** Compare an elevated clock with a nonrotating Earth surface clock. Try the GPS preset to see how gravitational time gain and orbital time loss combine.

The trip uses two constant-speed legs with an instantaneous turnaround. The motion experiments use years and light-years so that the speed of light is one. The gravity calculation uses a spherical, nonrotating Earth and an ideal circular orbit. All models run locally in the browser.

## Run and test

Serve this directory with `python -m http.server 8000` and open `http://localhost:8000/`. The interface uses HTML, CSS, JavaScript modules, and inline SVG. Run the numerical tests with `node --test physics.test.mjs`.

## References

- [OpenStax University Physics on Lorentz transformations and the twin paradox](https://openstax.org/books/university-physics-volume-3/pages/5-5-the-lorentz-transformation)
- [MIT OpenCourseWare on spacetime causality](https://www.ocw.mit.edu/courses/8-20-introduction-to-special-relativity-january-iap-2021/resources/lecture-5-4/)
- [NIST on GPS clock corrections](https://www.nist.gov/atomic-clocks/a-powerful-tool-for-science/putting-einstein-test)

## Cruise comparison · years saved

Compare Earth and ship durations at the same distance for 21 speeds. The highlighted bar shows how much less the traveler ages, using the idealized instantaneous-turnaround model.

Run `node --test insight.test.mjs` for additional checks.

![Example of the new controls](docs/study.webp)
