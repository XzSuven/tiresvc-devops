const {
  calcWaitMinutes,
  validate,
} = require('../../src/rules');

describe('calcWaitMinutes — ожидание, мин', () => {
  test('обычная очередь — 120', () => {
    expect(calcWaitMinutes('regular')).toBe(120);
  });

  test('приоритетная очередь — 15', () => {
    expect(calcWaitMinutes('priority')).toBe(15);
  });

  test('неизвестное значение вызывает ошибку', () => {
    expect(() => calcWaitMinutes('abc')).toThrow();
  });
});

describe('validate — проверка данных', () => {
  test('правильная запись не содержит ошибок', () => {
    const body = {
      client: 'Алиев Гамзат',
      item: 'Lada Granta',
      wheels: 4,
      queue: 'regular',
    };

    expect(validate(body)).toEqual([]);
  });

  test('пустая запись содержит 4 ошибки', () => {
    expect(validate({})).toHaveLength(4);
  });
});
