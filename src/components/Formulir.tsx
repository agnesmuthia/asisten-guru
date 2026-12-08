import type { Field } from "../lib/jenis";
import type { NilaiForm } from "../lib/types";

interface Props {
  field: Field[];
  nilai: NilaiForm;
  galat: Record<string, string>;
  onUbah: (key: string, v: string | string[]) => void;
}

export function Formulir({ field, nilai, galat, onUbah }: Props) {
  return (
    <div className="form-grid">
      {field.map((f) => {
        const id = `f-${f.key}`;
        const v = nilai[f.key];
        const err = galat[f.key];
        const umum = { id, "aria-invalid": err ? true : undefined, "aria-describedby": f.bantuan || err ? `${id}-b` : undefined };
        let kontrol;
        switch (f.tipe) {
          case "textarea":
            kontrol = <textarea {...umum} value={(v as string) ?? ""} placeholder={f.placeholder} onChange={(e) => onUbah(f.key, e.target.value)} />;
            break;
          case "select":
            kontrol = (
              <select {...umum} value={(v as string) ?? ""} onChange={(e) => onUbah(f.key, e.target.value)}>
                {f.opsi!.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            );
            break;
          case "number":
            kontrol = <input {...umum} type="number" inputMode="numeric" min={f.min} max={f.max} value={(v as string) ?? ""} onChange={(e) => onUbah(f.key, e.target.value)} />;
            break;
          case "combo":
            kontrol = (
              <>
                <input {...umum} type="text" list={`${id}-l`} value={(v as string) ?? ""} placeholder={f.placeholder} onChange={(e) => onUbah(f.key, e.target.value)} autoComplete="off" />
                <datalist id={`${id}-l`}>
                  {f.opsi!.map((o) => (
                    <option key={o} value={o} />
                  ))}
                </datalist>
              </>
            );
            break;
          case "multi": {
            const terpilih = new Set(Array.isArray(v) ? v : []);
            kontrol = (
              <div className="chips" role="group" aria-labelledby={`${id}-lbl`}>
                {f.opsi!.map((o) => (
                  <label className="chip" key={o}>
                    <input
                      type="checkbox"
                      checked={terpilih.has(o)}
                      onChange={(e) => {
                        const baru = new Set(terpilih);
                        if (e.target.checked) baru.add(o);
                        else baru.delete(o);
                        onUbah(f.key, f.opsi!.filter((x) => baru.has(x)));
                      }}
                    />
                    {o}
                  </label>
                ))}
              </div>
            );
            break;
          }
          default:
            kontrol = <input {...umum} type="text" value={(v as string) ?? ""} placeholder={f.placeholder} onChange={(e) => onUbah(f.key, e.target.value)} />;
        }
        return (
          <div className={`medan ${f.lebar ?? "penuh"}`} key={f.key}>
            {f.tipe === "multi" ? (
              <span className="label" id={`${id}-lbl`}>
                {f.label}
              </span>
            ) : (
              <label htmlFor={id}>
                {f.label}
                {f.wajib && <span className="wajib" aria-label="wajib">*</span>}
              </label>
            )}
            {kontrol}
            {(err || f.bantuan) && (
              <span id={`${id}-b`} className={err ? "galat-medan" : "bantuan"}>
                {err || f.bantuan}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
