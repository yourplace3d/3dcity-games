import { describe, expect, it } from 'vitest';
import html from '../index.html?raw';
import { browserLang, lang, LANGS, metres, money, num, T } from '../src/i18n';
import { en } from '../src/lang/en';
import { de } from '../src/lang/de';
import { pt } from '../src/lang/pt';

/** every table but the English one, which the others follow */
const OTHERS = { de, pt };

describe('languages', () => {
  it('runs the tests in English', () => {
    expect(lang).toBe('en');
    expect(T).toBe(en);
  });

  it('names each language in its own words for the switch', () => {
    expect(LANGS).toEqual({ en: 'English', de: 'Deutsch', pt: 'Português' });
  });

  it('takes the browser’s first language the game has', () => {
    expect(browserLang(['de-DE', 'en'])).toBe('de');
    expect(browserLang(['fr-FR', 'de-AT'])).toBe('de');
    expect(browserLang(['de-AT'])).toBe('de');
    expect(browserLang(['fr-FR'])).toBeNull();
    expect(browserLang(['fr'])).toBeNull();
    expect(browserLang(undefined)).toBeNull();
  });

  it('takes Portuguese for Brazil and for Portugal', () => {
    expect(browserLang(['pt-BR'])).toBe('pt');
    expect(browserLang(['pt-PT'])).toBe('pt');
    expect(browserLang(['pt'])).toBe('pt');
    expect(browserLang(['fr', 'pt-BR'])).toBe('pt');
    expect(browserLang(['pt-BR', 'en-US'])).toBe('pt');
  });

  for (const [name, table] of Object.entries(OTHERS)) {
    it(`has every English text in ${name}, of the same kind`, () => {
      for (const k of Object.keys(en) as Array<keyof typeof en>) {
        expect(typeof table[k], k).toBe(typeof en[k]);
        if (typeof en[k] === 'string') expect((table[k] as string).length, k).toBeGreaterThan(0);
      }
    });

    it(`keeps the marks of a text with markup in ${name}`, () => {
      const marks = (s: string) => (s.match(/<\/?[a-z]+/g) ?? []).sort().join(' ');
      for (const k of Object.keys(en) as Array<keyof typeof en>) {
        const e = en[k];
        if (typeof e === 'string') expect(marks(table[k] as string), k).toBe(marks(e));
      }
    });
  }

  it('knows every text the page asks for', () => {
    const keys = [...html.matchAll(/data-th?="([^"]+)"/g)].map((m) => m[1]);
    for (const m of html.matchAll(/data-ta="([^"]+)"/g)) for (const pair of m[1].split(';')) keys.push(pair.split(':')[1]);
    expect(keys.length).toBeGreaterThan(80);
    for (const k of keys) expect(typeof (en as Record<string, unknown>)[k], k).toBe('string');
  });
});

describe('numbers in each language', () => {
  it('writes money', () => {
    expect(money(1250)).toBe('$1,250');
    expect(money(1250, 'en')).toBe('$1,250');
    expect(money(1250, 'de')).toBe('1.250 $');
    // a no-break space between "US$" and the number, so a line never ends between them
    expect(money(1250, 'pt')).toBe('US$ 1.250');
    expect(money(1249.6, 'pt')).toBe('US$ 1.250');
    expect(money(80, 'pt')).toBe('US$ 80');
    expect(money(1234567, 'pt')).toBe('US$ 1.234.567');
  });

  it('groups whole numbers', () => {
    expect(num(12500)).toBe('12,500');
    expect(num(12500, 'de')).toBe('12.500');
    expect(num(12500, 'pt')).toBe('12.500');
    expect(num(1250, 'pt')).toBe('1.250');
    expect(num(999.6, 'pt')).toBe('1.000');
  });

  it('writes distances', () => {
    expect(metres(347)).toBe('350 m');
    expect(metres(347, 'pt')).toBe('350 m');
    expect(metres(1234)).toBe('1.2 km');
    expect(metres(1234, 'de')).toBe('1,2 km');
    expect(metres(1234, 'pt')).toBe('1,2 km');
    expect(metres(15000, 'pt')).toBe('15,0 km');
  });
});

describe('Portuguese', () => {
  it('says the Christmas wish as the Brazilian videos do', () => {
    expect(pt.xmasInviteArrive('Ana', 'Lucas')).toBe('Feliz Natal, Ana! Lucas te mandou uma árvore: ela está no carro ao seu lado');
    expect(pt.xmasInviteArrive('', '')).toBe('Feliz Natal! Uma árvore pra você: ela está no carro ao seu lado');
    expect(pt.xmasDelivered('tree')).toBe('A árvore está montada e brilha até 6 de janeiro');
    expect(pt.xmasInviteLate('Ana', 'Lucas', true)).toBe('Feliz Natal, Ana! Lucas te mandou uma árvore: ela esperou até 26 de dezembro');
    expect([pt.christmasWish, pt.makerTitleXmas, pt.makerXmasName, pt.makerFrom, pt.makerAddressXmas, pt.makerAddressHint]).toEqual([
      'Cartão de Natal',
      'Feliz Natal',
      'Pra quem é?',
      'Seu nome',
      'Endereço da pessoa (opcional)',
      'Rua, número, cidade',
    ]);
    expect([pt.makerMake, pt.makerBack, pt.makerLooking, pt.makerFound('Rua X, Rio'), pt.makerShare]).toEqual(['Criar o link', 'Ir pro jogo', 'Procurando o endereço…', 'Encontrado: Rua X, Rio', 'Enviar o link']);
  });

  it('counts in the plural only from two', () => {
    expect(pt.runArrive(3)).toBe('Três entregas fazem uma corrida');
    expect(pt.runArrive(1)).toBe('Uma entrega faz uma corrida');
    expect(pt.homePoints(1)).toBe('1 ponto de imóvel');
    expect(pt.homePoints(4)).toBe('4 pontos de imóvel');
    expect(pt.townHomes(1)).toBe('1 imóvel');
    expect(pt.townHomes(3)).toBe('3 imóveis');
    expect(pt.moreDeliveries(1)).toBe('mais uma entrega');
    expect(pt.moreDeliveries(2)).toBe('mais 2 entregas');
    expect(pt.garageFeePaid('US$ 20', 1)).toBe('Sua garagem: US$ 20 por 1 carro hoje.');
  });

  it('gives a home its gender, and a street its article', () => {
    expect(pt.homeRef('flat', 'Rua das Laranjeiras')).toBe('seu apartamento na Rua das Laranjeiras');
    expect(pt.homeRef('house', 'Largo do Machado')).toBe('sua casa no Largo do Machado');
    expect(pt.homeRef('building', '')).toBe('seu prédio');
    expect(pt.yourKind('house')).toBe('Sua casa');
    expect(pt.describeLot('flat', 'Avenida Atlântica', 8, false, 12)).toBe('um apartamento num prédio de 8 andares na Avenida Atlântica');
    expect(pt.partyAtHome(0, 'house')).toBe('Festa na sua casa');
  });

  it('says "this car" and "this van" with the car’s own gender', () => {
    expect(pt.garagePark('van')).toBe('Estacionar esta van aqui');
    expect(pt.garagePark('sport')).toBe('Estacionar este carro esportivo aqui');
    expect(pt.garageParked('limo')).toBe('Pronto. Esta limusine agora é sua: pegue aqui quando quiser.');
    expect(pt.car(0, 1)).toBe('uma van rosa');
    expect(pt.car(1, 0)).toBe('um carro verde-limão');
  });
});
