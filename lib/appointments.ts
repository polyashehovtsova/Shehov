export function futureTime(value: string, now = Date.now()) {
  const date = new Date(value);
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
