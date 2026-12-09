import test from 'node:test';
import assert from 'node:assert/strict';
import { compareEvents, earthClocks, transformEvent, trip, tripAt } from './physics.js';

function near(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} to be within ${tolerance} of ${expected}`);
}

test('a four-light-year trip at 0.8c takes ten Earth years and six ship years', () => {
  const journey = trip(4, .8);
  assert.equal(journey.legYears, 5);
  assert.equal(journey.earthYears, 10);
  near(journey.shipYears, 6);
  near(journey.gamma, 5 / 3);
});

test('the ship moves out and back while its onboard clock advances continuously', () => {
  const departure = tripAt(4, .8, 0);
  const outbound = tripAt(4, .8, 2);
  const returnLeg = tripAt(4, .8, 8);
  const reunion = tripAt(4, .8, 10);
  assert.deepEqual(departure, {
    position: 0, shipTime: 0, velocity: .8, simultaneousEarthTime: 0, returning: false,
  });
  assert.equal(outbound.position, 1.6);
  assert.equal(returnLeg.position, 1.6);
  near(outbound.shipTime, 1.2);
  near(returnLeg.shipTime, 4.8);
  near(outbound.simultaneousEarthTime, .72);
  near(returnLeg.simultaneousEarthTime, 9.28);
  assert.equal(reunion.position, 0);
  assert.equal(reunion.simultaneousEarthTime, 10);
  near(reunion.shipTime, 6);
  assert.deepEqual(tripAt(4, .8, -1), departure);
  assert.deepEqual(tripAt(4, .8, 11), reunion);
});

test('the inbound simultaneity line takes over at the idealized turnaround', () => {
  const before = tripAt(4, .8, 5 - 1e-6);
  const turn = tripAt(4, .8, 5);
  near(before.shipTime, turn.shipTime, 1e-6);
  near(before.simultaneousEarthTime, 1.8, 1e-6);
  near(turn.simultaneousEarthTime, 8.2);
  assert.equal(turn.position, 4);
  assert.equal(turn.velocity, -.8);
  assert.equal(turn.returning, true);
});

test('Lorentz boosts round-trip events and preserve spacetime interval', () => {
  const a = { x: -3, t: 1 }, b = { x: 4, t: 5 };
  assert.deepEqual(transformEvent(a, 0), a);
  for (const velocity of [-.95, -.25, 0, .25, .95]) {
    const moved = transformEvent(b, velocity);
    const original = transformEvent(moved, -velocity);
    near(original.x, b.x);
    near(original.t, b.t);
    const interval = compareEvents(a, b, velocity);
    assert.equal(interval.intervalSquared, -33);
    near(interval.deltaT ** 2 - interval.deltaX ** 2, interval.intervalSquared);
  }
});

test('only spacelike event pairs reverse order in admissible frames', () => {
  const origin = { x: 0, t: 0 };
  const distant = { x: 4, t: 1 };
  assert.equal(compareEvents(origin, distant, 0).order, 'a-first');
  const simultaneous = compareEvents(origin, distant, .25);
  assert.equal(simultaneous.separation, 'spacelike');
  assert.equal(simultaneous.order, 'simultaneous');
  assert.equal(simultaneous.deltaT, 0);
  assert.equal(compareEvents(origin, distant, .8).order, 'b-first');

  for (const [point, separation] of [[{ x: 4, t: 8 }, 'timelike'], [{ x: 4, t: 4 }, 'lightlike']]) {
    for (const velocity of [-.999, 0, .999, 1 - Number.EPSILON]) {
      const future = compareEvents(origin, point, velocity);
      assert.equal(future.separation, separation);
      assert.equal(future.order, 'a-first');
      assert.ok(future.deltaT > 0);
      assert.equal(compareEvents(point, origin, velocity).order, 'b-first');
    }
  }
  assert.deepEqual(compareEvents(origin, origin, .8), {
    deltaT: 0, deltaX: 0, intervalSquared: 0, separation: 'coincident', order: 'simultaneous',
  });
});

test('near-light velocities keep trip quantities finite and preserve lightlike direction', () => {
  const speed = 1 - Number.EPSILON / 2;
  const journey = trip(4, speed);
  assert.ok(Number.isFinite(journey.gamma) && journey.gamma > 1e7);
  assert.ok(journey.shipYears > 0 && journey.shipYears < 1e-6);
  assert.ok(tripAt(4, speed, 1).simultaneousEarthTime > 0);
  const photon = transformEvent({ x: 1, t: 1 }, speed);
  assert.equal(photon.x, photon.t);
  assert.ok(photon.t > 0);
});

test('decimal events on the light cone remain lightlike across boosts', () => {
  const a = { x: 0, t: .1 }, b = { x: .2, t: .3 };
  for (const speed of [-.95, 0, .95, 1 - Number.EPSILON / 2]) {
    const result = compareEvents(a, b, speed);
    assert.equal(result.intervalSquared, 0);
    assert.equal(result.separation, 'lightlike');
    assert.equal(result.order, 'a-first');
    assert.equal(result.deltaX, result.deltaT);
    assert.ok(result.deltaT > 0);
  }
  assert.equal(compareEvents(a, { x: .2, t: .300001 }, .95).separation, 'timelike');
  assert.equal(compareEvents(a, { x: .2, t: .299999 }, .95).separation, 'spacelike');
});

test('GPS orbit clocks gain about 38 microseconds per surface day', () => {
  const clocks = earthClocks(20_200, true);
  near(clocks.gravityUsPerDay, 45.7, .1);
  near(clocks.motionUsPerDay, -7.2, .1);
  near(clocks.netUsPerDay, 38.5, .1);
  near(clocks.speedKmPerS, 3.87, .01);
  near(clocks.gravityUsPerDay + clocks.motionUsPerDay, clocks.netUsPerDay);
  assert.ok(earthClocks(400, true).netUsPerDay < 0);
  assert.equal(earthClocks(3185.5, true).netUsPerDay, 0);
});

test('stationary clocks agree at ground level and tiny altitude shifts stay positive', () => {
  assert.deepEqual(earthClocks(0), {
    gravityUsPerDay: 0, motionUsPerDay: 0, netUsPerDay: 0, speedKmPerS: 0,
  });
  const difference = earthClocks(.000001);
  assert.ok(difference.gravityUsPerDay > 0);
  assert.equal(difference.gravityUsPerDay, difference.netUsPerDay);
});

test('invalid inputs are rejected at physics entry points', () => {
  for (const [distance, speed] of [[0, .5], [-4, .5], [4, 0], [4, -1], [4, 1], [4, '0.8'], [Infinity, .5], [4, NaN], [Number.MAX_VALUE, .5]]) {
    assert.throws(() => trip(distance, speed), RangeError);
  }
  assert.throws(() => tripAt(4, .8, Infinity), RangeError);
  assert.throws(() => transformEvent({ x: 0, t: 0 }, -1), RangeError);
  assert.throws(() => transformEvent({ x: Infinity, t: 0 }, 0), RangeError);
  assert.throws(() => compareEvents({ x: '1', t: 1 }, { x: 0, t: 0 }, 0), RangeError);
  assert.throws(() => earthClocks(-1), RangeError);
  assert.throws(() => earthClocks(NaN), RangeError);
  assert.throws(() => earthClocks(400, 'yes'), TypeError);
});

test('turnaround is at the destination and Earth sees it one light-travel time later', () => {
  const nearby = trip(4, .8);
  assert.equal(nearby.signalArrivalYears, 9);
  const route = trip(.25, .052);
  assert.equal(tripAt(.25, .052, route.legYears).position, .25);
  assert.equal(route.signalArrivalYears, route.legYears + .25);
});
