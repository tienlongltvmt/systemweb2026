export const generateClamp = (value) => {
  const min = value;
  const mid = `calc(100vw * ${value} / 1920)`;
  const max = value;

  return `clamp(${min}px, ${mid}, ${max}px)`;
};
