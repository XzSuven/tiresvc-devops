const LEVELS = {
  regular: 120, // обычная
  priority: 15, // приоритетная
};

function calcWaitMinutes(level) {
  if (!Object.hasOwn(LEVELS, level)) {
    throw new Error(`Неизвестное значение queue: ${level}`);
  }
  return LEVELS[level];
}

function validate(body) {
  const errors = [];

  if (typeof body.client !== 'string' || body.client.trim().length < 2) {
    errors.push('client: владелец, не меньше 2 символов');
  }

  if (typeof body.item !== 'string' || body.item.trim().length < 2) {
    errors.push('item: автомобиль, не меньше 2 символов');
  }

  if (!Number.isInteger(body.wheels) || body.wheels <= 0) {
    errors.push('wheels: целое число больше 0');
  }

  if (!Object.hasOwn(LEVELS, body.queue)) {
    errors.push(`queue: одно из ${Object.keys(LEVELS).join(', ')}`);
  }

  return errors;
}

module.exports = { LEVELS, calcWaitMinutes, validate }

