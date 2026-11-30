import { useState } from "react";
import { Trash2Icon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Controller, useForm } from "react-hook-form";
import { CerrarAlertaBusquedaSchema } from "../schemas/alertaBusqueda.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTitle, Alert, AlertDescription } from "./ui/alert";

/**
 * Boton que abre una confirmacion para eliminar la alerta, con un motivo opcional.
 * El dialogo queda abierto mientras se envia y muestra el error si falla.
 *
 * @param {{onConfirmar: (motivo: string) => Promise<void>}} props
 *   onConfirmar debe lanzar un error si no se pudo eliminar, si termina bien el dialogo se cierra.
 */
export default function DialogoEliminarAlerta({ onConfirmar }) {
  const [abierto, setAbierto] = useState(false);
  const {control,formState, handleSubmit, getValues, setError} = useForm({
      resolver: zodResolver(CerrarAlertaBusquedaSchema)
  });
  const [apiError, setApiError] = useState(null);

  function cambiarAbierto(valor) {
    // no se puede cerrar mientras se esta eliminando
    if (formState.isSubmitting) return;
    setAbierto(valor);
    if (valor) {
      setApiError(null);
    }
  }

  async function confirmar(data) {
    setApiError(null);
      console.log("test")
    try {
      console.log("data:",data)
      await onConfirmar(data.motivo);
      setAbierto(false);
    } catch(err){
      err.detalles?.forEach(({ campo, mensaje }) => {
        if (campo in getValues())
          setError(campo, { message: mensaje });
      });
      setApiError(err.message);
    }
  }

  return (
    <AlertDialog open={abierto} onOpenChange={cambiarAbierto}>
      <AlertDialogTrigger
        render={
          <Button variant="destructive" size="sm">
            <Trash2Icon className="h-4 w-4 mr-2" />
            Eliminar alerta
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>Eliminar alerta de búsqueda</AlertDialogTitle>
          <AlertDialogDescription>
            ¿Está seguro de que desea eliminar su alerta? Los encargados de oficina dejarán de verla
            y no podrá recuperarla.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form
          id="form-eliminarAlerta"
          onSubmit={handleSubmit(confirmar)}
          noValidate
          className="max-h-[70vh] space-y-4 overflow-y-auto p-4 sm:p-1"
        >
          {apiError && (
            <Alert variant="destructive">
              <AlertTitle>No se pudo eliminar la alerta</AlertTitle>
              <AlertDescription>{apiError}</AlertDescription>
            </Alert>
          )}
            <Controller
              name="motivo"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="motivo-eliminar-alerta">Motivo (opcional)</FieldLabel>
                  <Textarea
                    {...field}
                    id="form-eliminarAlerta-motivo"
                    aria-invalid={fieldState.invalid}
                    placeholder="Por ejemplo: ya encontré mi objeto"
                    className="min-h-20"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
        </form>

        <AlertDialogFooter>
          <AlertDialogCancel variant="outline" disabled={formState.isSubmitting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" type="submit" form="form-eliminarAlerta" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? "Eliminando..." : "Eliminar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
