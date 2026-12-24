import { Counter } from '../src/counter';
interface View { run: () => void }
const view = (counter: Counter) => counter as unknown as View;
view(new Counter()).run();
