import { z } from 'zod';

// mismas reglas que backend/src/schemas/objetoPerdido.schema.js y backend/src/config/upload.js
export const MAXIMO_FOTOS_OBJETO = 5;
export const TAMANO_MAXIMO_FOTO_MB = 5;
// mismo id que ESTADO_ALERTA.ABIERTO del backend: solo las alertas abiertas se pueden editar
export const ID_ESTADO_ALERTA_ABIERTA = 1;
// mismo id que ESTADO_ALERTA.VENCIDO del backend: una alerta vencida solo se puede reabrir o eliminar
export const ID_ESTADO_ALERTA_VENCIDA = 4;
export const TIPOS_IMAGEN_PERMITIDOS = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

// algunos navegadores (Windows/Android) no reconocen HEIC y dejan el tipo vacío
const EXTENSIONES_HEIC = /\.(heic|heif)$/i;
const esImagenPermitida = (archivo) =>
  archivo instanceof File ?
  TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type) || EXTENSIONES_HEIC.test(archivo.name) :
  true // foto existente;
const esTamanoFotoValido = (archivo) =>
  archivo instanceof File ?
  archivo.size <= TAMANO_MAXIMO_FOTO_MB * 1024 * 1024 :
  true // foto existente;

export const CrearAlertaBusquedaSchema = z.object({
  nombre: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(2, { error: "El nombre debe tener al menos 2 carácteres" })
    .max(150, { error: "El nombre debe tener a lo más 150 carácteres" }),
  descripcion: z
    .string({ error: "La descripción es obligatoria" })
    .trim()
    .min(5, { error: "La descripción debe tener al menos 5 carácteres" })
    .max(500, { error: "La descripción debe tener a lo más 500 carácteres" }),
  idCampus: z
    .number({ error: "Debe seleccionar una sede"}).int(),
  etiquetas: z
    .array(z.number().int()).optional(),
  fotos: z
    .array(z.union([z.instanceof(File), z.object({ id: z.number(), url: z.string() })]), { error: "Debe subir al menos una foto del objeto" })
    .max(MAXIMO_FOTOS_OBJETO, { error: `Puede subir como máximo ${MAXIMO_FOTOS_OBJETO} fotos` })
    .refine((fotos) => fotos.every(esImagenPermitida), {
      error: "Solo se permiten imágenes JPG, PNG, WEBP o HEIC"
    })
    .refine((fotos) => fotos.every((foto) => esTamanoFotoValido(foto)), {
      error: `Cada foto debe pesar como máximo ${TAMANO_MAXIMO_FOTO_MB} MB`
    }).optional()
});



// al editar solo se puede cambiar la descripcion y agregar fotos (mismo criterio que el backend)
export const ActualizarAlertaBusquedaSchema = CrearAlertaBusquedaSchema.pick({
  descripcion: true,
  fotos: true
});

export const CrearSolicitudDetallesSchema = z.object({
  indicaciones: z
  .string({ error: "La indicación es obligatoria" })
  .trim()
  .min(10, { error: "La indicación debe tener al menos 10 carácteres" })
  .max(500, { error: "La descripción debe tener a lo más 500 carácteres" }),
});

export const CerrarAlertaBusquedaSchema = z.preprocess(
  (val) => val ?? {},
  z.object({
    motivo: z
      .string({ error: "El motivo debe ser texto" })
      .trim()
      .max(500, { error: "El motivo debe tener a lo más 500 carácteres" })
      .transform((motivo) => motivo || undefined)
      .optional()
  })
);