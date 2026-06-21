export const EMISSION_FACTORS = {
  transportation: {
    petrolCar: 0.17, // kg CO2e per km (EPA/IEA avg)
    dieselCar: 0.171,
    electricCar: 0.047,
    bus: 0.027,
    train: 0.035,
    flightShort: 0.15,
    flightLong: 0.19
  },
  food: {
    beef: 27.0, // kg CO2e per kg
    chicken: 6.9,
    vegetarian: 2.0,
    vegan: 1.5,
    dairyHigh: 5.0
  },
  energy: {
    electricity: 0.233, // kg CO2e per kWh (Global avg)
    naturalGas: 0.183,
    heatingOil: 0.267
  },
  shopping: {
    clothing: 15.0, // avg kg CO2e per item
    electronics: 150.0 // lifecycle avg
  },
  waste: {
    landfill: 0.5 // kg CO2e per kg waste
  }
};

export const BENCHMARKS = {
  nationalAverage: 125, // kg CO2e per week
  globalAverage: 90,
  target15C: 48 // Compatible with 2.5 tonnes/year
};
