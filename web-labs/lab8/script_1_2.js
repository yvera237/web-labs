// Задание 2 (вариант 6). Разветвлённый алгоритм:
// упорядочить по возрастанию последовательность трёх чисел x, y, z.

// Ввод одного числа: возвращает NaN, если ввод отменён или некорректен
function readNumber(text) {
  let input = prompt(text);
  if (input === null || input.trim() === '') return NaN;
  return Number(input.trim().replace(',', '.'));
}

function task2() {
  // Ввод исходных данных
  let x = readNumber('Введите число x:');
  let y = readNumber('Введите число y:');
  let z = readNumber('Введите число z:');
  if (!isFinite(x) || !isFinite(y) || !isFinite(z)) {
    alert('Ошибка: нужно ввести три числа');
    return;
  }

  // Ветвление: a <= b <= c — числа в порядке возрастания
  let a, b, c;
  if (x <= y) {
    if (y <= z) {
      a = x; b = y; c = z;
    } else if (x <= z) {
      a = x; b = z; c = y;
    } else {
      a = z; b = x; c = y;
    }
  } else {
    if (x <= z) {
      a = y; b = x; c = z;
    } else if (y <= z) {
      a = y; b = z; c = x;
    } else {
      a = z; b = y; c = x;
    }
  }

  // Вывод результатов
  alert('Исходные числа: ' + x + ', ' + y + ', ' + z +
        '\nПо возрастанию: ' + a + ', ' + b + ', ' + c);
}
