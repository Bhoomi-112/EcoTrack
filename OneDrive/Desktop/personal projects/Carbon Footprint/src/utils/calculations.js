import { EMISSION_FACTORS } from '../constants/emissionFactors';

/**
 * Calculates carbon output in kg CO2e
 * @param {string} category - transportation, food, energy, shopping, waste
 * @param {number} value - distance, weight, or energy units
 * @param {string} subCategory - specific item in category
 * @returns {number}
 */
export const calculateImpact = (category, value, subCategory) => {
  const factor = EMISSION_FACTORS[category]?.[subCategory] || 0;
  return value * factor;
};

export const formatCO2 = (kg) => {
  if (kg >= 1000) return `${(kg / 1000).toFixed(2)} t CO2e`;
  return `${kg.toFixed(2)} kg CO2e`;
};

export const getTangibleComparison = (kg) => {
  const kmDriven = (kg / 0.17).toFixed(0);
  const treesPerYear = (kg / 21).toFixed(1);
  return {
    driving: `Equivalent to driving ${kmDriven} km in a petrol car`,
    trees: `Like ${treesPerYear} trees absorbing CO2 for a year`
  };
};
