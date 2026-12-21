export const en = { greeting: 'Hello' };
export type Texts = { [K in keyof typeof en]: string };
export const greet = (texts: Texts) => texts.greeting;
