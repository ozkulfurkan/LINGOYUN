import { parseColor, parseShapes, tonesOf } from './shapes';

describe('the picture language', () => {
  it('reads shapes, groups and colours', () => {
    const shapes = parseShapes(`
      c 50 50 20 red
      ( translate(10 10)
        r 0 0 10 20 3 sky.shade%50 45
      )
      l ink 3 M0 0 L10 10
    `);
    expect(shapes.map((s) => s.kind)).toEqual(['c', 'group', 'l']);
    expect(shapes[1]).toMatchObject({
      transform: 'translate(10 10)',
      shapes: [
        { n: [0, 0, 10, 20, 3], turn: 45, color: { tone: 'sky', stop: 'shade', opacity: 0.5 } },
      ],
    });
  });

  it('asks for gradients only for shaded colours', () => {
    const shapes = parseShapes('c 1 1 1 red\nc 1 1 1 sky.light\n( scale(1)\ne 1 1 1 1 mint\n)');
    expect(tonesOf(shapes)).toEqual(['red', 'mint']);
  });

  it.each(['c 1 x 1 red', 'c 1 1 1 rad', 'q 1 1', '( scale(1)', ')', 'e 1 1 1 1 red.dark'])(
    'rejects %s',
    (source) => expect(() => parseShapes(source)).toThrow(),
  );

  it('knows the fixed colours', () => {
    expect(parseColor('ink')).toEqual({ flat: 'ink', opacity: 1 });
  });
});
