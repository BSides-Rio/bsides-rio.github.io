import ui from '../../content/ui.json';

export const eventStart = Date.parse(ui.date + 'T00:00:00-03:00');

export const eventDateInWords = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'long',
  timeZone: 'America/Sao_Paulo',
}).format(eventStart);
