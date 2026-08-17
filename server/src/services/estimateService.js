const getQuestionByKey = (config, key) => {
  return config.questions.find((question) => question.key === key);
};

const getSelectedOption = (question, value) => {
  if (!question || !Array.isArray(question.options)) {
    return null;
  }

  return question.options.find(
    (option) => String(option.value) === String(value)
  );
};

export const calculateEstimate = (config, answers) => {
  const roofArea = Number(answers.roof_area);

  if (!Number.isFinite(roofArea) || roofArea <= 0) {
    throw new Error('Invalid roof area');
  }

  const materialQuestion = getQuestionByKey(config, 'material');
  const pitchQuestion = getQuestionByKey(config, 'pitch');
  const layersQuestion = getQuestionByKey(config, 'layers');
  const storiesQuestion = getQuestionByKey(config, 'stories');

  const material = getSelectedOption(
    materialQuestion,
    answers.material
  );

  const pitch = getSelectedOption(
    pitchQuestion,
    answers.pitch
  );

  const layers = getSelectedOption(
    layersQuestion,
    answers.layers
  );

  const stories = getSelectedOption(
    storiesQuestion,
    answers.stories
  );

  if (!material) {
    throw new Error('Invalid material selection');
  }

  if (!pitch) {
    throw new Error('Invalid pitch selection');
  }

  if (!layers) {
    throw new Error('Invalid layers selection');
  }

  if (!stories) {
    throw new Error('Invalid stories selection');
  }

  const materialRate = Number(material.rate_per_sqft);
  const pitchMultiplier = Number(pitch.multiplier);
  const tearOffPerSqft = Number(layers.tear_off_per_sqft);
  const storiesMultiplier = Number(stories.multiplier);

  const wasteFactor = Number(config.modifiers.waste_factor);
  const permitFlatFee = Number(config.modifiers.permit_flat_fee);
  const rangeSpreadPct = Number(config.modifiers.range_spread_pct);

  const values = [
    materialRate,
    pitchMultiplier,
    tearOffPerSqft,
    storiesMultiplier,
    wasteFactor,
    permitFlatFee,
    rangeSpreadPct,
  ];

  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error('Invalid pricing configuration');
  }

  // Base Material Cost =
  // roof_area × material_rate_per_sqft × (1 + waste_factor)
  const baseMaterialCost =
    roofArea * materialRate * (1 + wasteFactor);

  // Tear-Off Cost =
  // roof_area × tear_off_per_sqft
  const tearOffCost =
    roofArea * tearOffPerSqft;

  // Adjusted Subtotal =
  // (Base Material Cost + Tear-Off Cost)
  // × pitch_multiplier
  // × stories_multiplier
  const adjustedSubtotal =
    (baseMaterialCost + tearOffCost) *
    pitchMultiplier *
    storiesMultiplier;

  // Midpoint Estimate =
  // Adjusted Subtotal + permit_flat_fee
  const midpointEstimate =
    adjustedSubtotal + permitFlatFee;

  // The seeded value is stored as 12,
  // so convert it to decimal 0.12 for the calculation.
  const spread = rangeSpreadPct / 100;

  // Estimate Low =
  // Midpoint Estimate × (1 - spread_percentage)
  const estimateLow =
    midpointEstimate * (1 - spread);

  // Estimate High =
  // Midpoint Estimate × (1 + spread_percentage)
  const estimateHigh =
    midpointEstimate * (1 + spread);

  return {
    estimate_low: Math.round(estimateLow),
    estimate_high: Math.round(estimateHigh),
  };
};