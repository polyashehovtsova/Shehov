export function futureTime(value: string, now = Date.now()) {
  const date = new Date(value);
  // Date может сдвинуть время из пропущенного часа при переходе на летнее время.
  const local = /^(\d{4,})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::\d\d(?:\.\d+)?)?$/.exec(value);
  if (local) {
    const fields = [
      date.getFullYear(),
      date.getMonth() + 1,
      date.getDate(),
      date.getHours(),
      date.getMinutes(),
    ];
    if (fields.some((part, i) => part !== Number(local[i + 1]))) return null;
  }
  return Number.isFinite(date.getTime()) &&
    date.getTime() > now &&
    date.getSeconds() === 0 &&
    date.getMilliseconds() === 0
    ? date.toISOString()
    : null;
}
export function visitError(code?: string) {
  switch (code) {
    case "23505":
      return "Это время уже занято. Выберите другую дату или время.";
    case "23514":
      return "Проверьте данные и укажите будущее время с точностью до минуты.";
    case "42501":
    case "PGRST116":
      return "Запись недоступна для изменения. Обновите список и проверьте статус.";
    case "invalid_credentials":
      return "Не удалось войти. Проверьте почту и пароль.";
    case "email_not_confirmed":
      return "Подтвердите почту по ссылке из письма и войдите снова.";
    case "weak_password":
      return "Выберите более сложный пароль.";
    default:
      return "Не удалось выполнить запрос. Проверьте соединение и повторите попытку.";
  }
}
