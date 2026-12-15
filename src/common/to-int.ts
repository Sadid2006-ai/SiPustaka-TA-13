import { Transform } from 'class-transformer';

// FormData selalu berupa string: ubah ke angka, string kosong dianggap tidak diisi
export const ToInt = () =>
  Transform(({ value }) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed === '' ? undefined : Number(trimmed);
    }
    if (typeof value === 'number') return value;
    return Number.NaN;
  });
