export const en = { greeting: 'Hello' };
export type Texts = { [K in keyof typeof en]: string };
export const greet = (texts: Texts) => {
  const { greeting } = texts;
  const { greeting: again } = texts;
  return greeting + again + texts.greeting;
};
